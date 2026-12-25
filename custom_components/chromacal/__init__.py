"""The ChromaCal integration.

Runtime state lives on ConfigEntry.runtime_data (the current documented
pattern as of the 2026 HA releases — see
https://developers.home-assistant.io/docs/core/integration-quality-scale/rules/runtime-data/),
rather than the older hass.data[DOMAIN] convention.
runtime_data *is* the ChromaCalCoordinator itself (holding region/
categories/lights plus the once-per-day sunset cache) — the modern
convention for integrations built around a DataUpdateCoordinator, and it's
cleaned up automatically with the entry — no manual hass.data teardown
needed in async_unload_entry.
"""

from __future__ import annotations

import logging
from datetime import timedelta
from typing import Any

import voluptuous as vol

import homeassistant.util.dt as dt_util
from homeassistant.config_entries import ConfigEntry, ConfigSubentry
from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_time_change, async_track_time_interval

from .const import (
    ATTR_ALSO_AT,
    ATTR_ALL_LIGHTS,
    ATTR_COLOR,
    ATTR_COLORS,
    ATTR_DIRECTION,
    ATTR_DURATION_MINUTES,
    ATTR_END_DAY,
    ATTR_END_MONTH,
    ATTR_END_TIME,
    ATTR_EVENT_ID,
    ATTR_EVENT_NAME,
    ATTR_EVENT_TYPE,
    ATTR_KELVIN,
    ATTR_LIGHT_ENTITY,
    ATTR_LIGHTS,
    ATTR_MARKER_ID,
    ATTR_PART,
    ATTR_POINTS,
    ATTR_SIZE,
    MARKER_SIZE_MAX,
    MARKER_SIZE_MIN,
    ATTR_MODE,
    ATTR_NAME,
    ATTR_OVERRIDE_FILL,
    ATTR_COPY_MARKERS_FROM,
    ATTR_PATH,
    ATTR_PRIORITY,
    ATTR_REPEAT,
    ATTR_START_DAY,
    ATTR_START_MONTH,
    ATTR_START_TIME,
    ATTR_YEAR,
    ATTR_X,
    ATTR_Y,
    ATTR_Z,
    CONF_CATEGORIES,
    CONF_COLOR_OVERRIDES,
    CONF_ENTITY,
    CONF_LIGHTS,
    CONF_NAME,
    CONF_REGION,
    CONF_SKIPPED_EVENTS,
    DOMAIN,
    LIGHT_SUBENTRY_TYPE,
    MOVE_LIGHT_DIRECTIONS,
    MAX_COLOR_OVERRIDE_COLORS,
    SERVICE_ADD_HOUSE_MARKER,
    SERVICE_ASSIGN_HOUSE_MARKER,
    SERVICE_CREATE_CUSTOM_EVENT,
    SERVICE_DELETE_CUSTOM_EVENT,
    SERVICE_FIRE_COLOR_OVERRIDE,
    SERVICE_FORCE_WHITE,
    SERVICE_MOVE_LIGHT,
    SERVICE_REMOVE_HOUSE_MARKER,
    SERVICE_UPDATE_HOUSE_MARKER,
    SERVICE_SET_HOUSE_MARKER_SIZES,
    SERVICE_PLAY_EFFECT,
    SERVICE_RESET_COLOR_OVERRIDE,
    SERVICE_SET_EVENT_EFFECT,
    ATTR_EFFECT,
    SERVICE_RESUME_LIGHT,
    SERVICE_SET_COLOR_OVERRIDE,
    SERVICE_SET_HOUSE_VIEW,
    SERVICE_SET_TONIGHT_PICK,
    SERVICE_STOP_EMERGENCY,
    STOP_EMERGENCY_THEN_SCHEDULE,
    STOP_EMERGENCY_THEN_WHITE,
    STOP_EMERGENCY_WHITE_KELVIN,
    ATTR_THEN,
    SERVICE_UPDATE_CUSTOM_EVENT,
)
from .coordinator import FORCE_WHITE_OVERRIDE_MINUTES, ChromaCalCoordinator
from .scheduling.models import (
    CUSTOM_EVENT_FILLS,
    CUSTOM_EVENT_MODES,
    CUSTOM_EVENT_REPEATS,
    CUSTOM_EVENT_TYPES,
)
from .frontend import async_register_frontend, async_unregister_frontend
from .house_files import async_register_house_file_views
from .permissions import async_require_admin
from .validation import MAX_HOUSE_MARKERS, MAX_LINE_POINTS

