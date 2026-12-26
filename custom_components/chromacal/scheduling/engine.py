"""The scheduling brain: get_enabled_holidays, resolve_tier_winner, get_night_segments.

Ported from v1. No global config object — everything a v1
function used to read off CFG is an explicit parameter here (see
ScheduleConfig), and floating-date resolution is the caller's concern (call
build_floating_dates() once per year and pass the result in, or just call
get_enabled_holidays fresh — it's cheap, no caching needed at this scale).
"""

from __future__ import annotations

import calendar
from collections.abc import Callable
from dataclasses import dataclass, field
from dataclasses import replace as dc_replace
from datetime import date, datetime, timedelta

from .calendars import GLOBAL_FLOATING, REGION_CALENDARS, US_HOLIDAYS
from .dates import build_floating_dates, get_pagan_solstice_events
from .models import CustomEvent, HolidayEvent, NightSegment, SegmentEvent, UpcomingEvent
from .moving import MOVING_HOLIDAYS, moving_ranges

_PERSONAL_ICONS = {
    "tribute": "🎖️",
    "memorial": "🕯️",
    "celebration": "🎉",
    "personal": "🎂",
}

_EPS = 1e-9

# Warm White's color temperature. 2700K is what "warm white" means on a bulb
# box; the old 250-mired (4000K) default was a neutral white.
WARMWHITE_DEFAULT_KELVIN = 2700


def _month_day_in(year: int, month: int, day: int) -> date:
    """Feb 29 becomes Feb 28 in non-leap years."""
    if month == 2 and day == 29 and not calendar.isleap(year):
        day = 28
    return date(year, month, day)


def custom_event_active_on(event: CustomEvent, today: date) -> bool:
    """Does `event`'s date range include `today`? Pure and standalone so
    calendar sync can reuse it. Wrap (end before start) spans the year end."""
    sm, sd, em, ed = event.start_month, event.start_day, event.end_month, event.end_day
    wraps = (em, ed) < (sm, sd)
    if event.repeat == "once":
        if event.year is None:
            return False
        start = _month_day_in(event.year, sm, sd)
        end = _month_day_in(event.year + 1 if wraps else event.year, em, ed)
        return start <= today <= end
    start = _month_day_in(today.year, sm, sd)
    end = _month_day_in(today.year, em, ed)
    if wraps:
        return today >= start or today <= end
    return start <= today <= end


def custom_event_span_days(event: CustomEvent) -> int:
    """Days from start date to end date, wrap-aware (leap reference year)."""
    start = date(2024, event.start_month, event.start_day)
    end = date(2024, event.end_month, event.end_day)
    span = (end - start).days
    return span + 366 if span < 0 else span


def _custom_window(
    event: CustomEvent, color_start_h: float, color_end_h: float, cfg_end: float
) -> tuple[float, float] | None:
    """The event's window for one light tonight, clamped to never start
    before color start (that phase belongs to pre/warmup/sunset_fade) and
    never end after Lights Off. None if the clamped window is empty."""
    start = _parse_hour(event.start_time) if event.start_time else color_start_h
    end = _parse_hour(event.end_time) if event.end_time else color_end_h
    start = max(start, color_start_h)
    end = min(end, cfg_end)
    return (start, end) if start < end - _EPS else None


def _subtract(
    intervals: list[tuple[float, float]], cuts: list[tuple[float, float]]
) -> list[tuple[float, float]]:
    result = intervals
    for cut_start, cut_end in cuts:
        pieces: list[tuple[float, float]] = []
        for start, end in result:
            if cut_end <= start + _EPS or cut_start >= end - _EPS:
                pieces.append((start, end))
                continue
            if cut_start > start + _EPS:
                pieces.append((start, cut_start))
            if cut_end < end - _EPS:
                pieces.append((cut_end, end))
        result = pieces
    return result


@dataclass
class ScheduleConfig:
    """Everything get_enabled_holidays/resolve_tier_winner/get_night_segments
    used to read from v1's global CFG, made explicit."""

    region: str = "us"
    categories: dict[str, bool] = field(default_factory=dict)
    pagan_extended_nights: bool = False
    skipped_events: frozenset[str] = field(default_factory=frozenset)
    tonight_skips: frozenset[str] = field(default_factory=frozenset)
    collision_preferences: dict[str, str] = field(default_factory=dict)
    tonight_pick: dict[str, str] = field(default_factory=dict)
    color_overrides: dict[str, tuple[str, ...]] = field(default_factory=dict)
    custom_events: tuple[CustomEvent, ...] = field(default_factory=tuple)


