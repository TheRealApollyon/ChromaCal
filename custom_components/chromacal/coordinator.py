"""The DataUpdateCoordinator for ChromaCal.

Recomputes tonight's resolved schedule for every configured light every 5
minutes -- frequent enough that the "currently active segment" tracks
reality across an awareness-split night, infrequent enough to be obviously
not wasteful for data that changes at most a few times a night. Chosen over
bare polling because the switch/button entities that share this same resolved schedule, which
are nearly free to add on top of a coordinator instead of requiring a
refactor later.

Quick-control actions: 21 Gun Salute, Force White, Emergency
Mode, and Catch Up/Sync all needed a shared primitive this module didn't
have yet -- async_force_fire() recomputes and unconditionally re-issues
the current desired command, bypassing the _last_fire_key/
_last_fired_rgb_color gate that _auto_fire normally uses to avoid
redundant firing. (Catch Up/Sync is NOT just coordinator.async_refresh()
-- refresh() recomputes self.data for the sensors
but leaves the fire gate untouched, so a light that's drifted out of sync
with what the coordinator last told it wouldn't get re-fired at all.)
Salute, Force White, and Emergency Mode also needed something v1 had and
this coordinator didn't: _manual_override, a per-light suppression map so
auto-fire (and the color-cycle recheck) stand down while one of these is
active, ported from v1's _schedOverride.

Multi-color event cycling (the gap flagged) runs on a separate,
faster ~60s interval -- see async_recheck_color_cycle() and __init__.py's
registration of it -- since it's designed to advance roughly once a minute
and this coordinator's own 5-minute cadence would only sample a fraction
of the cycle, not restore it.

The skip system splits similarly by cadence: permanent skip
(self.skipped_events) is a standing setting persisted to the config entry's
options, checked on every refresh like region/categories. Skip-tonight
(self.tonight_skips) resets at exactly local midnight via
ensure_today_candidates(), driven by __init__.py's async_track_time_change
callback rather than this coordinator's own 5-minute cycle: a reset with
one precisely-known trigger instant per day doesn't need polling.
"""

from __future__ import annotations

import asyncio
import contextlib
import logging
import re
import uuid
from collections.abc import Callable, Coroutine, Iterable
from dataclasses import dataclass
from dataclasses import replace as dc_replace
from datetime import date, datetime, timedelta
from typing import Any

import homeassistant.util.dt as dt_util
from homeassistant.components import persistent_notification
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers.event import async_call_later, async_track_time_interval
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator

from .const import (
    CONF_COLOR_OVERRIDES,
    CONF_EVENT_EFFECTS,
    CONF_CUSTOM_EVENTS,
    CONF_EMERGENCY_WAS_ACTIVE,
    CONF_NOTES_ENABLED,
    CONF_ENTITY,
    CONF_HOUSE_VIEW_MARKERS,
    CONF_HOUSE_VIEW_MODE,
    CONF_HOUSE_VIEW_PATH,
    CONF_HOUSE_VIEW_PATH_2D,
    CONF_HOUSE_VIEW_PATH_3D,
    CONF_NAME,
    CONF_POSITION,
    CONF_SKIPPED_EVENTS,
    CONF_SUBENTRY_ID,
    CUSTOM_EVENT_NAME_MAX,
    DOMAIN,
    MAX_COLOR_OVERRIDE_COLORS,
)
from .light_order import ordered_light_subentries
from .notes import DayNote, notes_for_date
from .effects import effect_list, effect_start_data, is_solid, stop_effect_name, usable_effects
from .groups import current_color_sets, group_members, light_name
from .scheduling.actions import (
    EMERGENCY_TRANSITION,
    build_force_white_command,
    get_emergency_sequence,
    get_salute_steps,
)
from .scheduling.bridge import build_light_config, build_schedule_config
from .scheduling.engine import (
    WARMWHITE_DEFAULT_KELVIN,
    LightConfig,
    ScheduleConfig,
    _parse_hour,
    all_builtin_event_names,
    all_event_names,
    custom_event_active_on,
    get_candidates_for_date,
    get_current_segment,
    get_desired_fire_key,
    get_enabled_holidays,
    get_night_segments,
    get_upcoming_events,
    resolve_cfg_end_hour,
)
from .scheduling.fire import (
    FireCommand,
    build_fire_command,
    color_signature,
    JOIN_FADE_SECONDS,
    effect_command,
    join_sunset_fade,
    event_color_index,
    hex_to_rgb,
    split_by_set,
)
from .scheduling.models import (
    CUSTOM_EVENT_FILLS,
    CUSTOM_EVENT_MODES,
    CUSTOM_EVENT_REPEATS,
    CUSTOM_EVENT_TYPES,
    CustomEvent,
    NightSegment,
    UpcomingEvent,
)
from .scheduling.sunset import resolve_sunset_hour
from .scheduling.verify import (
    VERIFY_RETRY_INTERVAL_SECONDS,
    VerifyOffResult,
    build_retry_command,
    decide_verify_off_check,
    is_verifiable,
    state_matches,
    verify_off_target_datetime,
)
from .validation import (
    MAX_CUSTOM_EVENTS,
    MAX_HOUSE_MARKERS,
    MAX_SAVED_HOUSE_MARKERS,
    house_view_kind,
    is_safe_house_view_path,
    is_valid_notify_service,
)

# Desired-fire-keys that mean "do nothing" -- an existing sunset/sunrise
# automation is assumed to handle these phases, matching v1.
_NO_FIRE_KEYS = ("pre", "warmup")

# Looks like light.front_porch or notify.mobile_app_someones_phone.
_ENTITY_LIKE = re.compile(r"\b[a-z][a-z0-9_]*\.[a-z0-9_]+\b")


def _key_kind(key: str) -> str:
    """A fire key for the log: "event:Christmas Day" becomes "event"."""
    return key.partition(":")[0]


def _idle_phase_command(
    desired_key: str, light: LightConfig, segments: list[NightSegment], now: datetime
) -> tuple[str, FireCommand]:
    """Where a light should be when an override ends in a phase the
    schedule doesn't fire on its own: off in the daytime ('pre'), warm
    white from sunset until the colors start ('warmup', the part a
    sunset automation normally lights)."""
    if desired_key == "warmup":
        command = build_fire_command("warmwhite", light, segments, now)
        if command is not None:  # 'warmwhite' always builds one; checked, not assumed
            return "warmwhite", command
    # A short fade, like Turn Off Now: the schedule's own slow Lights Off
    # fade would look as if the Stop press did nothing.
    return "off", FireCommand("light", "turn_off", {"transition": 5})

_LOGGER = logging.getLogger(__name__)

UPDATE_INTERVAL = timedelta(minutes=5)
FORCE_WHITE_OVERRIDE_MINUTES = 30  # matches v1's OVERRIDE_MINS -- real-world tuned, not arbitrary
EMERGENCY_FIRE_INTERVAL = timedelta(seconds=5)  # matches v1's default CFG.emergencyInterval

# When a command never leaves Home Assistant (ZHA answers "Failed to
# enqueue message: BUSY" when the coordinator's send queue is full, or the
# light is briefly unavailable), resend it after these delays. Seen on a
# real Pi, Dec 15, 2026: Emergency Mode stopped, the schedule's resume and
# a button's Force White went out 38 ms apart, the dongle refused the Force
# White, and the panel said "Force White" while the bulbs never changed.
# Verify-and-retry can't catch that: it only checks on/off and brightness,
# three minutes later. Short and few on purpose -- a busy queue clears in
# seconds, and a newer command for the same light cancels these.
SEND_RETRY_DELAYS_SECONDS = (2, 5, 10)

# The second pass to each light of a group, after Force White or off: when it
# goes out after the group command (for off, once its fade is over), then once
# more for any light that didn't confirm.
GROUP_FOLLOWUP_DELAYS_SECONDS = (5, 15)


def _verify_notification_id(light_entity: str) -> str:
    """Stable per-light id -- a second consecutive failure replaces the
    existing notification instead of stacking a new one, and a later
    success can find and dismiss it by this same id."""
    return f"{DOMAIN}_verify_{light_entity}"


def _send_failure_notification_id(light_entity: str) -> str:
    """Per light, like _verify_notification_id: a later failure replaces it
    and a later successful resend dismisses it."""
    return f"{DOMAIN}_send_failed_{light_entity}"


def _group_followup_notification_id(light_entity: str) -> str:
    return f"{DOMAIN}_group_followup_{light_entity}"


def _verify_off_notification_id(light_entity: str) -> str:
    """Distinct prefix from _verify_notification_id above -- Verify Off
    and verify-and-retry are independent mechanisms and must
    never overwrite/dismiss each other's notification."""
    return f"{DOMAIN}_verify_off_{light_entity}"

# _manual_override source tags -- which mechanism currently owns a light's
# override, so cleanup only ever clears an entry it still owns (see
# ManualOverride and _clear_override_if_owned). Precedence, highest first:
# emergency > salute > force_white. The only place that matters operationally
# is async_start_emergency(), which cancels a running Salute before taking
# over; everything else (Force White vs. either) is handled for free by
# ownership-aware overwriting/clearing, no extra guard needed.
_OVERRIDE_SOURCE_FORCE_WHITE = "force_white"
_OVERRIDE_SOURCE_SALUTE = "salute"
_OVERRIDE_SOURCE_EMERGENCY = "emergency"
# Quick Controls -- both per-light, both outrank nothing and are
# outranked by nothing new; ownership-aware clearing already handles any
# of these overlapping with Force White/Salute/Emergency the same way
# those three already handle overlapping each other.
_OVERRIDE_SOURCE_COLOR_OVERRIDE = "color_override"
_OVERRIDE_SOURCE_TEST_TONIGHT = "test_tonight"

# v1's own per-color hold time in the Test Tonight's Color loop.
TEST_TONIGHT_STEP_SECONDS = 30


@dataclass(frozen=True)
class ManualOverride:
    """One light's current override: who owns it, and until when.

    expires_at=None means indefinite -- suppressed until whoever set it
    (Salute, Emergency Mode) explicitly clears it. A real datetime means
    bounded (e.g. Force White's default 30-minute hold); self-expiry past that point
    is the caller's job via async_call_later, not this dataclass's.

    Added in the multi-source cancel/Stop phase after a real bug: with a
    bare `datetime | None` and no owner tag, one source's cleanup could
    silently clear a *different* source's still-active override on the
    same light (e.g. Salute finishing while Emergency Mode had since taken
    over the same light) -- see _clear_override_if_owned().
    """

    source: str
    expires_at: datetime | None = None


@dataclass
class VerifyState:
    """One light's most recent verify-and-retry outcome -- read by
    sensor.py so a future panel surface can show real verify status instead
    of faking one. "pending" covers the whole window between a fire and its
    first check landing, not just the initial delay -- see
    _call_fire_command_verified()'s docstring for the full state machine.
    """

    result: str  # "pending" | "ok" | "failed"
    checked_at: datetime | None
    attempts_used: int


@dataclass
class LightSchedule:
    """Tonight's resolved schedule for one configured light."""

    light_entity: str
    light_name: str
    segments: list[NightSegment]
    current_segment: NightSegment | None
    sunset_hour: float | None
    schedule_end_hour: float
    # The light's owning Config Subentry id -- what sensor.py/
    # button.py key per-light unique_ids on now, instead of light_entity,
    # and what they pass to async_add_entities(config_subentry_id=...) so
    # the entity shows up under the right subentry in the UI.
    subentry_id: str