_LOGGER = logging.getLogger(__name__)

PLATFORMS: list[str] = ["sensor", "switch", "button"]

# v1's real cadence for multi-color cycling, inherited from the Blueprint
# automation it relied on (see coordinator.py's async_recheck_color_cycle).
# Deliberately separate from the coordinator's own 5-minute UPDATE_INTERVAL.
COLOR_CYCLE_INTERVAL = timedelta(seconds=60)

type ChromaCalConfigEntry = ConfigEntry[ChromaCalCoordinator]

# Tonight's Pick / Color Override are services, not entities -- neither
# maps to a stable, addressable thing (a collision's candidates change
# nightly and are often empty; an override is a variable-length color
# list, not a fixed option set).
_HEX_COLOR = vol.Match(r"^#[0-9A-Fa-f]{6}$")

# Upper bounds on free-text service fields. Event names (built-in ones run
# to ~45 characters; custom ones are 1-40) and ids end up in stored
# options or in memory, so nothing a caller sends should be unbounded.
_NAME = vol.All(cv.string, vol.Length(min=1, max=100))
_ID = vol.All(cv.string, vol.Length(min=1, max=64))

SET_TONIGHT_PICK_SCHEMA = vol.Schema({vol.Required(ATTR_EVENT_NAME): _NAME})

SET_COLOR_OVERRIDE_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_EVENT_NAME): _NAME,
        vol.Required(ATTR_COLORS): vol.All(
            cv.ensure_list,
            [_HEX_COLOR],
            vol.Length(min=1, max=MAX_COLOR_OVERRIDE_COLORS),
        ),
    }
)

RESET_COLOR_OVERRIDE_SCHEMA = vol.Schema({vol.Required(ATTR_EVENT_NAME): _NAME})

# Quick Controls -- light_entity, not a native service `target`,
# matching this integration's existing convention (see
# ASSIGN_HOUSE_MARKER_SCHEMA above). Kelvin/duration ranges are generous,
# defensive bounds, not restricted to the frontend dropdown's own exact
# option lists -- see const.py's FORCE_WHITE_KELVIN_OPTIONS/
# COLOR_OVERRIDE_DURATION_OPTIONS docstrings for why.
FORCE_WHITE_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_LIGHT_ENTITY): cv.entity_domain("light"),
        vol.Optional(ATTR_KELVIN): vol.All(vol.Coerce(int), vol.Range(min=1000, max=10000)),
        # 0 = hold until Stop. Omitted = the original 30-minute hold.
        vol.Optional(ATTR_DURATION_MINUTES): vol.All(vol.Coerce(int), vol.Range(min=0, max=1440)),
    }
)

FIRE_COLOR_OVERRIDE_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_LIGHT_ENTITY): cv.entity_domain("light"),
        vol.Required(ATTR_COLOR): _HEX_COLOR,
        vol.Required(ATTR_DURATION_MINUTES): vol.All(vol.Coerce(int), vol.Range(min=0, max=1440)),
    }
)

# No effect: back to the event's colors.
SET_EVENT_EFFECT_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_EVENT_NAME): _NAME,
        vol.Required(ATTR_LIGHT_ENTITY): cv.entity_domain("light"),
        vol.Optional(ATTR_EFFECT): _NAME,
    }
)

PLAY_EFFECT_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_LIGHT_ENTITY): cv.entity_domain("light"),
        vol.Required(ATTR_EFFECT): _NAME,
        vol.Required(ATTR_DURATION_MINUTES): vol.All(vol.Coerce(int), vol.Range(min=0, max=1440)),
    }
)

RESUME_LIGHT_SCHEMA = vol.Schema({vol.Required(ATTR_LIGHT_ENTITY): cv.entity_domain("light")})