@dataclass(frozen=True)
class LightConfig:
    """The subset of a light's config that get_night_segments/
    get_desired_fire_key/build_fire_command need -- plus, since verify-and-retry was added,
    a few fields (verify_*) that only the coordinator's fire-verification
    path needs, not those three functions. Kept on this same dataclass
    anyway rather than a second one: it's still the one shape
    build_light_config() produces from a light's raw config dict, and
    every caller that needs "this light's resolved config" already reads
    from here (sensor.py included, for display -- see verify_off_enabled).

    warmwhite_kelvin and warmwhite_brightness_pct come from the light's
    settings (2.14.2+); warmwhite_color still isn't collected by any form
    and exists so build_fire_command() has an honest, named dependency
    instead of a magic number, matching v1's warmwhiteColor field.
    """

    name: str = ""
    # "sunset" (default) starts colors at sunset + start_offset; "time"
    # starts them at start_time instead. Any other stored value (the old
    # form's "sunrise") behaves as "sunset".
    start_type: str = "sunset"
    start_time: str | None = None
    end_type: str = "time"
    end_time: str | None = "23:00"
    start_offset: int = 0
    warmwhite_enabled: bool = True
    warmwhite_time: str | None = "22:00"
    fade_in: int = 30
    fade_out: int = 120
    warmwhite_kelvin: int = WARMWHITE_DEFAULT_KELVIN
    # Percent (1-100) for the overnight Warm White only; the sunset fade
    # and the "default" fallback keep their own brightness.
    warmwhite_brightness_pct: int = 100
    # Event name -> light effect to run instead of that event's colors. Only
    # effects the light has right now (see effects.py).
    effects: dict[str, str] = field(default_factory=dict)
    warmwhite_color: str | None = None
    verify_enabled: bool = True
    verify_retry_count: int = 2
    verify_check_delay: int = 180
    # Fixed clock-time off-verification (distinct from verify_enabled
    # above) -- this pass only displays it (Tonight's Schedule), no check
    # logic reads it yet. See const.py's CONF_VERIFY_OFF_ENABLED.
    verify_off_enabled: bool = False
    # Optional notify service for Verify Off's outcome -- see const.py's
    # CONF_VERIFY_OFF_NOTIFY_SERVICE. "" (not None) so a blank check is a
    # plain falsy check at every call site, same idiom as CONF_ZONE.
    verify_off_notify_service: str = ""
    # Whether a successful check still notifies -- see const.py's
    # CONF_VERIFY_OFF_NOTIFY_ON_SUCCESS. Never read for the failure path.
    verify_off_notify_on_success: bool = True
    # Sunset-synced fade-in -- see const.py's CONF_SUNSET_FADE_ENABLED for
    # why this exists and defaults off. get_desired_fire_key() below is
    # the only reader of these three.
    sunset_fade_enabled: bool = False
    sunset_fade_offset_min: int = 30
    sunset_fade_duration_sec: int = 2700
    # How many colors ahead of the event's first one this light starts.
    color_offset: int = 0
    # A group's lights in sets that show different colors at the same time;
    # () = the whole group together. See fire.py's split_by_set().
    color_sets: tuple[tuple[str, ...], ...] = ()