class ChromaCalCoordinator(DataUpdateCoordinator[dict[str, LightSchedule]]):
    """Fetches sunset (cached once/day) and recomputes tonight's schedule."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        region: str,
        categories: dict[str, bool],
    ) -> None:
        super().__init__(hass, _LOGGER, name=DOMAIN, update_interval=UPDATE_INTERVAL)
        self._entry = entry
        self.region = region
        self.categories = categories
        # Once-per-day sunset cache, matching v1's sunsetH/sunsetFetchDay --
        # lives on this long-lived coordinator instance, not a bare module
        # global, and not recomputed just because _async_update_data() runs
        # more often than once a day.
        self.sunset_hour: float | None = None
        self.sunset_date: date | None = None
        # Last desired-fire-key actually fired per light, matching v1's
        # _lastFireKey -- lives here, not a bare module global, same
        # discipline as the sunset cache above. Keyed by light_entity, the
        # same key used everywhere else on this coordinator (coordinator.data,
        # the sensor's unique_id), not v1's "name || entity" fallback.
        self._last_fire_key: dict[str, str] = {}
        # Last color actually fired for a stable multi-color 'event:X' key,
        # keyed by light_entity -- lets the color-cycle recheck (see
        # async_recheck_color_cycle) detect "has the color-in-cycle advanced"
        # independently of the coarse key-change gate above. Always read with
        # .get(), never [] -- "not yet seeded" (a light's first-ever fire) is
        # a real, expected state, not a bug.
        self._last_fired_rgb_color: dict[str, Any] = {}  # see color_signature()
        # Last active_color_index per light that listeners were told about,
        # so the 60s recheck only pushes a sensor update when it changes.
        self._shown_color_index: dict[str, tuple[str, int] | None] = {}
        # Permanent skip: matches v1's CFG.skippedEvents (global, per-event
        # name, not per-light). Seeded from config entry OPTIONS (not the
        # switch entity's own RestoreEntity storage) because these switches
        # are static, so options is the natural home for them.
        self.skipped_events: set[str] = set(entry.options.get(CONF_SKIPPED_EVENTS, []))
        # Per-event color override: matches v1's CFG.colorOverrides, same
        # dict[event_name, colors] shape, persisted to config entry OPTIONS
        # the same way and for the same reason as skipped_events above --
        # a standing setting until the user explicitly changes it again.
        self.color_overrides: dict[str, tuple[str, ...]] = {
            name: tuple(colors)
            for name, colors in entry.options.get(CONF_COLOR_OVERRIDES, {}).items()
        }
        # Light effects: event name -> light -> effect, persisted the same way.
        self.event_effects: dict[str, dict[str, str]] = {
            name: dict(lights)
            for name, lights in entry.options.get(CONF_EVENT_EFFECTS, {}).items()
        }
        # Lights ChromaCal runs effects on (kept until restart when the last
        # one is cleared, so that one still gets stopped).
        self._effect_lights: set[str] = {
            light for lights in self.event_effects.values() for light in lights
        }
        # An effect the user runs themselves, that Force White had to stop:
        # it goes back on with the next scheduled color.
        self._paused_effect: dict[str, str] = {}
        # Custom Events: user-created events, persisted like color_overrides.
        # List order matters -- it's the last tiebreak between overlapping
        # custom events (oldest first).
        self.custom_events: list[CustomEvent] = [
            CustomEvent.from_dict(data) for data in entry.options.get(CONF_CUSTOM_EVENTS, [])
        ]
        # House View: matches v1's CFG.houseView, persisted like
        # color_overrides above -- a standing setting, not per-session
        # state. See CONF_HOUSE_VIEW_MARKERS for why markers are keyed by a
        # generated id + light_entity rather than v1's list-position
        # lightIndex.
        self.house_view_mode: str = entry.options.get(CONF_HOUSE_VIEW_MODE, "2d")
        self.house_view_paths: dict[str, str] = {
            "2d": entry.options.get(CONF_HOUSE_VIEW_PATH_2D, ""),
            "3d": entry.options.get(CONF_HOUSE_VIEW_PATH_3D, ""),
        }
        if CONF_HOUSE_VIEW_PATH_2D not in entry.options and CONF_HOUSE_VIEW_PATH_3D not in entry.options:
            # Saved before 2.14: one shared path. Put it in the slot its
            # file type belongs to.
            legacy = entry.options.get(CONF_HOUSE_VIEW_PATH, "")
            kind = house_view_kind(legacy)
            if kind is not None:
                self.house_view_paths[kind] = legacy
        self.house_view_markers: list[dict[str, Any]] = [
            # Before 2.15.2 a marker didn't say which file it was placed on:
            # it belongs to the one in use now.
            {**marker, "file": marker.get("file", self.house_view_paths.get(marker["mode"], ""))}
            for marker in entry.options.get(CONF_HOUSE_VIEW_MARKERS, [])
        ]
        # Skip-tonight: matches v1's CFG.tonightSkips, but flattened to a
        # single in-memory set + a date guard (the coordinator only ever
        # cares about *today's* key) rather than v1's date-keyed dict of
        # every day that ever had a skip. Deliberately NOT persisted to
        # config entry options like skipped_events above -- if HA restarts
        # while a tonight-skip is active, it resets and the suppressed event
        # resumes. Accepted as-designed: HA restarts are rare and deliberate
        # (an update, a reboot), unlike v1's browser tab, which reloaded
        # constantly just from normal use -- the persistence v1 needed to
        # survive *that* churn doesn't apply here. Reset precisely at local
        # midnight via ensure_today_candidates(), not just whenever the
        # 5-minute cycle happens to notice (see __init__.py's
        # async_track_time_change registration).
        self.tonight_skips: set[str] = set()
        self.tonight_skips_date: date | None = None
        # Tonight's Pick: matches v1's CFG.tonightPick, but v1 scoped this
        # per-light (CFG.tonightPick[lightName]) because its UI always had
        # one "active" light selected. v2's panel has no such per-light
        # concept -- a single global pick applies to every configured
        # light at once (see _tonight_pick_for_lights() below), which is a
        # deliberate UI simplification, not an engine change: the engine's
        # ScheduleConfig.tonight_pick is still the same per-light dict it
        # always was, just fed the same event name under every light's key.
        # In-memory only, same reasoning/reset path as tonight_skips above.
        self.tonight_pick: str | None = None
        # Which event names are skippable *tonight* -- drives the dynamic
        # tonight-skip switches (see switch.py). Recomputed alongside the
        # tonight_skips reset above, same date guard.
        self.todays_candidate_names: set[str] = set()
        # The next 45 days of enabled events, for the Upcoming Events
        # sensor -- recomputed every refresh alongside everything else
        # below, not date-guarded like todays_candidate_names, since it's
        # cheap and a category/skip change should show up immediately
        # rather than waiting for local midnight.
        self.upcoming_events: list[UpcomingEvent] = []
        # On This Day: today's notes, recomputed with upcoming_events.
        # Always computed; the switch only decides whether they're shown.
        self.today_notes: list[DayNote] = []
        self.notes_enabled: bool = bool(entry.options.get(CONF_NOTES_ENABLED, False))
        # Manual override: suppresses auto-fire and the color-cycle recheck
        # for a light, ported from v1's _schedOverride. See ManualOverride
        # for the source/expiry shape. In-memory only, like tonight_skips
        # above -- losing an active override on an HA restart is an
        # accepted tradeoff for Force White and Salute (same reasoning as
        # tonight_skips: restarts are rare/deliberate). NOT accepted as-is
        # for Emergency Mode specifically -- silently losing an active
        # safety broadcast is a worse failure than a decorative override
        # resetting early, so that one gets its own narrow persisted
        # breadcrumb (CONF_EMERGENCY_WAS_ACTIVE) purely to warn a human it
        # happened, not to resume the broadcast -- see
        # async_check_emergency_breadcrumb().
        self._manual_override: dict[str, ManualOverride] = {}
        # Lights an override has taken over since the schedule last fired
        # them -- see _mark_overridden().
        self._overridden_since_fire: set[str] = set()
        # Re-entry guard for the Salute sequence -- checked and set
        # synchronously, before any await, so two rapid button presses
        # can't both pass the guard. Same atomicity discipline as the
        # auto-fire gate.
        self.salute_active: bool = False
        # The running Salute task, so a second button press (or Emergency
        # Mode preempting it) can actually cancel it -- see
        # async_cancel_salute(). None whenever salute_active is False.
        self._salute_task: asyncio.Task[None] | None = None
        # Emergency Mode's live state. Always starts fresh/False on a new
        # coordinator -- never restored from CONF_EMERGENCY_WAS_ACTIVE,
        # which is a one-shot breadcrumb, not resumable state.
        self.emergency_active: bool = False
        self._emergency_unsub: Callable[[], None] | None = None
        # Verify-and-retry, both keyed by light_entity so state
        # and pending timers never collide or leak between lights -- a
        # real concern with 2+ configured lights firing independently.
        # _verify_state is read by sensor.py; _verify_pending_unsub cancels
        # a light's still-running verify chain if a NEW fire for that same
        # light happens before the previous chain finished (a later
        # schedule transition arriving mid-retry), so two overlapping
        # chains for one light can never both be live at once.
        self._verify_state: dict[str, VerifyState] = {}
        self._verify_pending_unsub: dict[str, Callable[[], None]] = {}
        # Verify Off: a separate, independent pending-timer map from
        # _verify_pending_unsub above -- verify-and-retry's verify_enabled and
        # verify_off_enabled are two different toggles that can each be on
        # or off independently, so their scheduling must never share state
        # (see _call_fire_command_verified). No result dict of its own --
        # unlike verify-and-retry, nothing currently reads a "last Verify Off
        # outcome" back (it's a fire-and-forget nightly notification, not
        # a status a panel surface displays).
        self._verify_off_pending_unsub: dict[str, Callable[[], None]] = {}
        # Resends of a command that never left HA (see
        # SEND_RETRY_DELAYS_SECONDS). One pending resend per light; any newer
        # command for that light cancels it, so a stale Force White resend
        # can never land on top of Emergency Mode or tonight's next color.
        self._send_retry_unsub: dict[str, Callable[[], None]] = {}
        # Bumped on every new (non-resend) command per light, so a resend
        # that was already running when a newer command went out knows it's
        # stale and stops instead of scheduling another try.
        self._fire_generation: dict[str, int] = {}
        entry.async_on_unload(self._cancel_all_send_retries)
        # The last command sent to each light, resent when an older one
        # finished after it (see _schedule_group_followup).
        self._last_command: dict[str, tuple[str, FireCommand]] = {}
        # The second, bulb-by-bulb pass, per group.
        self._group_followup_unsub: dict[str, Callable[[], None]] = {}
        entry.async_on_unload(self._cancel_all_group_followups)
        # The rest of a sunset fade joined partway, per light.
        self._fade_rest_unsub: dict[str, Callable[[], None]] = {}
        entry.async_on_unload(self._cancel_all_fade_rests)
        # Quick Controls' Test Tonight's Color -- same
        # async_track_time_interval idiom as Emergency Mode's own
        # _emergency_unsub, just keyed per-light instead of one global
        # unsub, since this only ever affects the one light it was started
        # for. Presence of a key means that light's loop is running; see
        # async_toggle_test_tonight().
        self._test_tonight_unsub: dict[str, Callable[[], None]] = {}

    @property
    def lights(self) -> list[dict[str, Any]]:
        """Every configured light's data, read fresh from the config
        entry's subentries on every access -- deliberately NOT
        cached at __init__ time.

        Real gap found while writing this: HA's own generic subentry-
        delete path (the websocket command a real "remove this light" UI
        action calls) only mutates entry.subentries -- it does not reload
        the config entry. A one-time snapshot would keep scheduling a
        removed light until the next full HA restart. Registering an
        update listener to force a reload on any entry change was the
        obvious fix, except it isn't available here: this integration's
        own reconfigure/subentry-edit flows already reload via
        async_update_reload_and_abort, and HA raises if an entry has both
        an update listener AND that reload mechanism in play. Reading
        subentries fresh here instead means any change -- through any
        path, ours or HA's generic one -- shows up on the very next
        refresh cycle with no reload needed at all.
        """
        # In display order, with CONF_POSITION normalized to the
        # light's rank so readers never see a gap or a missing value.
        return [
            {**subentry.data, CONF_SUBENTRY_ID: subentry.subentry_id, CONF_POSITION: rank}
            for rank, subentry in enumerate(ordered_light_subentries(self._entry))
        ]

    def light_position(self, light_entity: str) -> int | None:
        """The light's 0-based display rank, or None if it isn't configured."""
        for light in self.lights:
            if light.get(CONF_ENTITY) == light_entity:
                return light[CONF_POSITION]
        return None

    async def async_move_light(self, light_entity: str, direction: str) -> None:
        """Move one light up or down a place in the display order.

        Rewrites every light's position as 0..n-1 so legacy lights (no
        stored position) get one the first time anything is reordered.
        Moving the first light up or the last one down is a no-op.
        """
        ordered = ordered_light_subentries(self._entry)
        index = next(
            (i for i, s in enumerate(ordered) if s.data.get(CONF_ENTITY) == light_entity), None
        )
        if index is None:
            raise ServiceValidationError(f"{light_entity} is not a ChromaCal light")
        target = index - 1 if direction == "up" else index + 1
        if not 0 <= target < len(ordered):
            return
        ordered[index], ordered[target] = ordered[target], ordered[index]
        for rank, subentry in enumerate(ordered):
            if subentry.data.get(CONF_POSITION) != rank:
                self.hass.config_entries.async_update_subentry(
                    self._entry, subentry, data={**subentry.data, CONF_POSITION: rank}
                )
        # Positions live on the subentries, not in coordinator state, so
        # the sensors need a push to publish the new order.
        self.async_update_listeners()

    def _resolve_sunset(self) -> float | None:
        """Return today's sunset as a decimal hour, cached once per day.

        Reads sun.sun's next_setting attribute (not the lower-level astral
        helpers) to match v1's fetchSunset(), which called HA's REST API
        for that same entity. Returns None if sun.sun isn't available for
        any reason -- get_night_segments() already falls back to a
        current-hour approximation in that case, matching v1's
        silent-continue behavior rather than crashing setup over this.
        """
        now = dt_util.now()
        today = now.date()
        if self.sunset_date == today and self.sunset_hour is not None:
            return self.sunset_hour

        sun_state = self.hass.states.get("sun.sun")
        if sun_state is None:
            _LOGGER.warning("ChromaCal: sun.sun not found, using current-hour fallback for sunset")
            return None

        next_setting_raw = sun_state.attributes.get("next_setting")
        next_setting = dt_util.parse_datetime(next_setting_raw) if next_setting_raw else None
        if next_setting is None:
            _LOGGER.warning(
                "ChromaCal: sun.sun has no next_setting attribute, using current-hour fallback for sunset"
            )
            return None

        sunset_hour = resolve_sunset_hour(now, dt_util.as_local(next_setting))
        self.sunset_hour = sunset_hour
        self.sunset_date = today
        return sunset_hour

    def ensure_today_candidates(self, now: datetime) -> None:
        """Reset tonight_skips and recompute today's skippable candidates
        if the date has changed.

        Called from two places: __init__.py's async_track_time_change
        callback, pinned to exactly local midnight -- the precise,
        near-zero-lag path this exists for -- and defensively from
        _async_update_data()'s own 5-minute cycle, which only matters
        right after HA startup (before that callback has had a chance to
        fire) or if a callback were somehow missed. The date guard makes
        calling this from both places safe and cheap: the second call on
        any given day is just an equality check.
        """
        today = now.date()
        if self.tonight_skips_date == today:
            return
        self.tonight_skips = set()
        self.tonight_skips_date = today
        self.tonight_pick = None
        self._recompute_today_candidates(now)

    def _recompute_today_candidates(self, now: datetime) -> None:
        """Today's skippable event names: built-in candidates plus custom
        events active today on any configured light. Doesn't touch
        tonight_skips/tonight_pick, so a custom-event change can call it
        mid-day without resetting anything."""
        config = build_schedule_config(
            self.region, self.categories, skipped_events=frozenset(self.skipped_events)
        )
        holidays = get_enabled_holidays(config, now.year)
        candidates = get_candidates_for_date(holidays, now.month, now.day)
        names = {c.name for c in candidates}
        if self.categories.get("personal"):
            light_entities = [l.get(CONF_ENTITY, "") for l in self.lights]
            names |= {
                event.name
                for event in self.custom_events
                if custom_event_active_on(event, now.date())
                and any(event.applies_to(entity) for entity in light_entities)
            }
        self.todays_candidate_names = names
        self.async_update_listeners()  # lets switch.py add/remove tonight-skip entities

    def get_all_event_names(self) -> list[str]:
        """Every event name in the enabled region+categories calendar --
        drives the static, always-present permanent-skip switches."""
        config = build_schedule_config(self.region, self.categories)
        holidays = get_enabled_holidays(config, dt_util.now().year)
        return all_event_names(holidays)

    def set_notes_enabled(self, enabled: bool) -> None:
        """Turn On This Day notes on or off. Display only: no light changes."""
        self.notes_enabled = enabled
        self.hass.config_entries.async_update_entry(
            self._entry, options={**self._entry.options, CONF_NOTES_ENABLED: enabled}
        )
        self.async_update_listeners()

    async def async_set_permanent_skip(self, event_name: str, skipped: bool) -> None:
        """Skip (or restore) an event permanently. Always reversible --
        this is the same set either direction;
        there is no separate one-way "permanent" code path.
        """
        if skipped:
            self.skipped_events.add(event_name)
        else:
            self.skipped_events.discard(event_name)
        self.hass.config_entries.async_update_entry(
            self._entry,
            options={**self._entry.options, CONF_SKIPPED_EVENTS: sorted(self.skipped_events)},
        )
        # async_refresh(), not async_request_refresh() -- the latter is
        # debounced (meant for coalescing rapid automatic triggers), which
        # left the switch's own reported state stale immediately after a
        # toggle in testing. A direct user action should update
        # deterministically and immediately, not wait out a debounce window.
        await self.async_refresh()

    async def async_set_tonight_skip(self, event_name: str, skipped: bool) -> None:
        """Skip (or restore) an event for tonight only. In-memory only --
        see tonight_skips' field docstring for why, and
        ensure_today_candidates() for how/when it resets.
        """
        if skipped:
            self.tonight_skips.add(event_name)
        else:
            self.tonight_skips.discard(event_name)
        await self.async_refresh()  # same reasoning as async_set_permanent_skip above

    def _tonight_pick_for_lights(self) -> dict[str, str]:
        """The per-light dict ScheduleConfig.tonight_pick actually expects,
        built by fanning self.tonight_pick out to every configured light's
        name -- see tonight_pick's field docstring for why this is a
        single global value in storage instead of v1's per-light dict."""
        if not self.tonight_pick:
            return {}
        return {light.get(CONF_NAME, ""): self.tonight_pick for light in self.lights}

    async def async_set_tonight_pick(self, event_name: str) -> None:
        """Pick one event out of tonight's awareness-tier collision, for
        every configured light. Calling this again with the same event
        name clears it back to split mode -- matches v1's ☆-click toggle
        behavior exactly, and the same interaction shape as the skip
        buttons already on this card, rather than a second control.
        """
        self.tonight_pick = None if self.tonight_pick == event_name else event_name
        await self.async_refresh()  # same reasoning as async_set_permanent_skip above

    async def async_set_color_override(self, event_name: str, colors: list[str]) -> None:
        """Override an event's built-in colors, persisted until changed
        or reset again -- matches v1's saveEventColorOverride()."""
        self.color_overrides[event_name] = tuple(colors)
        self.hass.config_entries.async_update_entry(
            self._entry,
            options={
                **self._entry.options,
                CONF_COLOR_OVERRIDES: {k: list(v) for k, v in self.color_overrides.items()},
            },
        )
        await self.async_refresh()  # same reasoning as async_set_permanent_skip above

    async def async_reset_color_override(self, event_name: str) -> None:
        """Clear an event's color override, restoring its built-in
        default -- matches v1's resetEventColorOverride()."""
        self.color_overrides.pop(event_name, None)
        self.hass.config_entries.async_update_entry(
            self._entry,
            options={
                **self._entry.options,
                CONF_COLOR_OVERRIDES: {k: list(v) for k, v in self.color_overrides.items()},
            },
        )
        await self.async_refresh()  # same reasoning as async_set_permanent_skip above

    async def async_set_event_effect(
        self, event_name: str, light_entity: str, effect: str | None
    ) -> None:
        """Run one of the light's own effects during an event instead of the
        event's colors. None goes back to the colors."""
        light = self.light_config_for(light_entity)
        if light is None:
            raise ServiceValidationError("That light isn't set up in ChromaCal.")
        if effect is not None and effect not in effect_list(self.hass, light_entity):
            raise ServiceValidationError("That light doesn't have that effect right now.")
        lights = {k: v for k, v in self.event_effects.get(event_name, {}).items() if k != light_entity}
        if effect is not None:
            lights[light_entity] = effect
            self._effect_lights.add(light_entity)
        self.event_effects.pop(event_name, None)
        if lights:
            self.event_effects[event_name] = lights
        self._persist_event_effects()
        await self.async_refresh()
        # If the event is on right now, change over at once.
        await self.async_recheck_color_cycle(dt_util.now())

    def _persist_event_effects(self) -> None:
        self.hass.config_entries.async_update_entry(
            self._entry,
            options={
                **self._entry.options,
                CONF_EVENT_EFFECTS: {k: dict(v) for k, v in self.event_effects.items()},
            },
        )

    def effects_for(self, light_entity: str) -> dict[str, str]:
        """Event name -> effect, for the effects this light can run now."""
        light = self.light_config_for(light_entity)
        return dict(light.effects) if light is not None else {}

    def custom_event_by_id(self, event_id: str) -> CustomEvent | None:
        return next((e for e in self.custom_events if e.id == event_id), None)

    def _custom_events_for_light(self, light_entity: str) -> tuple[CustomEvent, ...]:
        return tuple(e for e in self.custom_events if e.applies_to(light_entity))

    def _validated_custom_event(self, event: CustomEvent) -> CustomEvent:
        """Validate a fully-merged custom event and return it normalized
        (trimmed name, "HH:MM" times, no year on yearly events). Raises
        ServiceValidationError with a message the panel shows inline."""

        def fail(message: str) -> None:
            raise ServiceValidationError(message)

        name = event.name.strip()
        if not 1 <= len(name) <= CUSTOM_EVENT_NAME_MAX:
            fail(f"Name must be 1-{CUSTOM_EVENT_NAME_MAX} characters.")
        lowered = name.lower()
        builtin = all_builtin_event_names().get(lowered)
        if builtin is not None:
            fail(f"That name is already used by a built-in event ({builtin}).")
        if lowered == "default":
            fail('"Default" is reserved.')
        clash = next(
            (e for e in self.custom_events if e.id != event.id and e.name.lower() == lowered), None
        )
        if clash is not None:
            fail(f"That name is already used by another custom event ({clash.name}).")

        if not 1 <= len(event.colors) <= MAX_COLOR_OVERRIDE_COLORS:
            fail(f"Pick 1-{MAX_COLOR_OVERRIDE_COLORS} colors.")
        if event.mode not in CUSTOM_EVENT_MODES:
            fail(f"Unknown mode: {event.mode}.")
        if event.override_fill not in CUSTOM_EVENT_FILLS:
            fail(f"Unknown fill: {event.override_fill}.")
        if event.repeat not in CUSTOM_EVENT_REPEATS:
            fail(f"Unknown repeat: {event.repeat}.")
        if event.event_type not in CUSTOM_EVENT_TYPES:
            fail(f"Unknown event type: {event.event_type}.")
        if not 1 <= event.priority <= 10:
            fail("Priority must be 1-10.")

        for label, month, day in (
            ("Start", event.start_month, event.start_day),
            ("End", event.end_month, event.end_day),
        ):
            try:
                date(2024, month, day)  # leap year, so Feb 29 is allowed
            except ValueError:
                fail(f"{label} date {month}/{day} isn't a real date.")
        year = event.year if event.repeat == "once" else None
        if event.repeat == "once" and year is None:
            fail("A one-time event needs a year.")

        def normalize_time(label: str, value: str | None) -> str | None:
            if value in (None, ""):
                return None
            try:
                hours = _parse_hour(value)
                hh, mm = (int(part) for part in value.split(":")[:2])
            except ValueError:
                fail(f"{label} time {value!r} isn't a valid time.")
            if not (0 <= hh <= 23 and 0 <= mm <= 59) or hours >= 24:
                fail(f"{label} time {value!r} isn't a valid time.")
            return f"{hh:02d}:{mm:02d}"

        start_time = normalize_time("Start", event.start_time)
        end_time = normalize_time("End", event.end_time)
        if start_time and end_time and end_time <= start_time:
            fail("End time must be after start time (same evening).")

        configured = {l.get(CONF_ENTITY) for l in self.lights}
        unknown = [light for light in event.lights if light not in configured]
        if unknown:
            fail(f"Not a ChromaCal light: {', '.join(unknown)}.")

        return dc_replace(event, name=name, year=year, start_time=start_time, end_time=end_time)

    async def _async_save_custom_events(self) -> None:
        """Persist custom events (and skipped_events, which renames/deletes
        touch), recompute today's skippable names without resetting
        anything, then refresh. A color edit to the event currently
        showing doesn't change its fire key, so the color recheck runs
        right after to re-fire it immediately instead of within ~60s."""
        self.hass.config_entries.async_update_entry(
            self._entry,
            options={
                **self._entry.options,
                CONF_CUSTOM_EVENTS: [e.to_dict() for e in self.custom_events],
                CONF_SKIPPED_EVENTS: sorted(self.skipped_events),
                CONF_EVENT_EFFECTS: {k: dict(v) for k, v in self.event_effects.items()},
            },
        )
        self._recompute_today_candidates(dt_util.now())
        await self.async_refresh()
        await self.async_recheck_color_cycle(dt_util.now())

    async def async_create_custom_event(self, fields: dict[str, Any]) -> str:
        if len(self.custom_events) >= MAX_CUSTOM_EVENTS:
            raise ServiceValidationError(
                f"You already have {MAX_CUSTOM_EVENTS} custom events. Delete one first."
            )
        event = self._validated_custom_event(CustomEvent(id=uuid.uuid4().hex, **fields))
        self.custom_events = [*self.custom_events, event]
        await self._async_save_custom_events()
        return event.id

    async def async_update_custom_event(self, event_id: str, changes: dict[str, Any]) -> None:
        current = self.custom_event_by_id(event_id)
        if current is None:
            raise ServiceValidationError(f"No custom event with id {event_id}.")
        updated = self._validated_custom_event(dc_replace(current, **changes))
        if updated.name != current.name:
            # Names are the key for skips -- carry them over to the new name.
            for skips in (self.skipped_events, self.tonight_skips):
                if current.name in skips:
                    skips.discard(current.name)
                    skips.add(updated.name)
            if current.name in self.event_effects:
                self.event_effects[updated.name] = self.event_effects.pop(current.name)
        self.custom_events = [updated if e.id == event_id else e for e in self.custom_events]
        await self._async_save_custom_events()

    async def async_delete_custom_event(self, event_id: str) -> None:
        current = self.custom_event_by_id(event_id)
        if current is None:
            raise ServiceValidationError(f"No custom event with id {event_id}.")
        self.skipped_events.discard(current.name)
        self.tonight_skips.discard(current.name)
        self.event_effects.pop(current.name, None)
        self.custom_events = [e for e in self.custom_events if e.id != event_id]
        await self._async_save_custom_events()

    def _schedule_config(self) -> ScheduleConfig:
        return build_schedule_config(
            self.region,
            self.categories,
            skipped_events=frozenset(self.skipped_events),
            tonight_skips=frozenset(self.tonight_skips),
            tonight_pick=self._tonight_pick_for_lights(),
            color_overrides=self.color_overrides,
        )

    def _persist_house_view(self) -> None:
        self.hass.config_entries.async_update_entry(
            self._entry,
            options={
                **self._entry.options,
                CONF_HOUSE_VIEW_MODE: self.house_view_mode,
                CONF_HOUSE_VIEW_PATH: self.house_view_path,
                CONF_HOUSE_VIEW_PATH_2D: self.house_view_paths["2d"],
                CONF_HOUSE_VIEW_PATH_3D: self.house_view_paths["3d"],
                CONF_HOUSE_VIEW_MARKERS: self.house_view_markers,
            },
        )

    @property
    def house_view_path(self) -> str:
        """The default view's file (what 2.13 and older read)."""
        return self.house_view_paths.get(self.house_view_mode, "")

    @property
    def shown_house_markers(self) -> list[dict[str, Any]]:
        """The markers placed on the picture and the model in use now."""
        return [
            marker
            for marker in self.house_view_markers
            if marker["file"] == self.house_view_paths.get(marker["mode"], "")
        ]

    @property
    def other_house_marker_files(self) -> list[dict[str, Any]]:
        """Files not in use now that have markers saved, so the panel can
        offer to copy them."""
        counts: dict[tuple[str, str], int] = {}
        for marker in self.house_view_markers:
            if marker["file"] and marker["file"] != self.house_view_paths.get(marker["mode"], ""):
                key = (marker["mode"], marker["file"])
                counts[key] = counts.get(key, 0) + 1
        return [{"mode": mode, "path": path, "count": n} for (mode, path), n in counts.items()]

    def _check_marker_room(self, on_file: int, adding: int) -> None:
        if on_file + adding > MAX_HOUSE_MARKERS:
            raise ServiceValidationError(
                f"House View supports up to {MAX_HOUSE_MARKERS} markers on one picture or model. "
                "Remove one first."
            )
        if len(self.house_view_markers) + adding > MAX_SAVED_HOUSE_MARKERS:
            raise ServiceValidationError(
                f"House View can save up to {MAX_SAVED_HOUSE_MARKERS} markers in all. "
                "Remove some from a picture or model you don't use."
            )

    async def async_set_house_view(
        self, mode: str, path: str, copy_markers_from: str | None = None
    ) -> None:
        """Set the file for one view (2D picture or 3D model), and make that
        view the default for screens that haven't picked their own.

        The path must be a file this HA instance serves from /config/www/
        (a /local/... path), so House View can't be pointed at another
        site or used to probe one.

        Each file keeps its own markers. copy_markers_from names another
        file of the same kind whose markers this one should start with; it
        does nothing if this file already has some, so a double tap can't
        double them."""
        path = path.strip()
        if not is_safe_house_view_path(path):
            raise ServiceValidationError(
                "House View files must be uploaded through ChromaCal, or be in "
                "your HA /config/www/ folder as a /local/... path "
                "(for example /local/house.png)."
            )
        kind = house_view_kind(path)
        if kind is not None and kind != mode:
            raise ServiceValidationError(
                "That file is a 3D model (.glb/.gltf); use it with 3D Model."
                if kind == "3d"
                else "3D Model needs a .glb or .gltf file; use pictures with 2D Picture."
            )
        markers = self.house_view_markers
        if path and not self.house_view_paths[mode]:
            # Saved before 2.15.2 with no file chosen: they go with this one.
            markers = [
                {**marker, "file": path} if marker["mode"] == mode and not marker["file"] else marker
                for marker in markers
            ]
        if (
            path
            and copy_markers_from
            and not any(m["mode"] == mode and m["file"] == path for m in markers)
        ):
            copies = [
                {**marker, "id": uuid.uuid4().hex, "file": path}
                for marker in markers
                if marker["mode"] == mode and marker["file"] == copy_markers_from
            ]
            self._check_marker_room(0, len(copies))
            markers = [*markers, *copies]
        self.house_view_markers = markers
        self.house_view_mode = mode
        self.house_view_paths[mode] = path
        self._persist_house_view()
        await self.async_refresh()  # same reasoning as async_set_permanent_skip above

    async def async_add_house_marker(
        self,
        mode: str,
        x: float,
        y: float,
        z: float | None,
        *,
        size: float | None = None,
        light_entity: str | None = None,
        part: str | None = None,
        also_at: Iterable[dict[str, Any]] = (),
        points: list[list[float]] | None = None,
    ) -> None:
        """Drop a new, unassigned marker -- matches v1's addMarker(). Uses
        a generated id rather than list position -- see
        CONF_HOUSE_VIEW_MARKERS for why. also_at adds more spots with the
        same light and size in the same save: all of them, or none if
        there isn't room.

        Rebuilds the list fresh (`[*old, new]`) rather than `.append()`,
        matching `async_assign_house_marker`'s reasoning -- `.append()`
        happens to be safe today only because it changes the list's
        length, which the state machine's equality check catches
        incidentally, not because anything here is actually disciplined
        about rebuilding. Closing that "safe by accident" gap now rather
        than leaving it as the one remaining spot in this codebase
        relying on it."""
        file = self.house_view_paths[mode]
        if points:
            # One line, not several spots: it starts at its first corner.
            if mode != "2d" or part is not None or also_at:
                raise ServiceValidationError("Lines can only be drawn on a 2D picture.")
            x, y = points[0]
            z = None
        spots = [{"x": x, "y": y, "z": z, "part": part}, *also_at]
        self._check_marker_room(
            sum(m["mode"] == mode and m["file"] == file for m in self.house_view_markers),
            len(spots),
        )
        added = []
        for spot in spots:
            new_marker = {
                "id": uuid.uuid4().hex,
                "mode": mode,
                "file": file,
                "x": spot["x"],
                "y": spot["y"],
                "z": spot.get("z"),
                "light_entity": light_entity,
            }
            # Only stored when given, so markers saved before these existed
            # and new plain markers look the same.
            if size is not None:
                new_marker["size"] = size
            if spot.get("part") is not None:
                new_marker["part"] = spot["part"]
            if points:
                new_marker["points"] = points
            added.append(new_marker)
        self.house_view_markers = [*self.house_view_markers, *added]
        self._persist_house_view()
        await self.async_refresh()  # same reasoning as async_set_permanent_skip above

    async def async_assign_house_marker(
        self, marker_id: str | list[str], light_entity: str | None
    ) -> None:
        """Assign (or, if light_entity is None, clear) which light a
        marker (or each of several, in one save) represents -- matches v1's assignMarkerLight(). Silently a
        no-op for an unknown marker_id, same idiom as
        async_reset_color_override's pop(..., None) above (e.g. a second,
        racing removal).

        Rebuilds a new list containing a new dict for the matched marker,
        rather than mutating the existing dict in place -- mutating in
        place left `sensor.py`'s exposed `markers` attribute permanently
        stale until the next restart. Root cause, confirmed against real
        HA core source: `extra_state_attributes` only shallow-copies the
        list (`list(self.house_view_markers)`), so the marker dicts inside
        it are the SAME objects HA's state machine ends up holding as the
        "old" state's attributes. An in-place mutation retroactively edits
        that stored "old" snapshot too, so `core.py`'s own
        `old_state.attributes == attributes` dedup check in
        `async_set_internal` sees no difference and never fires
        `state_changed` -- a real value change with no event to announce
        it. `add`/`remove` never hit this: `add` appends a new dict (list
        length differs), `remove` rebuilds the whole list (length differs
        again) -- only an in-place same-length, same-identity mutation is
        invisible to that check."""
        ids = {marker_id} if isinstance(marker_id, str) else set(marker_id)
        self.house_view_markers = [
            {**marker, "light_entity": light_entity} if marker["id"] in ids else marker
            for marker in self.house_view_markers
        ]
        self._persist_house_view()
        await self.async_refresh()  # same reasoning as async_set_permanent_skip above

    async def async_update_house_marker(self, marker_id: str, changes: dict[str, Any]) -> None:
        """Move a placed marker (x/y, plus z in 3D) and/or change its size,
        so a marker dropped slightly off can be dragged into place instead
        of removed and re-placed. Only the keys given change. A no-op for
        an unknown marker_id, like assign. Builds new dicts for the same
        reason as async_assign_house_marker."""
        allowed = {key: value for key, value in changes.items() if key in ("x", "y", "z", "size", "part")}
        points = changes.get("points")
        if not allowed and not points:
            return

        def _changed(marker: dict[str, Any]) -> dict[str, Any]:
            if "points" not in marker:
                return {**marker, **allowed}  # a dot stays a dot
            # A line moves only by its corners, so x/y can't drift off it.
            changed = {**marker, "size": allowed["size"]} if "size" in allowed else dict(marker)
            if points:
                changed.update(points=points, x=points[0][0], y=points[0][1])
            return changed

        self.house_view_markers = [
            _changed(marker) if marker["id"] == marker_id else marker
            for marker in self.house_view_markers
        ]
        self._persist_house_view()
        await self.async_refresh()  # same reasoning as async_set_permanent_skip above

    async def async_set_house_marker_sizes(self, mode: str, size: float) -> None:
        """Give every marker on the picture or model in use the same size --
        the panel's "Use for all", so lining up a row of lights doesn't
        mean sizing each marker by hand. One save, not one per marker."""
        self.house_view_markers = [
            {**marker, "size": size}
            if marker["mode"] == mode and marker["file"] == self.house_view_paths[mode]
            else marker
            for marker in self.house_view_markers
        ]
        self._persist_house_view()
        await self.async_refresh()  # same reasoning as async_set_permanent_skip above

    async def async_remove_house_marker(self, marker_id: str | list[str]) -> None:
        """Remove one marker, or several in one save."""
        ids = {marker_id} if isinstance(marker_id, str) else set(marker_id)
        self.house_view_markers = [
            marker for marker in self.house_view_markers if marker["id"] not in ids
        ]
        self._persist_house_view()
        await self.async_refresh()  # same reasoning as async_set_permanent_skip above

    def _is_overridden(self, light_entity: str) -> bool:
        """True if auto-fire and color-cycling should stand down for this
        light right now. Ported from v1's isOverridden gate. Absent from
        _manual_override means no override; see ManualOverride for what
        an entry's source/expires_at mean.
        """
        override = self._manual_override.get(light_entity)
        if override is None:
            return False
        return override.expires_at is None or dt_util.now() < override.expires_at

    def _clear_override_if_owned(self, light_entity: str, source: str) -> None:
        """Clear light_entity's override only if `source` still owns it.

        The ownership-aware alternative to a blind .pop() -- without this,
        one source's cleanup (Force White's resume timer, Salute's finally
        block, Emergency's stop) can clear a *different* source's still-
        active override on the same light, if that source took over in
        the meantime. Every cleanup path uses this instead of popping
        directly; async_stop_all_overrides() is the one deliberate
        exception, since an unconditional clear is exactly what "stop
        everything" means.
        """
        current = self._manual_override.get(light_entity)
        if current is not None and current.source == source:
            self._manual_override.pop(light_entity, None)

    def _clear_override_if_current(self, light_entity: str, override: ManualOverride) -> bool:
        """Clear light_entity's override only if it is still this exact one.

        Stricter than _clear_override_if_owned(): a timed resume timer must
        not end a *newer* override from the same source -- e.g. Force White
        pressed for 30 minutes, then pressed again as "until I turn it off";
        the first press's timer would otherwise drop the indefinite hold at
        the 30-minute mark. Returns True if it cleared something.
        """
        if self._manual_override.get(light_entity) is not override:
            return False
        self._manual_override.pop(light_entity, None)
        return True

    def light_config_for(self, light_entity: str) -> LightConfig | None:
        """Look up and build the LightConfig for one configured light by
        entity id. None if it's no longer configured (defensive; shouldn't
        happen for a light_entity sourced from self.lights itself).

        Public (no leading underscore) since Tonight's Schedule sensor
        reads it too now, not just Force White -- same reasoning as
        verify_state_for/override_for below: a real accessor instead of
        every caller reaching into a private helper.
        """
        light_data = next(
            (l for l in self.lights if l.get(CONF_ENTITY) == light_entity), None
        )
        return self._light_config(light_data) if light_data is not None else None

    def _light_config(self, light_data: dict[str, Any]) -> LightConfig:
        """build_light_config(), with its color sets matched to the lights
        that are in the group right now, and its effects to those it has."""
        entity = light_data.get(CONF_ENTITY, "")
        chosen = {
            event: lights[entity] for event, lights in self.event_effects.items() if entity in lights
        }
        light = dc_replace(
            build_light_config(light_data), effects=usable_effects(self.hass, entity, chosen)
        )
        if not light.color_sets:
            return light
        members = group_members(self.hass, light_data.get(CONF_ENTITY, ""))
        return dc_replace(light, color_sets=current_color_sets(light.color_sets, members))

    async def _async_update_data(self) -> dict[str, LightSchedule]:
        now = dt_util.now()
        now_hour = now.hour + now.minute / 60
        self.ensure_today_candidates(now)
        sunset_hour = self._resolve_sunset()
        config = self._schedule_config()
        holidays = get_enabled_holidays(config, now.year)
        upcoming_customs = tuple(self.custom_events) if self.categories.get("personal") else ()
        self.upcoming_events = get_upcoming_events(
            now,
            holidays,
            upcoming_customs,
            next_year_holidays=get_enabled_holidays(config, now.year + 1),
        )
        # Notes follow the user's choices: only their region and categories
        # (holidays is already filtered), and nothing they skipped, for
        # good or just tonight.
        self.today_notes = notes_for_date(
            now.date(), holidays, self.skipped_events | self.tonight_skips
        )

        result: dict[str, LightSchedule] = {}
        for light_data in self.lights:
            light = self._light_config(light_data)
            light_entity = light_data.get(CONF_ENTITY, "")
            light_config = dc_replace(config, custom_events=self._custom_events_for_light(light_entity))
            segments = get_night_segments(now, light, light_config, holidays, sunset_hour=sunset_hour)
            current = get_current_segment(segments, now_hour)
            result[light_entity] = LightSchedule(
                light_entity=light_entity,
                light_name=light.name or light_entity,
                segments=segments,
                current_segment=current,
                sunset_hour=sunset_hour,
                schedule_end_hour=resolve_cfg_end_hour(light),
                subentry_id=light_data.get(CONF_SUBENTRY_ID, ""),
            )
            if current is not None:
                _LOGGER.debug(
                    "ChromaCal: %s has an event now (%s)",
                    self._log_id(light_entity),
                    "custom" if current.is_custom else "built in",
                )

            await self._auto_fire(light_entity, light, segments, sunset_hour, now)

        return result

    async def _auto_fire(
        self,
        light_entity: str,
        light: LightConfig,
        segments: list[NightSegment],
        sunset_hour: float | None,
        now: datetime,
    ) -> None:
        """Fire a light.turn_on/turn_off when the desired state (the coarse
        tier/event key) has changed.

        Ports getDesiredFireKey()/fireScheduledCommand()'s firing decision
        from v1. Only owns key transitions -- advancing the
        active color within a stable multi-color key is
        async_recheck_color_cycle()'s job, not this method's (see
        scheduling/fire.py's module docstring for why fireScheduledCommand
        alone never produced that in v1 either).
        """
        if not light_entity:
            return

        if self._is_overridden(light_entity):
            return

        desired_key = get_desired_fire_key(now, light, segments, sunset_hour)

        if light_entity not in self._last_fire_key:
            # First-update guard, ported faithfully: observe what SHOULD be
            # happening without firing, so a fresh coordinator (HA startup)
            # doesn't immediately re-fire a command that's probably already
            # correct. Matches v1's page-load behavior exactly.
            self._last_fire_key[light_entity] = (
                desired_key if desired_key in _NO_FIRE_KEYS else "__init__"
            )
            _LOGGER.info(
                "ChromaCal: %s auto-fire initialized, observing (no fire on first load)",
                self._log_id(light_entity),
            )
            return

        if desired_key in _NO_FIRE_KEYS or desired_key == self._last_fire_key[light_entity]:
            return

        command = build_fire_command(desired_key, light, segments, now)
        self._overridden_since_fire.discard(light_entity)  # the schedule owns the light again

        # All state mutation happens here, synchronously, before the await
        # below -- not after. None of these statements themselves await, so
        # asyncio can't interleave another callback (e.g. the 60s color-cycle
        # recheck) partway through them: by the time control could possibly
        # yield to another coroutine, _last_fire_key and _last_fired_rgb_color
        # are already mutually consistent. Seeding after the await would
        # leave a real window where a key transition was visible but its
        # color wasn't yet recorded.
        self._last_fire_key[light_entity] = desired_key
        if (signature := color_signature(command)) is not None:
            self._last_fired_rgb_color[light_entity] = signature
        else:
            self._last_fired_rgb_color.pop(light_entity, None)

        if command is None:
            return

        await self._call_fire_command_verified(light_entity, light, desired_key, command)

    # People paste logs into public bug reports, so log lines never hold a
    # light's or event's name, a phone's name, or a schedule time (a start
    # can be the exact sunset, which hints at where a home is).

    def _log_id(self, light_entity: str) -> str:
        """"light 2" for the log: the same number as in diagnostics."""
        for index, light in enumerate(self.lights, start=1):
            if light.get(CONF_ENTITY) == light_entity:
                return f"light {index}"
        return "a removed light"

    def _error_for_log(self, err: Exception) -> str:
        """An error's text without light names, entity ids or phone names."""
        details = {
            detail: self._log_id(light.get(CONF_ENTITY, ""))
            for light in self.lights
            for detail in (light.get(CONF_ENTITY), light.get(CONF_NAME))
            if detail
        }
        text = str(err)
        # Longest first, so "Porch" can't leave half of "Front Porch" behind.
        for detail in sorted(details, key=len, reverse=True):
            text = text.replace(detail, details[detail])
        return f"{type(err).__name__}: {_ENTITY_LIKE.sub('<entity>', text)}"

    async def _call_fire_command(
        self,
        light_entity: str,
        light: LightConfig,
        key: str,
        command: FireCommand,
        *,
        from_send_retry: bool = False,
    ) -> bool:
        """Issue the actual service call and log the result or failure.

        Returns whether the call went through. Any new command for a light
        cancels that light's pending resend first (see
        _schedule_send_retry), except the resend itself.
        """
        if not from_send_retry:
            self._cancel_pending_send_retry(light_entity)
            self._fire_generation[light_entity] = self._fire_generation.get(light_entity, 0) + 1
            self._last_command[light_entity] = (key, command)
        # One command for the light, or one per color for a group in color
        # sets -- sent together, so the sets change at about the same time.
        command = self._ending_effects(light_entity, light_entity, key, command)
        calls: list[dict[str, Any]] = [
            {**command.service_data, "entity_id": list(lights), "rgb_color": list(rgb)}
            for lights, rgb in command.splits
        ] or [{"entity_id": light_entity, **command.service_data}]
        try:
            results = await asyncio.gather(
                *(
                    self.hass.services.async_call(
                        command.domain, command.service, data, blocking=True
                    )
                    for data in calls
                ),
                return_exceptions=True,  # one set's failure must not cut off another's
            )
            for result in results:
                if isinstance(result, BaseException):
                    raise result
            _LOGGER.info(
                "ChromaCal: fired %s.%s on %s (%s)",
                command.domain,
                command.service,
                self._log_id(light_entity),
                _key_kind(key),
            )
        except HomeAssistantError as err:
            # Mirrors v1's catch(e) around fireScheduledCommand -- a failed
            # service call (entity unavailable, etc.) shouldn't crash the
            # whole coordinator update. Deliberately narrower than v1's bare
            # catch: an unexpected error in this method's own logic (not a
            # service-call failure) should still surface loudly rather than
            # being swallowed.
            _LOGGER.error(
                "ChromaCal: auto-fire error for %s: %s",
                self._log_id(light_entity),
                self._error_for_log(err),
            )
            return False
        return True

    def _ending_effects(
        self, light_entity: str, target: str, key: str, command: FireCommand
    ) -> FireCommand:
        """Make sure a plain color or white really is plain.

        WLED and a few others keep an effect running when only the color
        changes. The effect is stopped on lights ChromaCal runs effects on,
        and always for Force White and Emergency. A user's own effect is
        put back with the next scheduled color. `target` is the light the
        command goes to: `light_entity` itself, or one light in its group.
        """
        if not is_solid(command):
            extra = effect_start_data(self.hass, target, command)
            return dc_replace(command, service_data={**command.service_data, **extra})
        # By the override, not only the key: retries and checks have their own.
        override = self._manual_override.get(light_entity)
        must_be_plain = key.startswith(("force_white", "emergency")) or (
            override is not None
            and override.source in (_OVERRIDE_SOURCE_FORCE_WHITE, _OVERRIDE_SOURCE_EMERGENCY)
        )
        if not must_be_plain and light_entity not in self._effect_lights:
            own = self._paused_effect.pop(light_entity, None)
            effect = own if own in effect_list(self.hass, target) else None
        else:
            effect = stop_effect_name(self.hass, target)
            state = self.hass.states.get(target)
            running = state.attributes.get("effect") if state is not None else None
            if effect and running and running != effect and light_entity not in self._effect_lights:
                self._paused_effect.setdefault(light_entity, running)
        if effect is None:
            return command
        return dc_replace(command, service_data={**command.service_data, "effect": effect})

    def _cancel_all_send_retries(self) -> None:
        for light_entity in list(self._send_retry_unsub):
            self._cancel_pending_send_retry(light_entity)

    def _cancel_pending_send_retry(self, light_entity: str) -> None:
        unsub = self._send_retry_unsub.pop(light_entity, None)
        if unsub is not None:
            unsub()

    def _schedule_send_retry(
        self,
        light_entity: str,
        light: LightConfig,
        key: str,
        command: FireCommand,
        attempt: int = 0,
    ) -> None:
        """Resend a command that never left HA, after
        SEND_RETRY_DELAYS_SECONDS[attempt]. Gives up with a notification
        once every delay has been tried: a light stuck in the wrong state
        while the panel says otherwise must never stay quiet (Force White
        is the one-tap "I need to see" override)."""
        delay = SEND_RETRY_DELAYS_SECONDS[attempt]
        generation = self._fire_generation.get(light_entity, 0)

        async def _resend(_now: datetime) -> None:
            self._send_retry_unsub.pop(light_entity, None)  # this timer just fired
            _LOGGER.warning(
                "ChromaCal: resending %s to %s (attempt %d of %d)",
                _key_kind(key),
                self._log_id(light_entity),
                attempt + 1,
                len(SEND_RETRY_DELAYS_SECONDS),
            )
            if await self._call_fire_command(
                light_entity, light, key, command, from_send_retry=True
            ):
                persistent_notification.async_dismiss(
                    self.hass, _send_failure_notification_id(light_entity)
                )
                return
            if self._fire_generation.get(light_entity, 0) != generation:
                return  # a newer command went out while this one was in flight
            if attempt + 1 < len(SEND_RETRY_DELAYS_SECONDS):
                self._schedule_send_retry(light_entity, light, key, command, attempt + 1)
                return
            persistent_notification.async_create(
                self.hass,
                (
                    f"**{light.name or light_entity}** didn't get ChromaCal's "
                    f"**{key.replace('_', ' ')}** command after "
                    f"{len(SEND_RETRY_DELAYS_SECONDS) + 1} tries, so it may not be "
                    "showing what the panel says. Check the light and its "
                    "Zigbee/Wi-Fi connection, then press the button again."
                ),
                title="💡 ChromaCal: Light Didn't Respond",
                notification_id=_send_failure_notification_id(light_entity),
            )

        self._send_retry_unsub[light_entity] = async_call_later(
            self.hass, timedelta(seconds=delay), _resend
        )

    async def _call_fire_command_verified(
        self, light_entity: str, light: LightConfig, key: str, command: FireCommand
    ) -> None:
        """Same as _call_fire_command, plus verify-and-retry: after
        firing, confirm the light actually reports the intended state
        instead of just trusting the service call landed.

        Used by the real schedule-driven fire paths only -- _auto_fire,
        async_force_fire's per-light loop, and Force White's initial fire --
        NOT Salute's volley steps or Emergency's flasher, both of which
        already re-fire every few seconds by design; layering a
        180-second-plus wait-and-retry loop into either would fight their
        own timing rather than help it. async_recheck_color_cycle's ~60s
        re-fire is excluded for the same reason.

        Verification runs as a background task scheduled via
        async_call_later (the same idiom Force White's own resume already
        uses), not a long-lived asyncio.sleep here -- this method returns
        as soon as the initial command is issued, so callers on the
        5-minute coordinator cycle or a button press are never blocked for
        up to five minutes waiting out a full check-delay + retry sequence.

        Any previous still-pending verify chain for this exact light is
        cancelled first -- if a new fire arrives (a later schedule
        transition) before an earlier chain finished, only the newest
        chain should be live; two overlapping chains for one light would
        double-fire retries and could report a stale result.

        Verify Off scheduling lives here too, ahead of verify-and-retry's
        verify_enabled early-return below -- it's a genuinely independent
        toggle (a light can have verify_enabled=False, verify_off_enabled=
        True, or any other combination), so it must not be affected by
        that return. Cancelling any previous pending Verify Off check on
        every fire (not just an 'off' one) closes the same real gap
        _cancel_pending_verify closes above: if Force White fires later
        that same night (goes through this same method), a stale check
        from the original scheduled 'off' must not survive to misreport
        against a now-deliberately-on light.
        """
        # Before the send, not after: sending can take seconds, and an old
        # check that comes due meanwhile would re-send the old color on top
        # of this command.
        self._cancel_pending_verify(light_entity)
        self._cancel_pending_verify_off(light_entity)
        generation = self._fire_generation.get(light_entity, 0) + 1
        sent = await self._call_fire_command(light_entity, light, key, command)
        if self._fire_generation.get(light_entity, 0) != generation:
            return  # a newer command went out meanwhile and does its own checks
        if sent:
            persistent_notification.async_dismiss(
                self.hass, _send_failure_notification_id(light_entity)
            )
        else:
            # Independent of verify_enabled: verify is "did the light do
            # it?", this is "did the command even leave HA?"
            self._schedule_send_retry(light_entity, light, key, command)

        if key == "off":
            self._schedule_off_followup(light_entity, light, command)
        if key == "off" and light.verify_off_enabled:
            self._schedule_verify_off_check(light_entity, light)

        if not light.verify_enabled or not is_verifiable(command):
            return

        self._verify_state[light_entity] = VerifyState(
            result="pending", checked_at=None, attempts_used=0
        )

        fade_ends = dt_util.utcnow() + timedelta(
            seconds=command.service_data.get("transition", 0)
        )

        async def _first_check(_now: datetime) -> None:
            await self._run_verify_check(
                light_entity, light, command, light.verify_retry_count, fade_ends
            )

        self._verify_pending_unsub[light_entity] = async_call_later(
            self.hass, timedelta(seconds=light.verify_check_delay), _first_check
        )

    def _cancel_pending_verify(self, light_entity: str) -> None:
        unsub = self._verify_pending_unsub.pop(light_entity, None)
        if unsub is not None:
            unsub()

    def _cancel_pending_verify_off(self, light_entity: str) -> None:
        unsub = self._verify_off_pending_unsub.pop(light_entity, None)
        if unsub is not None:
            unsub()

    def _schedule_verify_off_check(self, light_entity: str, light: LightConfig) -> None:
        """Arm a one-shot check at light.schedule_end_time + 30 minutes,
        real clock time -- matches v1's verifyH = cfgEnd + 0.5 exactly.
        Clamped to fire immediately (delay 0) if that instant has already
        passed by the time this runs -- a real possibility if a manual
        override delayed the 'off' fire itself past the target.
        """
        now = dt_util.now()
        target = verify_off_target_datetime(now, light) + timedelta(minutes=30)
        delay = max((target - now).total_seconds(), 0.0)

        async def _check(_now: datetime) -> None:
            await self._run_verify_off_check(light_entity, light)

        self._verify_off_pending_unsub[light_entity] = async_call_later(self.hass, delay, _check)

    async def _run_verify_off_check(self, light_entity: str, light: LightConfig) -> None:
        """The actual Verify Off check: read real state, decide, notify --
        either outcome, per the maintainer's own confirmation (v1 only notified on
        failure). Skips entirely (no notification either way) if something
        else currently owns this light -- Salute/Emergency fire via raw
        _call_fire_command, not this method's _verified wrapper, so they
        don't get the cancel-on-every-fire treatment above; checking here
        instead covers that gap without threading a cancel call into every
        override's own start path.
        """
        self._verify_off_pending_unsub.pop(light_entity, None)  # this timer just fired
        if self._is_overridden(light_entity):
            _LOGGER.info(
                "ChromaCal: skipping Verify Off check for %s -- a manual override is active",
                self._log_id(light_entity),
            )
            return

        state = self.hass.states.get(light_entity)
        actual_state = state.state if state is not None else None
        off_target = verify_off_target_datetime(dt_util.now(), light)
        minutes_past = (dt_util.now() - off_target).total_seconds() / 60
        result = decide_verify_off_check(light.name or light_entity, actual_state, minutes_past)
        await self._notify_verify_off(light_entity, light, result)

    async def _notify_verify_off(
        self, light_entity: str, light: LightConfig, result: VerifyOffResult
    ) -> None:
        # Success is the only outcome this toggle ever silences -- failure
        # always gets through regardless, since the whole point of Verify
        # Off is that problems are never the thing that goes quiet.
        if result.success and not light.verify_off_notify_on_success:
            return

        title = "💡 ChromaCal: Confirmed Off" if result.success else "💡 ChromaCal: Verify Off Failed"
        persistent_notification.async_create(
            self.hass,
            result.message,
            title=title,
            notification_id=_verify_off_notification_id(light_entity),
        )

        service = light.verify_off_notify_service
        if not service:
            return
        if not is_valid_notify_service(service):
            # The config flow rejects these; this guards settings saved
            # before that check existed.
            _LOGGER.warning(
                "ChromaCal: ignoring Verify Off notify target for %s -- "
                "only notify.* services are allowed",
                self._log_id(light_entity),
            )
            return
        domain, _, svc = service.partition(".")
        try:
            await self.hass.services.async_call(
                domain, svc, {"message": result.message, "title": title}
            )
        except HomeAssistantError as err:
            _LOGGER.error(
                "ChromaCal: Verify Off notify service failed for %s: %s",
                self._log_id(light_entity),
                self._error_for_log(err),
            )

    async def _run_verify_check(
        self,
        light_entity: str,
        light: LightConfig,
        command: FireCommand,
        attempts_left: int,
        fade_ends: datetime | None = None,
    ) -> None:
        """One verify check. On a match, records success and clears any
        stale failure notification. On a mismatch with attempts remaining,
        re-fires a short-transition retry (see build_retry_command) and
        schedules the next check VERIFY_RETRY_INTERVAL_SECONDS later. On a
        mismatch with no attempts left, notifies.

        Until `fade_ends` the light is still on its way, so only on/off is
        checked, and a retry takes the rest of the fade: a 45-minute sunset
        fade must not jump to full brightness at its first check.
        """
        fade_left = (fade_ends - dt_util.utcnow()).total_seconds() if fade_ends else 0
        self._verify_pending_unsub.pop(light_entity, None)  # this timer just fired
        state = self.hass.states.get(light_entity)
        attempts_used = light.verify_retry_count - attempts_left
        actual_state = state.state if state is not None else None
        actual_brightness = state.attributes.get("brightness") if state is not None else None
        if fade_left > 0:
            actual_brightness = None

        if state_matches(command, actual_state, actual_brightness):
            self._verify_state[light_entity] = VerifyState(
                result="ok", checked_at=dt_util.now(), attempts_used=attempts_used
            )
            persistent_notification.async_dismiss(self.hass, _verify_notification_id(light_entity))
            return

        if attempts_left <= 0:
            self._verify_state[light_entity] = VerifyState(
                result="failed", checked_at=dt_util.now(), attempts_used=attempts_used
            )
            self._notify_verify_failure(light_entity, light, command, actual_state)
            return

        _LOGGER.warning(
            "ChromaCal: verify failed for %s (wanted %s, got %s) -- retrying, %d attempt(s) left",
            self._log_id(light_entity),
            "on" if command.service == "turn_on" else "off",
            actual_state,
            attempts_left,
        )
        # Still pending -- but record the attempt now, not only at ok/failed,
        # so a mid-sequence read of verify_state_for() (a future panel
        # surface, or just this) shows real progress instead of a stale
        # attempts_used=0 through the whole retry window.
        self._verify_state[light_entity] = VerifyState(
            result="pending", checked_at=dt_util.now(), attempts_used=attempts_used
        )
        retry_command = build_retry_command(command)
        if fade_left > retry_command.service_data.get("transition", 0):
            retry_command = dc_replace(
                command, service_data={**command.service_data, "transition": round(fade_left)}
            )
        generation = self._fire_generation.get(light_entity, 0) + 1
        await self._call_fire_command(light_entity, light, "verify_retry", retry_command)
        if self._fire_generation.get(light_entity, 0) != generation:
            return  # a newer command went out meanwhile; this check is stale

        async def _next_check(_now: datetime) -> None:
            await self._run_verify_check(light_entity, light, command, attempts_left - 1, fade_ends)

        self._verify_pending_unsub[light_entity] = async_call_later(
            self.hass, timedelta(seconds=VERIFY_RETRY_INTERVAL_SECONDS), _next_check
        )

    def _notify_verify_failure(
        self,
        light_entity: str,
        light: LightConfig,
        command: FireCommand,
        actual_state: str | None,
    ) -> None:
        wanted = "on" if command.service == "turn_on" else "off"
        persistent_notification.async_create(
            self.hass,
            (
                f"**{light.name or light_entity}** should be **{wanted}**, but "
                f"still reports **{actual_state or 'unknown'}** after "
                f"{light.verify_retry_count} retry attempt(s). Check the light "
                "and its ZHA/Zigbee connection."
            ),
            title="💡 ChromaCal: Verify Failed",
            notification_id=_verify_notification_id(light_entity),
        )

    def verify_state_for(self, light_entity: str) -> VerifyState | None:
        """This light's most recent verify-and-retry outcome, if any --
        read by sensor.py to expose real state (a future schedule
        panel needs this for an honest "Verify Off" row) instead of the
        private _verify_state dict being reached into directly."""
        return self._verify_state.get(light_entity)

    def _mark_overridden(self, light_entity: str) -> None:
        """Note that an override has taken this light over.

        When the override ends, async_force_fire() hands the light back to
        the schedule. Outside the schedule's active hours the schedule
        normally sends nothing (an idle Catch Up must not touch a light
        someone turned on by hand), which left the light in the override's
        last colour -- e.g. stopping Test Tonight's Color at 8 AM left the
        porch lit. A light marked here instead gets what it should be doing
        right now: see _idle_phase_command().
        """
        self._overridden_since_fire.add(light_entity)

    def override_for(self, light_entity: str) -> ManualOverride | None:
        """This light's current manual override, if any -- read by
        sensor.py so Tonight's Schedule can show when Salute/Force White/
        Emergency currently owns the light, instead of the private
        _manual_override dict being reached into directly. Deliberately
        returns the raw entry, not just _is_overridden()'s bool: the
        panel needs to know *which* source, not just whether one exists.
        """
        return self._manual_override.get(light_entity)

    async def async_check_schedule_due(self, now: datetime) -> None:
        """Run a full refresh as soon as any light's scheduled state has
        changed, instead of waiting for the 5-minute refresh.

        Called once a minute (see __init__.py). Without it, a Warm White,
        Lights Off or color-start time could fire up to 5 minutes late.
        Only the cheap key check runs every minute; the real refresh (and
        the one place that fires, _auto_fire) runs only when a key is due.
        Lights not yet seen by a first refresh, or held by an override,
        are left to the existing paths.
        """
        if not self.data:
            return
        for light_entity, schedule in self.data.items():
            last_key = self._last_fire_key.get(light_entity)
            if last_key is None or self._is_overridden(light_entity):
                continue
            light = self.light_config_for(light_entity)
            if light is None:
                continue
            desired = get_desired_fire_key(now, light, schedule.segments, schedule.sunset_hour)
            if desired not in _NO_FIRE_KEYS and desired != last_key:
                await self.async_refresh()
                return

    async def async_recheck_color_cycle(self, now: datetime) -> None:
        """Re-fire a stable multi-color 'event:X' key when its active color
        has advanced since it was last sent.

        Runs on its own ~60s interval (see __init__.py), decoupled from this
        coordinator's own 5-minute refresh: v1's real cadence for color
        cycling (inherited from the Blueprint automation it relied on) was
        ~60s, and checking only every 5 minutes would skip most of a cycle
        rather than step through it. Reuses self.data (already computed by
        the 5-minute refresh) instead of recomputing holidays/segments here
        -- only the cheap "has the color changed" check runs fine-grained.

        Only acts on a light whose coarse key is already an established
        'event:X' matching what self.data currently shows -- if the schedule
        has moved on since the key was set (a real transition mid-flight),
        that mismatch is caught below and this is a safe no-op; the coarse
        gate in _auto_fire owns transitions, this only owns color-within-key.
        """
        for light_entity, schedule in self.data.items():
            if self._is_overridden(light_entity):
                continue  # Force White / Salute / Emergency Mode owns this light right now

            last_key = self._last_fire_key.get(light_entity)
            if not last_key or not last_key.startswith("event:"):
                continue  # not currently driving a stable event window

            current = schedule.current_segment
            if current is None or f"event:{current.event.name}" != last_key:
                continue  # stale relative to a transition in progress elsewhere; skip

            light_data = next(
                (l for l in self.lights if l.get(CONF_ENTITY) == light_entity), None
            )
            if light_data is None:
                continue
            light = self._light_config(light_data)

            command = build_fire_command(last_key, light, schedule.segments, now)
            if color_signature(command) is None:
                continue  # key no longer resolves -- nothing to cycle

            # Reusing verify-and-retry's retry-transition helper here on purpose, not
            # a retry: build_fire_command() always returns the full
            # configured fade_in, correct for a segment's first fire but
            # wrong for every subsequent color-within-event swap, which
            # should be a quick correction instead of re-entering a long
            # synchronized transition every ~60s (some bulbs are flaky at the
            # tail of a long transition). Same short transition, same reason it's short,
            # just a different caller.
            command = build_retry_command(command)

            signature = color_signature(command)
            if self._last_fired_rgb_color.get(light_entity) == signature:
                continue  # same color as last time -- nothing changed, don't refire

            # Seed before the await, same reasoning as _auto_fire above.
            self._last_fired_rgb_color[light_entity] = signature
            await self._call_fire_command(light_entity, light, last_key, command)

        # Sensors only re-read their attributes when listeners are told to;
        # the 5-minute refresh is far too slow for a once-a-minute color
        # step, so push an update whenever any light's live color moved.
        indices = {entity: self.active_color(entity, now) for entity in self.data}
        if indices != self._shown_color_index:
            self._shown_color_index = indices
            self.async_update_listeners()

    def active_color(self, light_entity: str, now: datetime) -> tuple[str, int] | None:
        """(event name, color index) live on this light right now, via the
        same fire-key + color-index math the fire path uses. None when no
        event color is actually showing: an override owns the light, or the
        key is warm white/off/pre-color. The name lets the panel ignore an
        index that belongs to a newer segment than its cached schedule."""
        schedule = self.data.get(light_entity) if self.data else None
        light = self.light_config_for(light_entity)
        if schedule is None or light is None or self._is_overridden(light_entity):
            return None
        key = get_desired_fire_key(now, light, schedule.segments, schedule.sunset_hour)
        if not key.startswith("event:"):
            return None
        name = key[len("event:") :]
        index = event_color_index(name, schedule.segments, now, light.color_offset)
        return (name, index) if index is not None else None

    def active_color_indexes(self, light_entity: str, now: datetime) -> list[int]:
        """Every color index showing on this light right now: one, or one
        per set when the group is split into color sets."""
        active = self.active_color(light_entity, now)
        light = self.light_config_for(light_entity)
        if active is None or light is None:
            return []
        name, index = active
        segment = next(s for s in self.data[light_entity].segments if s.event.name == name)
        count = len(segment.event.colors) or 1
        offsets = [i for i, lights in enumerate(light.color_sets) if lights] or [0]
        return sorted({(index + offset) % count for offset in offsets})

    async def async_force_fire(self, light_entities: Iterable[str] | None = None) -> None:
        """Recompute and unconditionally re-issue the current desired
        command for the given lights (or every configured light),
        bypassing the _last_fire_key/_last_fired_rgb_color gate that
        _auto_fire normally uses to avoid redundant firing.

        This is the real Catch Up/Sync primitive -- confirmed against what
        v1's forceSyncAllBridges() actually needed to
        accomplish, not its literal implementation (which republished to a
        bridge helper entity that no longer exists in v2). The functional
        need it served -- make the physical light reflect what SHOULD be
        showing right now, even if this coordinator's own bookkeeping
        thinks nothing changed -- maps onto bypassing the fire gate, not
        onto coordinator.async_refresh(): refresh() recomputes self.data
        for the sensors but leaves the gate untouched, so a light that's
        drifted out of sync with what the coordinator last told it
        wouldn't get re-fired at all.

        Also the shared "resume the real schedule right now" primitive for
        when Salute finishes, Force White's window expires, and Emergency
        Mode is cancelled. v1 resumed by deleting _lastFireKey and calling
        update() -- that doesn't translate here: this coordinator's
        first-update guard would just re-observe and defer the actual fire
        by a full 5-minute cycle instead of firing immediately, which is
        worse than doing nothing.

        Each light is resolved and fired inside its own try/except. Without
        this,
        an exception resolving ANY one light (a bad config value, a
        scheduling-logic edge case) aborted the fire for every other
        configured light too, with nothing logged -- unlike
        _call_fire_command's own narrower HomeAssistantError handling,
        which only covers the service-call step, not the resolution steps
        before it (build_light_config/get_night_segments/
        get_desired_fire_key/build_fire_command).
        """
        now = dt_util.now()
        now_hour = now.hour + now.minute / 60
        sunset_hour = self._resolve_sunset()
        config = self._schedule_config()
        holidays = get_enabled_holidays(config, now.year)
        targets = set(light_entities) if light_entities is not None else None

        for light_data in self.lights:
            light_entity = light_data.get(CONF_ENTITY, "")
            if not light_entity or (targets is not None and light_entity not in targets):
                continue
            try:
                light = self._light_config(light_data)
                light_config = dc_replace(
                    config, custom_events=self._custom_events_for_light(light_entity)
                )
                segments = get_night_segments(
                    now, light, light_config, holidays, sunset_hour=sunset_hour
                )
                desired_key = get_desired_fire_key(now, light, segments, sunset_hour)
                # Once no override owns the light, the schedule takes over.
                was_overridden = False
                if light_entity not in self._manual_override:
                    was_overridden = light_entity in self._overridden_since_fire
                    self._overridden_since_fire.discard(light_entity)
                if desired_key in _NO_FIRE_KEYS:
                    if was_overridden:
                        # The override's own verify check must not survive
                        # it: it would see the light off, call that a
                        # failed delivery and re-send the override colour.
                        self._cancel_pending_verify(light_entity)
                        self._cancel_pending_verify_off(light_entity)
                        self._verify_state.pop(light_entity, None)
                        idle_key, idle_command = _idle_phase_command(desired_key, light, segments, now)
                        if not await self._call_fire_command(
                            light_entity, light, idle_key, idle_command
                        ):
                            self._schedule_send_retry(light_entity, light, idle_key, idle_command)
                        if idle_key == "off":
                            self._schedule_off_followup(light_entity, light, idle_command)
                    continue

                command = build_fire_command(desired_key, light, segments, now)
                if command is not None and was_overridden and desired_key != "sunset_fade":
                    # Coming back from Force White, Emergency, a Color
                    # Override or Test Tonight: change over in a few seconds
                    # instead of replaying the evening's fade-in (120 s on
                    # some setups), which read as "the lights went dark,
                    # then slowly came back in the wrong color". Same short
                    # transition verify-and-retry uses.
                    command = build_retry_command(command)

                # Reseed the gate before the await, same reasoning as _auto_fire.
                self._last_fire_key[light_entity] = desired_key
                if (signature := color_signature(command)) is not None:
                    self._last_fired_rgb_color[light_entity] = signature
                else:
                    self._last_fired_rgb_color.pop(light_entity, None)

                if command is None:
                    continue
                if desired_key == "sunset_fade":
                    await self._join_sunset_fade(light_entity, light, command, sunset_hour, now)
                    continue
                await self._call_fire_command_verified(light_entity, light, desired_key, command)
            except Exception:
                _LOGGER.exception(
                    "ChromaCal: force-fire failed resolving %s -- other lights still processed",
                    self._log_id(light_entity),
                )

    def async_fire_and_forget(
        self, coro: Coroutine[Any, Any, None], name: str
    ) -> asyncio.Task[None]:
        """Schedule a coroutine to run without the caller awaiting it,
        tied to this config entry's lifecycle -- used by button.py so a
        button press (Salute, Catch Up/Sync, Force White) returns
        immediately instead of blocking the frontend/automation caller for
        however long the underlying action takes. Returns the Task so
        callers that need to cancel it later (async_toggle_salute) can.

        entry.async_create_task(), not hass.async_create_task(): the
        latter's own docstring says it's intended for HA core internal use
        only and integrations should use the config-entry-scoped methods
        instead.
        The practical difference: HA actually waits for entry-tracked
        tasks during this config entry's own unload, not just global
        shutdown, so unloading ChromaCal mid-Salute is handled correctly.
        """
        return self._entry.async_create_task(self.hass, coro, name=name)

    async def async_catch_up(self) -> None:
        """Catch Up/Sync button: force every configured light to match
        what the schedule says right now, regardless of whether this
        coordinator thinks anything has changed."""
        await self.async_force_fire()

    async def async_toggle_salute(self, pace: str = "standard") -> None:
        """21 Gun Salute button's actual entry point: press to start,
        press again while running to cancel. A single method so button.py
        never has to know which action applies -- it just calls this.

        Declines (logs, no-ops) if Emergency Mode is active: Emergency
        outranks Salute (see async_start_emergency(), which is the
        reverse direction -- it cancels a running Salute automatically
        rather than declining, since Emergency starting is the one place
        a higher-precedence source needs to actively preempt a lower one
        instead of just naturally overwriting its override entry).
        """
        if self.salute_active:
            await self.async_cancel_salute()
            return
        if self.emergency_active:
            _LOGGER.warning("ChromaCal: Emergency Mode is active, ignoring Salute press")
            return
        self._salute_task = self.async_fire_and_forget(
            self.async_fire_salute(pace), name="chromacal_salute"
        )

    async def async_cancel_salute(self) -> None:
        """Cancel a running Salute and resume the real schedule
        immediately. Only meaningful while salute_active is True.

        The actual cleanup (clearing owned overrides, resetting
        salute_active, notifying listeners, force-firing the resume)
        lives entirely in async_fire_salute()'s own finally block --
        Python runs finally on a cancelled task exactly the same as on
        normal completion, so there's nothing extra to do here beyond
        triggering the cancellation and waiting for that unwind to land.
        """
        if self._salute_task is None:
            return
        self._salute_task.cancel()
        with contextlib.suppress(asyncio.CancelledError):
            await self._salute_task
        self._salute_task = None

    async def async_fire_salute(self, pace: str = "standard") -> None:
        """21 Gun Salute: 3 volleys + Taps + fade-out, broadcast across
        every configured light (there's no per-light opt-out yet), then
        resumes the real schedule immediately via
        async_force_fire().

        Not called directly by button.py -- see async_toggle_salute(),
        which owns the start-vs-cancel decision and re-entry guarding.
        """
        self.salute_active = True
        # Without this, ChromaCalSaluteButton's `running` attribute (reads
        # coordinator.salute_active) never actually gets re-published to
        # HA's state machine (same reason as the Emergency switch above).
        self.async_update_listeners()

        lights_by_entity = {
            light_data[CONF_ENTITY]: build_light_config(light_data)
            for light_data in self.lights
            if light_data.get(CONF_ENTITY)
        }
        for light_entity in lights_by_entity:
            self._mark_overridden(light_entity)
            self._manual_override[light_entity] = ManualOverride(source=_OVERRIDE_SOURCE_SALUTE)

        _LOGGER.info(
            "ChromaCal: 21 Gun Salute commencing -- 3 volleys, %d light(s)", len(lights_by_entity)
        )
        try:
            for step in get_salute_steps(pace):
                if step.rgb is None:
                    command = FireCommand("light", "turn_off", {"transition": step.transition})
                else:
                    r, g, b = step.rgb
                    command = FireCommand(
                        "light",
                        "turn_on",
                        {
                            "rgb_color": [r, g, b],
                            "brightness_pct": step.brightness_pct,
                            "transition": step.transition,
                        },
                    )
                await asyncio.gather(
                    *(
                        self._call_fire_command(light_entity, light, step.label, command)
                        for light_entity, light in lights_by_entity.items()
                    )
                )
                await asyncio.sleep(step.hold_ms / 1000)
            _LOGGER.info("ChromaCal: 21 Gun Salute complete -- resuming schedule")
        finally:
            # Runs identically whether the loop above finished normally or
            # was interrupted by cancellation (async_cancel_salute) --
            # Python guarantees finally executes on both exit paths.
            for light_entity in lights_by_entity:
                self._clear_override_if_owned(light_entity, _OVERRIDE_SOURCE_SALUTE)
            self.salute_active = False
            self.async_update_listeners()  # same reasoning as above, the reverse transition
            await self.async_force_fire(lights_by_entity.keys())

    async def async_start_emergency(self, pattern: str = "red-blue") -> None:
        """Emergency Mode: broadcast an alternating color pattern across
        every configured light until async_stop_emergency() is called.
        Backing entity is a switch, not a button -- this is genuinely
        start/stop with a real running state, not a fire-once trigger.

        Emergency outranks Salute: starting Emergency while a Salute is
        running cancels it first, rather than letting both loops fight
        over the same light on independent cadences (confirmed as a real,
        observable conflict before this fix). This is the one place precedence
        needs an active preempt. Force White, a Color Override or a test
        started during Emergency takes that light over: the alert loop
        leaves it alone, and ends once no light is left to it.
        """
        if self.emergency_active:
            return
        if self.salute_active:
            await self.async_cancel_salute()
            if self.emergency_active:  # started by another press meanwhile
                return
        self.emergency_active = True

        lights_by_entity = {
            light_data[CONF_ENTITY]: build_light_config(light_data)
            for light_data in self.lights
            if light_data.get(CONF_ENTITY)
        }
        for light_entity in lights_by_entity:
            # Indefinite, until async_stop_emergency. Unconditional
            # overwrite -- if Force White owned this light's override,
            # Emergency simply takes over; Force White's own resume timer
            # will no-op later since it checks ownership before clearing.
            self._mark_overridden(light_entity)
            self._manual_override[light_entity] = ManualOverride(source=_OVERRIDE_SOURCE_EMERGENCY)

        # Breadcrumb only -- not resumed from on restart, see
        # async_check_emergency_breadcrumb() and this flag's own docstring
        # in const.py.
        self.hass.config_entries.async_update_entry(
            self._entry,
            options={**self._entry.options, CONF_EMERGENCY_WAS_ACTIVE: True},
        )
        _LOGGER.error(
            "ChromaCal: EMERGENCY MODE ACTIVATED -- %d light(s), pattern=%s",
            len(lights_by_entity),
            pattern,
        )

        sequence = get_emergency_sequence(pattern)
        cycle_index = {"value": 0}

        async def _fire(_now: datetime) -> None:
            # A light someone took over (Force White, Color Override, Test
            # Tonight's Color) is theirs: painting the next alert color over
            # it broke Force White's promise to hold. One that was given
            # back joins in again.
            if not self.emergency_active:
                return
            mine = {}
            for light_entity, light in lights_by_entity.items():
                current = self._manual_override.get(light_entity)
                if current is None:
                    self._mark_overridden(light_entity)
                    self._manual_override[light_entity] = ManualOverride(
                        source=_OVERRIDE_SOURCE_EMERGENCY
                    )
                elif current.source != _OVERRIDE_SOURCE_EMERGENCY:
                    continue
                mine[light_entity] = light
            color = sequence[cycle_index["value"] % len(sequence)]
            cycle_index["value"] += 1
            if color is None:
                command = FireCommand("light", "turn_off", {"transition": EMERGENCY_TRANSITION})
            else:
                r, g, b = color
                command = FireCommand(
                    "light",
                    "turn_on",
                    {"rgb_color": [r, g, b], "brightness_pct": 100, "transition": EMERGENCY_TRANSITION},
                )
            await asyncio.gather(
                *(
                    self._call_fire_command(light_entity, light, "emergency", command)
                    for light_entity, light in mine.items()
                )
            )

        # The timer comes before the first command, which can take a while on
        # a slow light. Started after it, a stop in between had nothing to
        # cancel, and the lights kept flashing with the switch off.
        self._emergency_unsub = async_track_time_interval(
            self.hass, _fire, EMERGENCY_FIRE_INTERVAL, name="chromacal_emergency"
        )
        # Also tied to entry unload (e.g. the integration is removed/reloaded
        # while HA keeps running) -- calling an already-cancelled unsub from
        # async_stop_emergency later is a safe no-op, same pattern already
        # used for switch.py's dynamic tonight-skip listener.
        self._entry.async_on_unload(self._emergency_unsub)
        # Tells the switch it's on right away, so it can be switched off
        # during the first command. Not a full async_refresh(): entities
        # only need to re-read their state.
        self.async_update_listeners()
        await _fire(dt_util.utcnow())  # the first color right away, matching v1

    def _end_emergency(self) -> None:
        """Stop the alert loop and clear its restart breadcrumb. What the
        lights do next is up to the caller."""
        self.emergency_active = False
        if self._emergency_unsub is not None:
            self._emergency_unsub()
            self._emergency_unsub = None
        self.hass.config_entries.async_update_entry(
            self._entry,
            options={**self._entry.options, CONF_EMERGENCY_WAS_ACTIVE: False},
        )

    def _end_emergency_if_taken_over(self) -> None:
        """Called when one light is taken over: once every light has been,
        Emergency Mode has nothing left to show, so it's over."""
        if not self.emergency_active:
            return
        for light_data in self.lights:
            if not (light_entity := light_data.get(CONF_ENTITY)):
                continue
            override = self._manual_override.get(light_entity)
            if override is None or override.source == _OVERRIDE_SOURCE_EMERGENCY:
                return
        self._end_emergency()
        _LOGGER.warning("ChromaCal: Emergency Mode ended -- every light was taken over")

    async def async_stop_emergency(self, then_white_kelvin: int | None = None) -> None:
        """Cancel Emergency Mode and resume the real schedule immediately.

        then_white_kelvin: go straight to Force White at this Kelvin,
        held until turned off, instead of resuming the schedule. One
        command per light: a resume followed by a separate Force White
        went out back to back and a busy Zigbee queue refused the second.
        """
        if not self.emergency_active:
            return
        self._end_emergency()
        _LOGGER.warning(
            "ChromaCal: Emergency Mode cancelled -- %s",
            "going to Force White" if then_white_kelvin is not None else "resuming schedule",
        )

        light_entities = [ld[CONF_ENTITY] for ld in self.lights if ld.get(CONF_ENTITY)]
        for light_entity in light_entities:
            self._clear_override_if_owned(light_entity, _OVERRIDE_SOURCE_EMERGENCY)
        # Real bug fix: this used to fire right after emergency_active was
        # set False, BEFORE the per-light overrides above were actually
        # cleared -- the toggle switch (which only reads emergency_active)
        # updated immediately, but Tonight's Schedule's override banner
        # (which reads override_for(), sourced from _manual_override) kept
        # showing "Emergency active" until some unrelated later refresh
        # happened to flush it. async_force_fire() below only re-fires the
        # physical lights -- it never calls this itself.
        self.async_update_listeners()
        if then_white_kelvin is not None:
            for light_entity in light_entities:
                await self.async_fire_force_white(
                    light_entity, then_white_kelvin, duration_minutes=0
                )
            return
        await self.async_force_fire(light_entities)

    async def async_fire_force_white(
        self,
        light_entity: str,
        kelvin: int | None = None,
        duration_minutes: int = FORCE_WHITE_OVERRIDE_MINUTES,
    ) -> None:
        """Force White: immediately set one light to a warm-white Kelvin at
        full brightness, then suppress auto-fire for that light for
        FORCE_WHITE_OVERRIDE_MINUTES before automatically resuming the real
        schedule -- matches v1's OVERRIDE_MINS exactly, a real-world-tuned
        value, not an arbitrary one to relitigate here.

        kelvin: an explicit value from Quick Controls' dropdown. None (the per-light button's own
        call, unchanged) uses the light's own configured
        warmwhite_kelvin instead.

        duration_minutes: how long to hold white before resuming the
        schedule. 0 = until Stop (or another override) clears it -- added
        after a real night where someone needed the lights white to find
        the driveway and 30 minutes wasn't the user's call to make.
        """
        light = self.light_config_for(light_entity)
        if light is None:
            return

        resolved_kelvin = (
            kelvin if kelvin is not None else (light.warmwhite_kelvin or WARMWHITE_DEFAULT_KELVIN)
        )
        command = build_force_white_command(resolved_kelvin)
        self._stop_test_tonight_loop(light_entity)
        override = ManualOverride(
            source=_OVERRIDE_SOURCE_FORCE_WHITE,
            expires_at=(
                dt_util.now() + timedelta(minutes=duration_minutes) if duration_minutes > 0 else None
            ),
        )
        self._mark_overridden(light_entity)
        self._manual_override[light_entity] = override
        self._end_emergency_if_taken_over()
        # Without this, override_for() has a real value the instant this
        # returns, but the schedule sensor (Tonight's Schedule)
        # never re-publishes it until the next natural refresh -- up to a
        # full 5 minutes stale. Salute/Emergency already do this at their
        # own start/stop transitions; Force White never got the same
        # treatment because nothing read its override state until now.
        self.async_update_listeners()
        await self._call_fire_command_verified(light_entity, light, "force_white", command)
        # Only this exact press: a second press starts its own.
        self._schedule_group_followup(
            light_entity,
            light,
            command,
            lambda: self._manual_override.get(light_entity) is override,
        )

        if duration_minutes <= 0:
            return  # indefinite -- only Stop/another override ever clears this

        async def _resume(_now: datetime) -> None:
            # Instance-aware: only clears this exact override. If Salute or
            # Emergency took over since -- or Force White was pressed again,
            # e.g. switched to "until I turn it off" -- this stale timer
            # must not end the newer hold. See _clear_override_if_current().
            if self._clear_override_if_current(light_entity, override):
                self.async_update_listeners()  # same reasoning as the start transition above
                await self.async_force_fire([light_entity])

        async_call_later(self.hass, timedelta(minutes=duration_minutes), _resume)

    def _cancel_all_fade_rests(self) -> None:
        for light_entity in list(self._fade_rest_unsub):
            self._fade_rest_unsub.pop(light_entity)()

    async def _join_sunset_fade(
        self,
        light_entity: str,
        light: LightConfig,
        command: FireCommand,
        sunset_hour: float | None,
        now: datetime,
    ) -> None:
        """Pick up the sunset fade where it should be by now (after Force
        White, or Catch Up)."""
        step, rest = join_sunset_fade(command, light, sunset_hour, now)
        if rest is None:
            await self._call_fire_command_verified(light_entity, light, "sunset_fade", step)
            return
        if (unsub := self._fade_rest_unsub.pop(light_entity, None)) is not None:
            unsub()
        # An older command's check must not undo this one.
        self._cancel_pending_verify(light_entity)
        self._cancel_pending_verify_off(light_entity)
        self._verify_state.pop(light_entity, None)
        generation = self._fire_generation.get(light_entity, 0) + 1

        async def _rest(_now: datetime) -> None:
            self._fade_rest_unsub.pop(light_entity, None)
            if self._fire_generation.get(light_entity, 0) == generation:
                await self._call_fire_command_verified(light_entity, light, "sunset_fade", rest)

        # If the step can't be sent, the rest still goes out (and has its own
        # resends).
        self._fade_rest_unsub[light_entity] = async_call_later(
            self.hass, timedelta(seconds=JOIN_FADE_SECONDS + 1), _rest
        )
        await self._call_fire_command(light_entity, light, "sunset_fade", step)

    def _cancel_all_group_followups(self) -> None:
        for light_entity in list(self._group_followup_unsub):
            self._group_followup_unsub.pop(light_entity)()

    def _schedule_off_followup(
        self, light_entity: str, light: LightConfig, command: FireCommand
    ) -> None:
        """Second pass for a group just told to turn off."""
        generation = self._fire_generation.get(light_entity, 0)
        self._schedule_group_followup(
            light_entity,
            light,
            command,
            lambda: self._fire_generation.get(light_entity, 0) == generation,
        )

    def _schedule_group_followup(
        self,
        light_entity: str,
        light: LightConfig,
        command: FireCommand,
        still_wanted: Callable[[], bool],
        attempt: int = 0,
        only: list[str] | None = None,
    ) -> None:
        """Send Force White, or off, again to each light in a group.

        A Zigbee group message is a broadcast: nothing confirms that every
        bulb heard it, and the group can say "white" (or "off") while one
        bulb still shows the old color. A command to a single bulb is
        confirmed and retried by the network. Off only goes to bulbs that
        are still on.

        Stops as soon as anything newer is sent to the light. If that
        happens while these commands are going out, they may land after it
        (Stop White, and the bulbs came back on), so the newer command is
        then sent once more.
        """
        if (unsub := self._group_followup_unsub.pop(light_entity, None)) is not None:
            unsub()
        lights = only if only is not None else group_members(self.hass, light_entity)
        if not lights:
            return
        turning_on = command.service == "turn_on"
        fade_seconds = command.service_data.get("transition", 0)
        if not turning_on:
            command = build_retry_command(command)  # they're late already: no slow fade

        async def _send(_now: datetime) -> None:
            self._group_followup_unsub.pop(light_entity, None)
            if not still_wanted():
                return
            reachable = [
                e
                for e in lights
                if (state := self.hass.states.get(e)) is not None
                and (state.state != "unavailable" if turning_on else state.state == "on")
            ]
            results = await asyncio.gather(
                *(
                    self.hass.services.async_call(
                        command.domain,
                        command.service,
                        {
                            "entity_id": e,
                            **self._ending_effects(
                                light_entity, e, "force_white", command
                            ).service_data,
                        },
                        blocking=True,
                    )
                    for e in reachable
                ),
                return_exceptions=True,
            )
            if not still_wanted():
                if reachable and light_entity in self._last_command:
                    key, newer = self._last_command[light_entity]
                    await self._call_fire_command(
                        light_entity, light, key, build_retry_command(newer), from_send_retry=True
                    )
                return
            failed = [e for e, r in zip(reachable, results, strict=True) if isinstance(r, Exception)]
            if not failed:
                persistent_notification.async_dismiss(
                    self.hass, _group_followup_notification_id(light_entity)
                )
                return
            _LOGGER.warning(
                "ChromaCal: %d of %d lights in %s didn't confirm %s",
                len(failed),
                len(reachable),
                self._log_id(light_entity),
                command.service,
            )
            if attempt + 1 < len(GROUP_FOLLOWUP_DELAYS_SECONDS):
                self._schedule_group_followup(
                    light_entity, light, command, still_wanted, attempt + 1, failed
                )
                return
            names = ", ".join(light_name(self.hass, e) for e in failed)
            persistent_notification.async_create(
                self.hass,
                (
                    f"These lights in **{light.name or light_entity}** may not have "
                    f"turned {'white' if turning_on else 'off'}: **{names}**. Check that they "
                    "have power and a good signal, then press "
                    f"{'Force White' if turning_on else 'Turn Off Now'} again."
                ),
                title="💡 ChromaCal: Light Didn't Respond",
                notification_id=_group_followup_notification_id(light_entity),
            )

        delay = GROUP_FOLLOWUP_DELAYS_SECONDS[attempt]
        if not turning_on and attempt == 0:
            delay += fade_seconds
        self._group_followup_unsub[light_entity] = async_call_later(
            self.hass, timedelta(seconds=delay), _send
        )

    async def async_fire_color_override(
        self, light_entity: str, color: str, duration_minutes: int
    ) -> None:
        """Quick Controls' Color Override: fire an arbitrary hex color now,
        then auto-resume the real schedule after duration_minutes (0 =
        indefinite, until something else clears it) -- matches v1's
        applyOverride() exactly, but as a real ManualOverride instead of a
        client-side-only setTimeout, so it's safe against this
        coordinator's own auto-fire/color-cycle-recheck the same way Force
        White already is (a plain setTimeout in the browser has no way to
        tell either of those to stand down).

        Deliberately separate from async_set_color_override() -- that one
        persists an override against a holiday/awareness EVENT by name,
        with no duration, and is a completely different v1 feature (the
        Upcoming Events list's 🎨 button, not Quick Controls').
        """
        r, g, b = hex_to_rgb(color)
        await self._fire_timed_override(
            light_entity,
            FireCommand(
                "light", "turn_on", {"rgb_color": [r, g, b], "brightness_pct": 100, "transition": 2}
            ),
            duration_minutes,
        )

    async def async_play_effect(
        self, light_entity: str, effect: str, duration_minutes: int
    ) -> None:
        """Color Override, with one of the light's own effects."""
        if self.light_config_for(light_entity) is None:
            raise ServiceValidationError("That light isn't set up in ChromaCal.")
        if effect not in effect_list(self.hass, light_entity):
            raise ServiceValidationError("That light doesn't have that effect right now.")
        self._effect_lights.add(light_entity)
        await self._fire_timed_override(light_entity, effect_command(effect), duration_minutes)

    async def _fire_timed_override(
        self, light_entity: str, command: FireCommand, duration_minutes: int
    ) -> None:
        light = self.light_config_for(light_entity)
        if light is None:
            return

        expires_at = (
            dt_util.now() + timedelta(minutes=duration_minutes) if duration_minutes > 0 else None
        )
        override = ManualOverride(source=_OVERRIDE_SOURCE_COLOR_OVERRIDE, expires_at=expires_at)
        self._stop_test_tonight_loop(light_entity)
        self._mark_overridden(light_entity)
        self._manual_override[light_entity] = override
        self._end_emergency_if_taken_over()
        self.async_update_listeners()  # same reasoning as Force White's own start transition
        await self._call_fire_command_verified(light_entity, light, "color_override", command)

        if duration_minutes <= 0:
            return  # indefinite -- only Stop/another override ever clears this

        async def _resume(_now: datetime) -> None:
            # Same stale-timer guard as Force White's own resume.
            if self._clear_override_if_current(light_entity, override):
                self.async_update_listeners()
                await self.async_force_fire([light_entity])

        async_call_later(self.hass, timedelta(minutes=duration_minutes), _resume)

    async def async_turn_off_now(self, light_entity: str) -> None:
        """Quick Controls' Turn Off Now: a one-shot off command, matching
        v1's forceLightsOff() exactly -- that function never called
        setManualOverride either, so this doesn't register one: it's a
        one-shot action, not a suppression like Force White/Color
        Override/Test Tonight's Color. The real schedule can turn the
        light back on at its very next refresh if that's genuinely what
        tonight's schedule says, same as v1's own behavior.
        """
        light = self.light_config_for(light_entity)
        if light is None:
            return
        # Turn Off Now outranks this light's own Quick Controls: it ends a
        # running Test Tonight's Color, Force White or Color Override
        # first, so the card no longer shows them as active (and a running
        # test can't relight the bulb on its next step). The schedule is
        # deliberately not re-fired here -- that would turn it straight
        # back on. Salute and Emergency Mode are house-wide and keep their
        # own stop controls.
        self._stop_test_tonight_loop(light_entity)
        override = self._manual_override.get(light_entity)
        if override is not None and override.source in (
            _OVERRIDE_SOURCE_TEST_TONIGHT,
            _OVERRIDE_SOURCE_FORCE_WHITE,
            _OVERRIDE_SOURCE_COLOR_OVERRIDE,
        ):
            self._clear_override_if_current(light_entity, override)
            self._overridden_since_fire.discard(light_entity)
            self._cancel_pending_verify(light_entity)
            self._verify_state.pop(light_entity, None)
            self.async_update_listeners()
        command = FireCommand("light", "turn_off", {"transition": 5})
        if not await self._call_fire_command(light_entity, light, "turn_off_now", command):
            self._schedule_send_retry(light_entity, light, "turn_off_now", command)
        self._schedule_off_followup(light_entity, light, command)

    async def async_toggle_test_tonight(self, light_entity: str) -> None:
        """Quick Controls' Test Tonight's Color: press to start a
        continuous loop cycling through every color of every one of
        tonight's segments for this one light, TEST_TONIGHT_STEP_SECONDS
        each, until pressed again -- matches v1's testTonight(), but
        server-side via the same async_track_time_interval idiom Emergency
        Mode's own _fire already uses (not a raw asyncio.sleep loop --
        that would be untestable without a real wall-clock wait, and
        wouldn't respect HA's own time-advancement machinery the way a
        tracked interval does). A pure frontend setInterval was also
        considered and rejected: it
        would race this coordinator's own auto-fire/color-cycle-recheck
        the same way any unregistered override always does. No-op (not
        toggled) if there's nothing to cycle through -- e.g. a light with
        no segments tonight.
        """
        if light_entity in self._test_tonight_unsub:
            await self.async_cancel_test_tonight(light_entity)
            return

        light = self.light_config_for(light_entity)
        schedule = self.data.get(light_entity)
        segments = schedule.segments if schedule is not None else []
        if light is None:
            return
        # (its colors, which one), or (its light effect, 0).
        steps: list[tuple[tuple[str, ...] | str, int]] = [
            (light.effects.get(segment.event.name) or tuple(segment.event.colors), index)
            for segment in segments
            for index in range(
                1 if segment.event.name in light.effects else len(segment.event.colors)
            )
        ]
        if not steps:
            return

        self._mark_overridden(light_entity)
        self._manual_override[light_entity] = ManualOverride(source=_OVERRIDE_SOURCE_TEST_TONIGHT)
        self._end_emergency_if_taken_over()
        self.async_update_listeners()
        cycle_index = {"value": 0}

        async def _fire(_now: datetime) -> None:
            # Something else took the light over (Force White, Color
            # Override, Salute, Emergency): the loop stops itself instead of
            # painting its next test color over the new one.
            current = self._manual_override.get(light_entity)
            if current is None or current.source != _OVERRIDE_SOURCE_TEST_TONIGHT:
                self._stop_test_tonight_loop(light_entity)
                return
            colors, index = steps[cycle_index["value"] % len(steps)]
            cycle_index["value"] += 1
            if isinstance(colors, str):
                await self._call_fire_command(
                    light_entity, light, "test_tonight", effect_command(colors)
                )
                return
            r, g, b = hex_to_rgb(colors[index])
            # transition: 0 -- v1's own "instant cut (crisp, visible)" for
            # this loop specifically, deliberately not fade_in.
            command = FireCommand(
                "light", "turn_on", {"rgb_color": [r, g, b], "brightness_pct": 100, "transition": 0}
            )
            command = split_by_set(command, colors, index, light)
            await self._call_fire_command(light_entity, light, "test_tonight", command)

        self._test_tonight_unsub[light_entity] = async_track_time_interval(
            self.hass,
            _fire,
            timedelta(seconds=TEST_TONIGHT_STEP_SECONDS),
            name=f"chromacal_test_tonight_{light_entity}",
        )
        # After the timer, so a stop during this command can cancel it.
        await _fire(dt_util.utcnow())  # the first color right away, matching v1

    def _stop_test_tonight_loop(self, light_entity: str) -> None:
        """Stop this light's Test Tonight's Color loop without handing the
        light back to the schedule -- for when another override is taking
        it over and will send its own command."""
        unsub = self._test_tonight_unsub.pop(light_entity, None)
        if unsub is not None:
            unsub()

    async def async_cancel_test_tonight(self, light_entity: str) -> None:
        """Only meaningful while that light's loop is actually running."""
        unsub = self._test_tonight_unsub.pop(light_entity, None)
        if unsub is None:
            return
        unsub()
        self._clear_override_if_owned(light_entity, _OVERRIDE_SOURCE_TEST_TONIGHT)
        self.async_update_listeners()  # same reasoning as Emergency Mode's own stop transition
        await self.async_force_fire([light_entity])

    async def async_resume_light(self, light_entity: str) -> None:
        """Ends this one light's Force White, Color Override or Test
        Tonight's Color and resumes its schedule, so the Quick Controls
        button that started an override can also stop it. Salute and
        Emergency Mode are house-wide and keep their own stop controls;
        a light they own is left alone. A no-op when nothing is running.
        """
        if light_entity in self._test_tonight_unsub:
            await self.async_cancel_test_tonight(light_entity)
            return
        override = self._manual_override.get(light_entity)
        if override is None or override.source not in (
            _OVERRIDE_SOURCE_FORCE_WHITE,
            _OVERRIDE_SOURCE_COLOR_OVERRIDE,
        ):
            return
        if self._clear_override_if_current(light_entity, override):
            self.async_update_listeners()
            await self.async_force_fire([light_entity])

    async def async_stop_all_overrides(self) -> None:
        """button.chromacal_stop: cancel whatever override is currently
        active -- a running Salute, Emergency Mode, any light's Force
        White/Color Override window, or a running Test Tonight's Color
        loop -- across every configured light, then resolve and push the
        real current schedule. A third, simpler entry point into the same
        cancel-and-resume action as Salute's own press-again
        (async_toggle_salute) and the Emergency switch's turn_off -- both
        of those stay as they are; this is for someone who just wants
        "make it normal again" without knowing what's currently wrong.

        Test Tonight's Color gets its own loop first, not just a
        _manual_override.clear() below -- that dict entry is only half of
        what's running: the asyncio.Task itself would keep firing a new
        color every 30s forever otherwise, since nothing else ever cancels
        it. async_cancel_test_tonight() stops the task AND clears its
        override via the loop's own finally block.

        Must be a safe no-op if nothing is overridden: each branch below
        is itself a no-op when its condition is false, and the final
        force-fire only runs if there was actually a Force White/Color
        Override entry left to resolve -- so with nothing active, this
        issues zero service calls.
        """
        if self.salute_active:
            await self.async_cancel_salute()
        if self.emergency_active:
            await self.async_stop_emergency()
        for light_entity in list(self._test_tonight_unsub):
            await self.async_cancel_test_tonight(light_entity)
        if self._manual_override:
            # Whatever's left at this point can only be Force White or
            # Color Override entries (Salute/Emergency/Test Tonight's own
            # cleanup above already cleared theirs) -- an unconditional
            # clear, not ownership-checked, since "stop everything" is
            # exactly what this button means; no other source's cleanup
            # should be racing with it.
            light_entities = list(self._manual_override)
            self._manual_override.clear()
            self.async_update_listeners()  # same reasoning as every other override-clear path above
            await self.async_force_fire(light_entities)

    async def async_check_emergency_breadcrumb(self) -> None:
        """Called once from __init__.py right after coordinator setup. If
        CONF_EMERGENCY_WAS_ACTIVE is still True, HA went down while
        Emergency Mode was actively broadcasting -- log a warning and
        raise a persistent_notification so a human actually sees it (a log
        line alone isn't enough given what Emergency Mode is for), then clear the flag so it doesn't
        refire on a later, unrelated restart. Emergency Mode's own runtime
        state is never resumed from this -- it's already fresh/False from
        __init__, by design.
        """
        if not self._entry.options.get(CONF_EMERGENCY_WAS_ACTIVE, False):
            return

        _LOGGER.warning(
            "ChromaCal: Emergency Mode was active before restart and is no longer running"
        )
        persistent_notification.async_create(
            self.hass,
            (
                "Emergency Mode was active before Home Assistant restarted and "
                "is **no longer running**. If you still need it, turn "
                "`switch.chromacal_emergency_mode` back on."
            ),
            title="ChromaCal: Emergency Mode stopped",
            notification_id=f"{DOMAIN}_emergency_was_active",
        )
        self.hass.config_entries.async_update_entry(
            self._entry,
            options={**self._entry.options, CONF_EMERGENCY_WAS_ACTIVE: False},
        )