STOP_EMERGENCY_SCHEMA = vol.Schema(
    {
        vol.Optional(ATTR_THEN, default=STOP_EMERGENCY_THEN_SCHEDULE): vol.In(
            [STOP_EMERGENCY_THEN_SCHEDULE, STOP_EMERGENCY_THEN_WHITE]
        ),
        vol.Optional(ATTR_KELVIN, default=STOP_EMERGENCY_WHITE_KELVIN): vol.All(
            vol.Coerce(int), vol.Range(min=1000, max=10000)
        ),
    }
)

_HOUSE_VIEW_MODE = vol.In(["2d", "3d"])
# Finite, bounded marker coordinates (Range also rejects NaN).
_COORD = vol.All(vol.Coerce(float), vol.Range(min=-1e6, max=1e6))

SET_HOUSE_VIEW_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_MODE): _HOUSE_VIEW_MODE,
        vol.Required(ATTR_PATH): vol.All(cv.string, vol.Length(max=255)),
        # Only compared with saved markers' own file, never opened.
        vol.Optional(ATTR_COPY_MARKERS_FROM): vol.All(cv.string, vol.Length(max=255)),
    }
)

_MARKER_SIZE = vol.All(vol.Coerce(float), vol.Range(min=MARKER_SIZE_MIN, max=MARKER_SIZE_MAX))
# A model part as child indexes from the model's root, e.g. "0/12/3".
_MARKER_PART = vol.Any(None, vol.All(cv.string, vol.Length(max=200), vol.Match(r"^\d{1,5}(/\d{1,5})*$")))

_SHARE = vol.All(vol.Coerce(float), vol.Range(min=0, max=1))
_LINE_POINTS = vol.All(
    list,
    vol.Length(min=2, max=MAX_LINE_POINTS),
    [vol.All(list, vol.Length(min=2, max=2), [_SHARE])],
)

ADD_HOUSE_MARKER_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_MODE): _HOUSE_VIEW_MODE,
        vol.Required(ATTR_X): _COORD,
        vol.Required(ATTR_Y): _COORD,
        vol.Optional(ATTR_Z): _COORD,
        # Optional so Duplicate can copy a marker in one step.
        vol.Optional(ATTR_SIZE): _MARKER_SIZE,
        vol.Optional(ATTR_LIGHT_ENTITY): cv.entity_domain("light"),
        vol.Optional(ATTR_PART): _MARKER_PART,
        vol.Optional(ATTR_POINTS): _LINE_POINTS,
        # More spots for the same light and size, saved in one step: the
        # panel's "Add all" for matching parts of a 3D model.
        vol.Optional(ATTR_ALSO_AT): vol.All(
            cv.ensure_list,
            vol.Length(max=MAX_HOUSE_MARKERS),
            [
                vol.Schema(
                    {
                        vol.Required(ATTR_X): _COORD,
                        vol.Required(ATTR_Y): _COORD,
                        vol.Optional(ATTR_Z): _COORD,
                        vol.Optional(ATTR_PART): _MARKER_PART,
                    }
                )
            ],
        ),
    }
)

# One marker, or several at once (the panel's "Remove all" and "All of these").
_IDS = vol.All(cv.ensure_list, vol.Length(min=1, max=MAX_HOUSE_MARKERS), [_ID])

ASSIGN_HOUSE_MARKER_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_MARKER_ID): _IDS,
        # cv.entity_domain("light"), not the looser cv.entity_id -- a
        # marker's whole purpose is representing one of ChromaCal's own
        # configured lights, and the picker in the UI already only ever
        # offers those. cv.entity_id alone accepted any entity_id in the
        # instance regardless of domain (confirmed against real HA core
        # source during the security review this closes: entity_domain()
        # still validates entity_id shape via entities_domain() ->
        # entity_ids(), then additionally rejects anything outside the
        # given domain).
        vol.Optional(ATTR_LIGHT_ENTITY, default=None): vol.Any(
            cv.entity_domain("light"), None
        ),
    }
)

REMOVE_HOUSE_MARKER_SCHEMA = vol.Schema({vol.Required(ATTR_MARKER_ID): _IDS})