def get_enabled_holidays(config: ScheduleConfig, year: int) -> list[HolidayEvent]:
    """Regional calendar and GLOBAL_FLOATING (with this year's dates) +
    this year's pagan solstice/equinox events, filtered to enabled categories,
    with any user color overrides applied last."""
    floating = build_floating_dates(year)
    overrides = floating.get(config.region.upper(), {})
    base = REGION_CALENDARS.get(config.region) or US_HOLIDAYS

    def apply_date_override(h: HolidayEvent) -> HolidayEvent:
        override = overrides.get(h.name)
        if override is None:
            return h
        return dc_replace(h, month=override.month, day_start=override.day_start, day_end=override.day_end)

    resolved = [apply_date_override(h) for h in base]
    floating_events = [
        dc_replace(h, month=month, day_start=first, day_end=last)
        for h in GLOBAL_FLOATING
        for month, first, last in (
            moving_ranges(h.name, year)
            if h.name in MOVING_HOLIDAYS
            else [(h.month, h.day_start, h.day_end)]
        )
    ]
    merged = [*resolved, *floating_events, *get_pagan_solstice_events(year)]
    merged = [h for h in merged if config.categories.get(h.category)]

    def apply_color_override(h: HolidayEvent) -> HolidayEvent:
        override = config.color_overrides.get(h.name)
        return dc_replace(h, colors=override) if override else h

    return [apply_color_override(h) for h in merged]


def get_candidates_for_date(holidays: list[HolidayEvent], month: int, day: int) -> list[HolidayEvent]:
    """Every enabled calendar entry whose date range includes month/day,
    across all tiers, regardless of current skip state or which tier would
    win a collision.

    Used to determine which events are skippable "tonight" -- deliberately
    does NOT filter by skip status itself (that's ScheduleConfig's job
    inside get_night_segments). Filtering it out here too would mean an
    already-skipped event has no candidate left to build an un-skip switch
    from, which would violate skip state always being reversible.
    """
    return [h for h in holidays if h.month == month and h.day_start <= day <= h.day_end]


def all_event_names(holidays: list[HolidayEvent]) -> list[str]:
    """Every distinct event name in an enabled calendar, sorted.

    Used to build the static, always-present permanent-skip switches --
    one per name, for the whole enabled region+categories calendar, not
    scoped to any particular date.
    """
    return sorted({h.name for h in holidays})


def all_builtin_event_names() -> dict[str, str]:
    """Every built-in event name across every region calendar, the global
    and floating lists, and the pagan sabbats, keyed by lowercase name --
    regardless of which region/categories are enabled. Custom event names
    must never collide with any of these, since names are the key for
    skips and fire keys."""
    names: dict[str, str] = {}
    calendars = [US_HOLIDAYS, GLOBAL_FLOATING, *(c for c in REGION_CALENDARS.values() if c)]
    for calendar_events in calendars:
        for h in calendar_events:
            names[h.name.lower()] = h.name
    for h in get_pagan_solstice_events(2024):
        names[h.name.lower()] = h.name
    return names


def get_upcoming_events(
    now: datetime,
    holidays: list[HolidayEvent],
    custom_events: tuple[CustomEvent, ...] = (),
    days: int = 45,
    next_year_holidays: list[HolidayEvent] | None = None,
) -> list[UpcomingEvent]:
    """Every enabled holiday/custom event landing in the next `days` days.

    Ports getUpcomingEvents() from v1 faithfully, including two
    real quirks worth knowing rather than "fixing":

    - A multi-day built-in event (e.g. Pride Month) appears once, on its
      start day, not once per day of its range -- EXCEPT one already in
      progress today, which still shows up today even though today isn't
      its start day. Only *future* continuation days get skipped.
    - A custom event with a real date range is the one exception to "once
      per event": every night in the range appears individually, since the
      whole point of giving it a range is to let the user skip or customize
      individual nights within it. Custom events are matched day by day via
      custom_event_active_on, which handles year wrap, one-time events and
      Feb 29 correctly.

    `holidays` holds this year's dates. Days past December 31 use
    `next_year_holidays`, or MLK Day and the like would show on this
    year's date.

    Like get_candidates_for_date, deliberately does NOT filter by skip
    status -- see UpcomingEvent's own docstring for why.
    """
    today = now.date()
    events: list[UpcomingEvent] = []
    for i in range(days + 1):
        d = today + timedelta(days=i)
        dated = next_year_holidays if d.year > today.year and next_year_holidays is not None else holidays
        for h in dated:
            if h.month != d.month or not (h.day_start <= d.day <= h.day_end):
                continue
            if h.day_start != h.day_end and d.day > h.day_start and i > 0:
                continue
            events.append(
                UpcomingEvent(
                    date=d,
                    name=h.name,
                    category=h.category,
                    event_type=h.event_type,
                    icon=h.icon,
                    colors=h.colors,
                    is_today=(i == 0),
                )
            )
        for c in custom_events:
            if not custom_event_active_on(c, d):
                continue
            events.append(
                UpcomingEvent(
                    date=d,
                    name=c.name,
                    category="personal",
                    event_type=c.event_type,
                    icon=_PERSONAL_ICONS.get(c.event_type, "🎂"),
                    colors=c.colors,
                    is_today=(i == 0),
                    is_personal_range=custom_event_span_days(c) > 0,
                    custom_id=c.id,
                    mode=c.mode,
                    override_fill=c.override_fill,
                    priority=c.priority,
                    all_lights=c.all_lights,
                    lights=c.lights,
                    start_time=c.start_time,
                    end_time=c.end_time,
                )
            )

    seen: set[str] = set()
    result: list[UpcomingEvent] = []
    for e in events:
        key = f"{e.name}:{e.date.isoformat()}" if e.is_personal_range else e.name
        if key in seen and not e.is_today:
            continue
        seen.add(key)
        result.append(e)
    return result