SET_HOUSE_MARKER_SIZES_SCHEMA = vol.Schema(
    {vol.Required(ATTR_MODE): _HOUSE_VIEW_MODE, vol.Required(ATTR_SIZE): _MARKER_SIZE}
)

UPDATE_HOUSE_MARKER_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_MARKER_ID): _ID,
        vol.Optional(ATTR_X): _COORD,
        vol.Optional(ATTR_Y): _COORD,
        vol.Optional(ATTR_Z): _COORD,
        vol.Optional(ATTR_SIZE): _MARKER_SIZE,
        vol.Optional(ATTR_PART): _MARKER_PART,
        vol.Optional(ATTR_POINTS): _LINE_POINTS,
    }
)

# Custom Events -- shape-only validation here; everything that needs the
# merged event or the coordinator (real dates, names, lights, time order)
# happens in coordinator._validated_custom_event.
_OPTIONAL_TIME = vol.Any(None, vol.All(cv.string, vol.Length(max=8)))
_MONTH = vol.All(vol.Coerce(int), vol.Range(min=1, max=12))
_DAY = vol.All(vol.Coerce(int), vol.Range(min=1, max=31))
_CUSTOM_EVENT_VALIDATORS: dict[str, Any] = {
    ATTR_NAME: _NAME,
    ATTR_COLORS: vol.All(
        cv.ensure_list, [_HEX_COLOR], vol.Length(min=1, max=MAX_COLOR_OVERRIDE_COLORS)
    ),
    ATTR_EVENT_TYPE: vol.In(CUSTOM_EVENT_TYPES),
    ATTR_MODE: vol.In(CUSTOM_EVENT_MODES),
    ATTR_OVERRIDE_FILL: vol.In(CUSTOM_EVENT_FILLS),
    ATTR_PRIORITY: vol.All(vol.Coerce(int), vol.Range(min=1, max=10)),
    ATTR_REPEAT: vol.In(CUSTOM_EVENT_REPEATS),
    ATTR_START_MONTH: _MONTH,
    ATTR_START_DAY: _DAY,
    ATTR_END_MONTH: _MONTH,
    ATTR_END_DAY: _DAY,
    ATTR_YEAR: vol.Any(None, vol.All(vol.Coerce(int), vol.Range(min=2000, max=2200))),
    ATTR_START_TIME: _OPTIONAL_TIME,
    ATTR_END_TIME: _OPTIONAL_TIME,
    ATTR_ALL_LIGHTS: cv.boolean,
    ATTR_LIGHTS: vol.All(cv.ensure_list, [cv.entity_domain("light")]),
}
_CREATE_REQUIRED = (ATTR_NAME, ATTR_COLORS)

CREATE_CUSTOM_EVENT_SCHEMA = vol.Schema(
    {
        (vol.Required(key) if key in _CREATE_REQUIRED else vol.Optional(key)): validator
        for key, validator in _CUSTOM_EVENT_VALIDATORS.items()
    }
)

UPDATE_CUSTOM_EVENT_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_EVENT_ID): _ID,
        **{vol.Optional(key): validator for key, validator in _CUSTOM_EVENT_VALIDATORS.items()},
    }
)

DELETE_CUSTOM_EVENT_SCHEMA = vol.Schema({vol.Required(ATTR_EVENT_ID): _ID})

MOVE_LIGHT_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_LIGHT_ENTITY): cv.entity_domain("light"),
        vol.Required(ATTR_DIRECTION): vol.In(MOVE_LIGHT_DIRECTIONS),
    }
)