def resolve_tier_winner(
    candidates: list[HolidayEvent], light_name: str, config: ScheduleConfig
) -> HolidayEvent | None:
    """Same-tier collision resolution, in priority order:
    1. A saved preference for this exact pair (permanent, e.g. Samhain vs Halloween).
    2. Tonight's Pick for this light (one-off, e.g. a single year's Father's Day/Litha collision).
    3. Array order (first candidate wins), same as v1's original fallback behavior.
    """
    if len(candidates) <= 1:
        return candidates[0] if candidates else None

    pair_key = " vs ".join(sorted(c.name for c in candidates))
    saved_pref = config.collision_preferences.get(pair_key)
    if saved_pref:
        preferred = next((c for c in candidates if c.name == saved_pref), None)
        if preferred:
            return preferred

    pick = config.tonight_pick.get(light_name)
    if pick:
        picked = next((c for c in candidates if c.name == pick), None)
        if picked:
            return picked

    return candidates[0]


def _to_segment_event(h: HolidayEvent) -> SegmentEvent:
    return SegmentEvent(h.name, h.colors, h.event_type, h.icon)


def normalize_hhmm(time_str: str | None) -> str | None:
    """"HH:MM:SS" -> "HH:MM"; anything else passes through unchanged.

    The display-side twin of _parse_hour's tolerance below: HA's
    TimeSelector can save "22:00:00", which the scheduling math already
    handles but the panel showed verbatim. Used when publishing configured
    times and when saving them, so stored values stay "HH:MM" going forward.
    """
    if not time_str:
        return time_str
    parts = time_str.split(":")
    return ":".join(parts[:2]) if len(parts) > 2 else time_str


def _parse_hour(time_str: str) -> float:
    """"HH:MM" -> decimal hour. Only the hour and minute are ever used --
    `split(":")[:2]`, not a bare 2-value unpack, because HA's own
    TimeSelector has been observed submitting "HH:MM:SS" instead of
    "HH:MM" (confirmed live, 2026-09-03: a real Pi's stored
    warmwhite_time of "22:00:00" crashed every coordinator refresh with
    `too many values to unpack`, from a plain `hh, mm = time_str.split(":")`
    here -- this is the only place in the whole integration that parses a
    configured time string into hour math, so this one fix covers every
    caller, not just warmwhite_time's).
    """
    hh, mm = time_str.split(":")[:2]
    return int(hh) + int(mm) / 60


def resolve_cfg_end_hour(light: LightConfig) -> float:
    """The light's configured off-time as a decimal hour, minutes included
    (23:30 -> 23.5). Defaults to 23.0 for an unparseable end_time and for
    any end_type other than a plain time.

    The schedule is a single evening that ends before midnight, so the old
    form's "sunrise"/"civil_dawn"/"never" end types were never actually
    supported -- the form no longer offers them, and an entry that still
    has one stored keeps the 23:00 it has always behaved as.

    Shared by get_night_segments, get_desired_fire_key, sensor.py
    (schedule_end_time) and Verify Off, so all of them agree on one
    instant.
    """
    if light.end_type == "time" and light.end_time:
        try:
            return _parse_hour(light.end_time)
        except ValueError:
            return 23.0
    return 23.0