# Services that change ChromaCal's saved configuration are admin-only, the
# same rule HA applies to its own settings. Momentary controls (Force White,
# Test Color, Tonight's Pick) stay open to every user: anyone in the house
# must always be able to get plain white light with one tap. Calls with no
# user (automations, scripts, HA itself) are allowed, matching HA's own
# async_register_admin_service.
ADMIN_SERVICES = frozenset(
    {
        SERVICE_SET_COLOR_OVERRIDE,
        SERVICE_RESET_COLOR_OVERRIDE,
        SERVICE_SET_EVENT_EFFECT,
        SERVICE_SET_HOUSE_VIEW,
        SERVICE_ADD_HOUSE_MARKER,
        SERVICE_ASSIGN_HOUSE_MARKER,
        SERVICE_REMOVE_HOUSE_MARKER,
        SERVICE_UPDATE_HOUSE_MARKER,
        SERVICE_SET_HOUSE_MARKER_SIZES,
        SERVICE_CREATE_CUSTOM_EVENT,
        SERVICE_UPDATE_CUSTOM_EVENT,
        SERVICE_DELETE_CUSTOM_EVENT,
        SERVICE_MOVE_LIGHT,
    }
)


def _admin_only(hass: HomeAssistant, handler):
    """Wrap a service handler so a call made by a non-admin user is refused."""

    async def _checked(call: ServiceCall):
        await async_require_admin(hass, call.context)
        return await handler(call)

    return _checked


def _custom_event_fields(data: dict[str, Any]) -> dict[str, Any]:
    fields = {key: value for key, value in data.items() if key != ATTR_EVENT_ID}
    for key in (ATTR_COLORS, ATTR_LIGHTS):
        if key in fields:
            fields[key] = tuple(fields[key])
    return fields


async def async_migrate_entry(hass: HomeAssistant, entry: ChromaCalConfigEntry) -> bool:
    """Version 1 -> 2: move entry.data[CONF_LIGHTS] into real Config
    Subentries, one per light, each getting an HA-generated
    stable subentry_id -- and repoint each light's already-live sensor/
    button entities from their old light_entity-keyed unique_id to a
    subentry_id-keyed one, so already-configured installs don't lose
    those entities' entity_id, history, or any customization.

    unique_id used to be keyed on a
    light's `entity` string, which silently orphaned the old entity the
    moment that string ever changed. Called automatically by HA's own
    config-entry setup machinery before async_setup_entry, exactly once,
    gated on entry.version -- see config_entries.py's own
    `hasattr(component, "async_migrate_entry")` check.
    """
    if entry.version > 1:
        return True

    registry = er.async_get(hass)
    old_lights: list[dict[str, Any]] = entry.data.get(CONF_LIGHTS, [])

    for light_data in old_lights:
        light_entity = light_data.get(CONF_ENTITY, "")
        subentry = ConfigSubentry(
            data=light_data,
            subentry_type=LIGHT_SUBENTRY_TYPE,
            title=light_data.get(CONF_NAME) or light_entity or "Light",
            unique_id=None,
        )
        hass.config_entries.async_add_subentry(entry, subentry)

        for domain, suffix in (("sensor", "schedule"), ("button", "force_white")):
            old_unique_id = f"{entry.entry_id}_{light_entity}_{suffix}"
            entity_id = registry.async_get_entity_id(domain, DOMAIN, old_unique_id)
            if entity_id is None:
                continue
            new_unique_id = f"{entry.entry_id}_{subentry.subentry_id}_{suffix}"
            registry.async_update_entity(
                entity_id,
                new_unique_id=new_unique_id,
                config_subentry_id=subentry.subentry_id,
            )
            _LOGGER.info("ChromaCal: migrated a %s unique_id -- entity_id unchanged", domain)

    new_data = {key: value for key, value in entry.data.items() if key != CONF_LIGHTS}
    hass.config_entries.async_update_entry(entry, data=new_data, version=2)
    return True


# Built-in events that got a new name: old -> new. Names are the key for
# skips and colors, so those have to follow.
_RENAMED_EVENTS = {"Ramadan (final days)": "Ramadan"}


def _apply_event_renames(hass: HomeAssistant, entry: ChromaCalConfigEntry) -> None:
    """Keep a user's skip, colors and switch when a built-in event is renamed."""
    options = dict(entry.options)
    registry = er.async_get(hass)
    for old, new in _RENAMED_EVENTS.items():
        skipped = options.get(CONF_SKIPPED_EVENTS, [])
        if old in skipped:
            options[CONF_SKIPPED_EVENTS] = sorted({new if n == old else n for n in skipped})
        colors = options.get(CONF_COLOR_OVERRIDES, {})
        if old in colors:
            renamed = {name: value for name, value in colors.items() if name != old}
            options[CONF_COLOR_OVERRIDES] = {new: colors[old], **renamed}
        entity_id = registry.async_get_entity_id(
            "switch", DOMAIN, f"{entry.entry_id}_skip_{old}"
        )
        new_unique_id = f"{entry.entry_id}_skip_{new}"
        if entity_id and not registry.async_get_entity_id("switch", DOMAIN, new_unique_id):
            registry.async_update_entity(entity_id, new_unique_id=new_unique_id)
    if options != dict(entry.options):
        hass.config_entries.async_update_entry(entry, options=options)


async def async_setup_entry(hass: HomeAssistant, entry: ChromaCalConfigEntry) -> bool:
    """Set up ChromaCal from a config entry."""
    _apply_event_renames(hass, entry)
    coordinator = ChromaCalCoordinator(
        hass,
        entry,
        region=entry.data[CONF_REGION],
        categories=entry.data[CONF_CATEGORIES],
    )
    await coordinator.async_config_entry_first_refresh()

    entry.runtime_data = coordinator

    # One-shot check: did HA go down while Emergency Mode was actively
    # broadcasting? Logs + raises a persistent_notification if so, then
    # clears the breadcrumb. Emergency Mode's own runtime state is never
    # resumed by this -- see coordinator.py's async_check_emergency_breadcrumb().
    await coordinator.async_check_emergency_breadcrumb()

    async def _recheck_color_cycle(_now) -> None:
        # Schedule changes first (Warm White, Lights Off, a new event), so
        # they fire within about a minute instead of on the 5-minute refresh.
        await coordinator.async_check_schedule_due(dt_util.now())
        await coordinator.async_recheck_color_cycle(dt_util.now())

    entry.async_on_unload(
        async_track_time_interval(hass, _recheck_color_cycle, COLOR_CYCLE_INTERVAL)
    )

    @callback
    def _midnight_rollover(_now) -> None:
        # Exact local-midnight trigger, not a poll: resets tonight-only
        # skips and recomputes which events are skippable "tonight" with
        # near-zero lag, rather than waiting on the 5-minute cycle to
        # notice the date changed.
        #
        # @callback is required, not decorative: without it, HA's job-type
        # detection (get_hassjob_callable_job_type) treats a plain sync def
        # as potentially blocking and runs it in the executor thread pool,
        # not the event loop. ensure_today_candidates() calls
        # async_update_listeners() internally, which is event-loop-only --
        # running it from a worker thread raised a real
        # "calls async_write_ha_state from a thread other than the event
        # loop" RuntimeError at midnight rollover.
        coordinator.ensure_today_candidates(dt_util.now())

    entry.async_on_unload(
        async_track_time_change(hass, _midnight_rollover, hour=0, minute=0, second=0)
    )

    async def _async_set_tonight_pick(call: ServiceCall) -> None:
        await coordinator.async_set_tonight_pick(call.data[ATTR_EVENT_NAME])

    async def _async_set_color_override(call: ServiceCall) -> None:
        await coordinator.async_set_color_override(
            call.data[ATTR_EVENT_NAME], call.data[ATTR_COLORS]
        )

    async def _async_set_event_effect(call: ServiceCall) -> None:
        await coordinator.async_set_event_effect(
            call.data[ATTR_EVENT_NAME], call.data[ATTR_LIGHT_ENTITY], call.data.get(ATTR_EFFECT)
        )

    async def _async_play_effect(call: ServiceCall) -> None:
        await coordinator.async_play_effect(
            call.data[ATTR_LIGHT_ENTITY], call.data[ATTR_EFFECT], call.data[ATTR_DURATION_MINUTES]
        )

    async def _async_reset_color_override(call: ServiceCall) -> None:
        await coordinator.async_reset_color_override(call.data[ATTR_EVENT_NAME])

    async def _async_set_house_view(call: ServiceCall) -> None:
        await coordinator.async_set_house_view(
            call.data[ATTR_MODE],
            call.data[ATTR_PATH],
            copy_markers_from=call.data.get(ATTR_COPY_MARKERS_FROM),
        )

    async def _async_add_house_marker(call: ServiceCall) -> None:
        await coordinator.async_add_house_marker(
            call.data[ATTR_MODE],
            call.data[ATTR_X],
            call.data[ATTR_Y],
            call.data.get(ATTR_Z),
            size=call.data.get(ATTR_SIZE),
            light_entity=call.data.get(ATTR_LIGHT_ENTITY),
            part=call.data.get(ATTR_PART),
            also_at=call.data.get(ATTR_ALSO_AT, ()),
            points=call.data.get(ATTR_POINTS),
        )

    async def _async_assign_house_marker(call: ServiceCall) -> None:
        await coordinator.async_assign_house_marker(
            call.data[ATTR_MARKER_ID], call.data[ATTR_LIGHT_ENTITY]
        )

    async def _async_remove_house_marker(call: ServiceCall) -> None:
        await coordinator.async_remove_house_marker(call.data[ATTR_MARKER_ID])

    async def _async_set_house_marker_sizes(call: ServiceCall) -> None:
        await coordinator.async_set_house_marker_sizes(call.data[ATTR_MODE], call.data[ATTR_SIZE])

    async def _async_update_house_marker(call: ServiceCall) -> None:
        await coordinator.async_update_house_marker(
            call.data[ATTR_MARKER_ID],
            {key: call.data[key] for key in (ATTR_X, ATTR_Y, ATTR_Z, ATTR_SIZE, ATTR_PART, ATTR_POINTS) if key in call.data},
        )

    async def _async_force_white(call: ServiceCall) -> None:
        await coordinator.async_fire_force_white(
            call.data[ATTR_LIGHT_ENTITY],
            call.data.get(ATTR_KELVIN),
            call.data.get(ATTR_DURATION_MINUTES, FORCE_WHITE_OVERRIDE_MINUTES),
        )

    async def _async_fire_color_override(call: ServiceCall) -> None:
        await coordinator.async_fire_color_override(
            call.data[ATTR_LIGHT_ENTITY], call.data[ATTR_COLOR], call.data[ATTR_DURATION_MINUTES]
        )

    async def _async_resume_light(call: ServiceCall) -> None:
        await coordinator.async_resume_light(call.data[ATTR_LIGHT_ENTITY])

    async def _async_stop_emergency(call: ServiceCall) -> None:
        then_white = call.data[ATTR_THEN] == STOP_EMERGENCY_THEN_WHITE
        await coordinator.async_stop_emergency(
            then_white_kelvin=call.data[ATTR_KELVIN] if then_white else None
        )

    async def _async_move_light(call: ServiceCall) -> None:
        await coordinator.async_move_light(call.data[ATTR_LIGHT_ENTITY], call.data[ATTR_DIRECTION])

    async def _async_create_custom_event(call: ServiceCall) -> ServiceResponse:
        event_id = await coordinator.async_create_custom_event(_custom_event_fields(call.data))
        return {"event_id": event_id}

    async def _async_update_custom_event(call: ServiceCall) -> None:
        await coordinator.async_update_custom_event(
            call.data[ATTR_EVENT_ID], _custom_event_fields(call.data)
        )

    async def _async_delete_custom_event(call: ServiceCall) -> None:
        await coordinator.async_delete_custom_event(call.data[ATTR_EVENT_ID])

    if not hass.services.has_service(DOMAIN, SERVICE_CREATE_CUSTOM_EVENT):
        hass.services.async_register(
            DOMAIN,
            SERVICE_CREATE_CUSTOM_EVENT,
            _admin_only(hass, _async_create_custom_event),
            schema=CREATE_CUSTOM_EVENT_SCHEMA,
            supports_response=SupportsResponse.OPTIONAL,
        )

    # Registered here, not async_setup, and guarded with has_service --
    # single_instance_allowed means there's only ever one entry to close
    # over, so there's no target/device_id resolution needed the way a
    # multi-instance integration would require (confirmed against
    # rainmachine's real async_setup_entry-registered services, which use
    # this same has_service guard for exactly this reason).
    for service_name, schema, handler in (
        (SERVICE_SET_TONIGHT_PICK, SET_TONIGHT_PICK_SCHEMA, _async_set_tonight_pick),
        (SERVICE_SET_COLOR_OVERRIDE, SET_COLOR_OVERRIDE_SCHEMA, _async_set_color_override),
        (SERVICE_SET_EVENT_EFFECT, SET_EVENT_EFFECT_SCHEMA, _async_set_event_effect),
        (SERVICE_PLAY_EFFECT, PLAY_EFFECT_SCHEMA, _async_play_effect),
        (SERVICE_RESET_COLOR_OVERRIDE, RESET_COLOR_OVERRIDE_SCHEMA, _async_reset_color_override),
        (SERVICE_SET_HOUSE_VIEW, SET_HOUSE_VIEW_SCHEMA, _async_set_house_view),
        (SERVICE_ADD_HOUSE_MARKER, ADD_HOUSE_MARKER_SCHEMA, _async_add_house_marker),
        (SERVICE_ASSIGN_HOUSE_MARKER, ASSIGN_HOUSE_MARKER_SCHEMA, _async_assign_house_marker),
        (SERVICE_REMOVE_HOUSE_MARKER, REMOVE_HOUSE_MARKER_SCHEMA, _async_remove_house_marker),
        (SERVICE_UPDATE_HOUSE_MARKER, UPDATE_HOUSE_MARKER_SCHEMA, _async_update_house_marker),
        (SERVICE_SET_HOUSE_MARKER_SIZES, SET_HOUSE_MARKER_SIZES_SCHEMA, _async_set_house_marker_sizes),
        (SERVICE_FORCE_WHITE, FORCE_WHITE_SCHEMA, _async_force_white),
        (SERVICE_FIRE_COLOR_OVERRIDE, FIRE_COLOR_OVERRIDE_SCHEMA, _async_fire_color_override),
        (SERVICE_RESUME_LIGHT, RESUME_LIGHT_SCHEMA, _async_resume_light),
        (SERVICE_STOP_EMERGENCY, STOP_EMERGENCY_SCHEMA, _async_stop_emergency),
        (SERVICE_UPDATE_CUSTOM_EVENT, UPDATE_CUSTOM_EVENT_SCHEMA, _async_update_custom_event),
        (SERVICE_DELETE_CUSTOM_EVENT, DELETE_CUSTOM_EVENT_SCHEMA, _async_delete_custom_event),
        (SERVICE_MOVE_LIGHT, MOVE_LIGHT_SCHEMA, _async_move_light),
    ):
        if hass.services.has_service(DOMAIN, service_name):
            continue
        if service_name in ADMIN_SERVICES:
            handler = _admin_only(hass, handler)
        hass.services.async_register(DOMAIN, service_name, handler, schema=schema)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await async_register_frontend(hass)
    await async_register_house_file_views(hass)

    return True