def resolve_color_start_hour(light: LightConfig, approx_sunset_h: float) -> float:
    """When tonight's colors begin, as a decimal hour: the fixed start_time
    when start_type is "time", otherwise sunset plus start_offset."""
    if light.start_type == "time" and light.start_time:
        try:
            return _parse_hour(light.start_time)
        except ValueError:
            pass
    return approx_sunset_h + (light.start_offset or 0) / 60


def get_night_segments(
    now: datetime,
    light: LightConfig,
    config: ScheduleConfig,
    holidays: list[HolidayEvent],
    sunset_hour: float | None = None,
) -> list[NightSegment]:
    """Tonight's schedule for one light: the built-in tiers (sacred > vigil
    > holiday > awareness, split equally or Tonight's Pick > default), then
    any active custom events laid in on top according to their mode.

    With no custom events active for this light tonight, the output is
    exactly the built-in result -- the custom path is purely additive.
    config.custom_events is expected to be pre-filtered to this light.
    """
    cfg_end = resolve_cfg_end_hour(light)
    approx_sunset_h = sunset_hour if sunset_hour is not None else (now.hour + now.minute / 60)
    color_start_h = resolve_color_start_hour(light, approx_sunset_h)

    ww_h = None
    if light.warmwhite_enabled and light.warmwhite_time:
        ww_h = _parse_hour(light.warmwhite_time)
    color_end_h = ww_h if (ww_h is not None and ww_h < cfg_end) else cfg_end

    builtin = _builtin_segments(now, light, config, holidays, color_start_h, color_end_h)

    customs = _active_custom_windows(now, config, color_start_h, color_end_h, cfg_end)
    if not customs:
        return builtin

    has_builtin = not (len(builtin) == 1 and builtin[0].event.event_type == "default")
    if has_builtin:
        customs = [c for c in customs if c[0].mode != "fallback"]
        if not customs:
            return builtin

    order = {event.id: i for i, (event, _, _) in enumerate(customs)}

    def rank(event: CustomEvent) -> tuple[int, int, int]:
        return (event.priority, custom_event_span_days(event), order[event.id])

    overrides = [event for event, _, _ in customs if event.mode == "override"]
    fill = min(overrides, key=rank).override_fill if overrides else None

    custom_pieces = _resolve_custom_overlaps(customs, rank)
    cuts = [(start, end) for _, start, end in custom_pieces]

    if fill == "normal":
        laid_out = [
            dc_replace(segment, start_hour=start, end_hour=end)
            for segment in builtin
            for start, end in _subtract([(segment.start_hour, segment.end_hour)], cuts)
        ]
    else:
        if fill == "warm":
            builtin = [_default_segment(color_start_h, color_end_h)]
        builtin_end = 25 if builtin[0].is_sacred else color_end_h
        free = _subtract([(color_start_h, builtin_end)], cuts)
        laid_out = _resplit(builtin, free)

    custom_segments = [
        NightSegment(
            SegmentEvent(
                event.name, event.colors, event.event_type,
                _PERSONAL_ICONS.get(event.event_type, "🎂"),
            ),
            start, end, is_custom=True,
        )
        for event, start, end in custom_pieces
    ]
    return sorted([*laid_out, *custom_segments], key=lambda s: s.start_hour)


def _default_segment(color_start_h: float, color_end_h: float) -> NightSegment:
    return NightSegment(SegmentEvent("Default", ("#FFC97A",), "default", "💡"), color_start_h, color_end_h)


def _active_custom_windows(
    now: datetime,
    config: ScheduleConfig,
    color_start_h: float,
    color_end_h: float,
    cfg_end: float,
) -> list[tuple[CustomEvent, float, float]]:
    """Custom events that will actually run for this light tonight, with
    their clamped windows. An event with an empty window is not active --
    it neither runs nor counts for the override/fallback checks."""
    if not config.categories.get("personal"):
        return []
    today = now.date()
    result = []
    for event in config.custom_events:
        if event.name in config.skipped_events or event.name in config.tonight_skips:
            continue
        if not custom_event_active_on(event, today):
            continue
        window = _custom_window(event, color_start_h, color_end_h, cfg_end)
        if window is not None:
            result.append((event, *window))
    return result