async def async_unload_entry(hass: HomeAssistant, entry: ChromaCalConfigEntry) -> bool:
    """Unload a ChromaCal config entry."""
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        async_unregister_frontend(hass)
        for service_name in (
            SERVICE_SET_TONIGHT_PICK,
            SERVICE_SET_COLOR_OVERRIDE,
            SERVICE_RESET_COLOR_OVERRIDE,
            SERVICE_SET_HOUSE_VIEW,
            SERVICE_ADD_HOUSE_MARKER,
            SERVICE_ASSIGN_HOUSE_MARKER,
            SERVICE_REMOVE_HOUSE_MARKER,
            SERVICE_UPDATE_HOUSE_MARKER,
            SERVICE_SET_HOUSE_MARKER_SIZES,
            SERVICE_FORCE_WHITE,
            SERVICE_FIRE_COLOR_OVERRIDE,
            SERVICE_RESUME_LIGHT,
            SERVICE_STOP_EMERGENCY,
            SERVICE_CREATE_CUSTOM_EVENT,
            SERVICE_UPDATE_CUSTOM_EVENT,
            SERVICE_DELETE_CUSTOM_EVENT,
            SERVICE_MOVE_LIGHT,
        ):
            hass.services.async_remove(DOMAIN, service_name)
    return unloaded