def _resolve_custom_overlaps(
    customs: list[tuple[CustomEvent, float, float]],
    rank: Callable[[CustomEvent], tuple[int, int, int]],
) -> list[tuple[CustomEvent, float, float]]:
    """Sweep the boundaries of every custom window; each elementary interval
    goes to the best-ranked event covering it. Adjacent pieces of the same
    event are merged."""
    bounds = sorted({b for _, start, end in customs for b in (start, end)})
    pieces: list[tuple[CustomEvent, float, float]] = []
    for a, b in zip(bounds, bounds[1:]):
        if b - a <= _EPS:
            continue
        covering = [event for event, start, end in customs if start <= a + _EPS and end >= b - _EPS]
        if not covering:
            continue
        winner = min(covering, key=rank)
        if pieces and pieces[-1][0].id == winner.id and abs(pieces[-1][2] - a) <= _EPS:
            pieces[-1] = (winner, pieces[-1][1], b)
        else:
            pieces.append((winner, a, b))
    return pieces


def _resplit(builtin: list[NightSegment], free: list[tuple[float, float]]) -> list[NightSegment]:
    """Give each built-in event an equal share of the free time, walking the
    free intervals in order -- an event straddling a custom window becomes
    two pieces. Flags (is_sacred/is_pick) carry over to every piece; the
    last event absorbs any float remainder."""
    free = [(start, end) for start, end in free if end - start > _EPS]
    total = sum(end - start for start, end in free)
    share = total / len(builtin)
    result: list[NightSegment] = []
    idx = 0
    cursor = free[0][0] if free else 0.0
    for n, segment in enumerate(builtin):
        is_last = n == len(builtin) - 1
        remaining = share
        while idx < len(free) and (is_last or remaining > _EPS):
            free_end = free[idx][1]
            take = free_end - cursor if is_last else min(remaining, free_end - cursor)
            if take > _EPS:
                result.append(dc_replace(segment, start_hour=cursor, end_hour=cursor + take))
            cursor += take
            remaining -= take
            if cursor >= free_end - _EPS:
                idx += 1
                if idx < len(free):
                    cursor = free[idx][0]
    return result


def _builtin_segments(
    now: datetime,
    light: LightConfig,
    config: ScheduleConfig,
    holidays: list[HolidayEvent],
    color_start_h: float,
    color_end_h: float,
) -> list[NightSegment]:
    """The built-in tiers only -- unchanged behavior from before custom
    events existed (minus the old dead personal-event branch)."""
    month, day = now.month, now.day
    skipped = config.skipped_events
    tonight_only_skips = config.tonight_skips

    def not_skipped(h: HolidayEvent) -> bool:
        return h.name not in skipped and h.name not in tonight_only_skips

    def in_window(h: HolidayEvent) -> bool:
        return h.month == month and h.day_start <= day <= h.day_end

    light_name = light.name or ""
    tonight_pick = config.tonight_pick.get(light_name)

    sacred_candidates = [
        h for h in holidays
        if (h.event_type == "sacred" or (h.event_type == "pagan_solstice" and config.pagan_extended_nights))
        and in_window(h) and not_skipped(h)
    ]
    sacred = resolve_tier_winner(sacred_candidates, light_name, config)
    if sacred:
        return [NightSegment(_to_segment_event(sacred), color_start_h, 25, is_sacred=True)]

    vigil_candidates = [h for h in holidays if h.event_type == "vigil" and in_window(h) and not_skipped(h)]
    vigil = resolve_tier_winner(vigil_candidates, light_name, config)
    if vigil:
        return [NightSegment(_to_segment_event(vigil), color_start_h, color_end_h)]

    awares = [h for h in holidays if h.event_type == "awareness" and in_window(h) and not_skipped(h)]
    if tonight_pick:
        # Before the holidays: picking a season on a holiday's night (Advent
        # on Christmas Eve) has to show the season. Sacred and vigil nights
        # above still come first.
        picked = next((h for h in awares if h.name == tonight_pick), None)
        if picked:
            return [NightSegment(_to_segment_event(picked), color_start_h, color_end_h, is_pick=True)]

    holiday_candidates = [
        h for h in holidays
        if h.event_type in ("holiday", "pagan_solstice") and in_window(h) and not_skipped(h)
    ]
    holiday = resolve_tier_winner(holiday_candidates, light_name, config)
    if holiday:
        return [NightSegment(_to_segment_event(holiday), color_start_h, color_end_h)]

    if not awares:
        return [_default_segment(color_start_h, color_end_h)]

    total_h = max(color_end_h - color_start_h, 0)
    per_h = total_h / len(awares) if awares else total_h
    return [
        NightSegment(_to_segment_event(h), color_start_h + i * per_h, color_start_h + (i + 1) * per_h)
        for i, h in enumerate(awares)
    ]


def get_current_segment(segments: list[NightSegment], now_hour: float) -> NightSegment | None:
    """Which of tonight's segments is active right now?

    Ports getCurrentSegment() from v1. Falls back to the first
    segment if none match (e.g. now_hour is before the window starts or
    after the last segment ends) -- get_night_segments() always returns at
    least one segment, so this only returns None for an empty list.
    """
    for segment in segments:
        if segment.start_hour <= now_hour < segment.end_hour:
            return segment
    return segments[0] if segments else None


def get_desired_fire_key(
    now: datetime,
    light: LightConfig,
    segments: list[NightSegment],
    sunset_hour: float | None,
) -> str:
    """What SHOULD be happening right now for this light?

    Ports getDesiredFireKey() from v1. Returns one of:
    'off' | 'warmwhite' | f'event:{name}' | 'default' | 'warmup' | 'pre' |
    'sunset_fade'. 'warmup' and 'pre' mean "do nothing" -- an existing
    sunset/sunrise automation is assumed to handle that phase, matching v1.

    'sunset_fade' is the one key here NOT ported from v1 -- v1 only ever
    displayed informational timing about an assumed *external* automation
    (v1's fadeInBefore/"HA Fade-In Starts"), it never fired
    anything for that phase itself. This is the real, opt-in replacement:
    when light.sunset_fade_enabled, the window from
    (sunset - sunset_fade_offset_min) through color_start_h -- which is
    WIDER than the old 'warmup' window, since 'warmup' only ever started
    AT sunset -- becomes this one real key instead of 'warmup', for that
    light's entire pre-colors phase. The disabled branch below is left
    byte-for-byte identical to the original two lines so a light that
    never opts in fires exactly as it always has.

    Deliberately uses its own fallback (20.0) when sunset_hour is None,
    NOT get_night_segments' fallback (the current hour) -- that mismatch
    exists in v1 itself (getDesiredFireKey and getNightSegments read
    different sunsetH defaults), so it's preserved here rather than
    quietly unified.
    """
    now_hour = now.hour + now.minute / 60
    cfg_end = resolve_cfg_end_hour(light)
    approx_sunset_h = sunset_hour if sunset_hour is not None else 20.0
    color_start_h = resolve_color_start_hour(light, approx_sunset_h)
    ww_h = None
    if light.warmwhite_enabled and light.warmwhite_time:
        ww_h = _parse_hour(light.warmwhite_time)

    if now_hour >= cfg_end:
        return "off"
    if ww_h is not None and now_hour >= ww_h:
        # A custom event may deliberately run past Warm White (never past
        # Lights Off). Strict coverage only -- get_current_segment's
        # first-segment fallback would wrongly keep a built-in lit here.
        # When an event was split into two pieces, fire.py's by-name lookup
        # finds the first piece, so color-cycle elapsed time counts from
        # it; harmless, left as-is.
        covering = next(
            (s for s in segments if s.start_hour <= now_hour < s.end_hour), None
        )
        if covering is not None and covering.is_custom:
            return f"event:{covering.event.name}"
        return "warmwhite"
    if now_hour >= color_start_h:
        current = get_current_segment(segments, now_hour)
        return f"event:{current.event.name}" if current else "default"

    if light.sunset_fade_enabled:
        fade_start_h = approx_sunset_h - light.sunset_fade_offset_min / 60
        if now_hour >= fade_start_h:
            return "sunset_fade"
        return "pre"

    if now_hour >= approx_sunset_h:
        return "warmup"
    return "pre"
