"""Custom events in the scheduling engine: date matching, window clamping,
the override/with/fallback layout rules, custom-vs-custom resolution, and
the past-Warm-White fire key."""

from __future__ import annotations

from dataclasses import replace
from datetime import date, datetime

import pytest

from scheduling.engine import (
    LightConfig,
    ScheduleConfig,
    custom_event_active_on,
    get_desired_fire_key,
    get_night_segments,
    get_upcoming_events,
)
from scheduling.models import CustomEvent, HolidayEvent

# color start 18:00 (sunset), Warm White 22:00, Lights Off 23:00
LIGHT = LightConfig(name="Porch", end_type="time", end_time="23:00", warmwhite_enabled=True, warmwhite_time="22:00")
SUNSET = 18.0
NOW = datetime(2026, 11, 10, 19, 0)

AWARE_A = HolidayEvent(11, 1, 30, "Awareness A", "awareness", "💙", ("#111111",), "awareness")
AWARE_B = HolidayEvent(11, 1, 30, "Awareness B", "awareness", "💚", ("#222222",), "awareness")
SACRED = HolidayEvent(11, 10, 10, "Some Sacred Day", "military", "🎂", ("#FF2400",), "sacred")
HOLIDAY = HolidayEvent(11, 10, 10, "Some Holiday", "federal", "🎆", ("#000000",), "holiday")


def ev(name: str = "Game Night", **kwargs) -> CustomEvent:
    fields = {
        "id": name.lower().replace(" ", "_"),
        "name": name,
        "colors": ("#123456",),
        "start_month": 11,
        "start_day": 10,
        "end_month": 11,
        "end_day": 10,
    }
    fields.update(kwargs)
    return CustomEvent(**fields)


def segments_for(holidays, *customs, now=NOW, light=LIGHT, **config_kwargs):
    config = ScheduleConfig(
        categories={"personal": True}, custom_events=tuple(customs), **config_kwargs
    )
    return get_night_segments(now, light, config, holidays, sunset_hour=SUNSET)


def layout(segments):
    return [(s.event.name, pytest.approx(s.start_hour), pytest.approx(s.end_hour)) for s in segments]


# ── override ─────────────────────────────────────────────────────────────────


def test_override_full_window_suppresses_sacred():
    segments = segments_for([SACRED], ev(mode="override"))
    assert layout(segments) == [("Game Night", 18.0, 22.0)]
    assert segments[0].is_custom is True
    assert not any(s.is_sacred for s in segments)


def test_override_warm_partial_window_fills_rest_with_default_and_no_builtins():
    segments = segments_for([AWARE_A, AWARE_B], ev(mode="override", start_time="19:00", end_time="20:00"))
    assert layout(segments) == [
        ("Default", 18.0, 19.0),
        ("Game Night", 19.0, 20.0),
        ("Default", 20.0, 22.0),
    ]


def test_override_normal_cuts_builtins_without_resplitting():
    custom = ev(mode="override", override_fill="normal", start_time="19:00", end_time="20:00")
    normal = segments_for([AWARE_A, AWARE_B], custom)
    # Normal night is A 18-20, B 20-22; the event is cut in, nothing moves.
    assert layout(normal) == [
        ("Awareness A", 18.0, 19.0),
        ("Game Night", 19.0, 20.0),
        ("Awareness B", 20.0, 22.0),
    ]
    shared = segments_for([AWARE_A, AWARE_B], replace(custom, mode="with"))
    assert layout(shared) != layout(normal)


def test_override_normal_on_sacred_night_keeps_sacred_outside_the_window():
    segments = segments_for(
        [SACRED], ev(mode="override", override_fill="normal", start_time="19:00", end_time="20:00")
    )
    assert layout(segments) == [
        ("Some Sacred Day", 18.0, 19.0),
        ("Game Night", 19.0, 20.0),
        ("Some Sacred Day", 20.0, 25.0),
    ]
    assert [s.is_sacred for s in segments] == [True, False, True]


def test_highest_priority_override_decides_the_fill():
    winner = ev("Movie Night", mode="override", override_fill="normal", priority=1, start_time="19:00", end_time="20:00")
    loser = ev("Game Night", mode="override", override_fill="warm", priority=2, start_time="20:30", end_time="21:00")
    segments = segments_for([AWARE_A, AWARE_B], loser, winner)
    names = [s.event.name for s in segments]
    assert "Default" not in names
    assert layout(segments) == [
        ("Awareness A", 18.0, 19.0),
        ("Movie Night", 19.0, 20.0),
        ("Awareness B", 20.0, 20.5),
        ("Game Night", 20.5, 21.0),
        ("Awareness B", 21.0, 22.0),
    ]


# ── with ─────────────────────────────────────────────────────────────────────


def test_with_resplits_awareness_equally_around_the_window():
    segments = segments_for([AWARE_A, AWARE_B], ev(mode="with", start_time="19:00", end_time="20:00"))
    # 3h of free time, 1.5h each; A straddles the custom window.
    assert layout(segments) == [
        ("Awareness A", 18.0, 19.0),
        ("Game Night", 19.0, 20.0),
        ("Awareness A", 20.0, 20.5),
        ("Awareness B", 20.5, 22.0),
    ]


def test_with_single_holiday_fills_all_free_time():
    segments = segments_for([HOLIDAY], ev(mode="with", start_time="19:00", end_time="20:00"))
    assert layout(segments) == [
        ("Some Holiday", 18.0, 19.0),
        ("Game Night", 19.0, 20.0),
        ("Some Holiday", 20.0, 22.0),
    ]


def test_with_keeps_pick_flag_on_every_piece():
    segments = segments_for(
        [AWARE_A, AWARE_B], ev(mode="with", start_time="19:00", end_time="20:00"),
        tonight_pick={"Porch": "Awareness B"},
    )
    assert [(s.event.name, s.is_pick) for s in segments] == [
        ("Awareness B", True), ("Game Night", False), ("Awareness B", True),
    ]


# ── fallback ─────────────────────────────────────────────────────────────────


def test_fallback_runs_on_an_empty_night():
    segments = segments_for([], ev(start_time="19:00", end_time="20:00"))
    assert layout(segments) == [
        ("Default", 18.0, 19.0),
        ("Game Night", 19.0, 20.0),
        ("Default", 20.0, 22.0),
    ]


def test_fallback_suppressed_when_any_builtin_is_active():
    plain = segments_for([AWARE_A])
    assert segments_for([AWARE_A], ev()) == plain
    assert segments_for([HOLIDAY], ev()) == segments_for([HOLIDAY])


def test_fallback_runs_when_every_builtin_is_skipped_tonight():
    segments = segments_for(
        [AWARE_A, AWARE_B], ev(), tonight_skips=frozenset({"Awareness A", "Awareness B"})
    )
    assert layout(segments) == [("Game Night", 18.0, 22.0)]


# ── custom vs custom ─────────────────────────────────────────────────────────


def test_priority_winner_takes_the_overlap():
    first = ev("Game Night", mode="with", priority=5, start_time="19:00", end_time="20:30")
    second = ev("Movie Night", mode="with", priority=1, start_time="20:00", end_time="21:00")
    names = [(s.event.name, s.start_hour, s.end_hour) for s in segments_for([], first, second) if s.is_custom]
    assert names == [("Game Night", 19.0, 20.0), ("Movie Night", 20.0, 21.0)]


def test_priority_tie_goes_to_the_shorter_date_span():
    one_night = ev("Game Night", mode="with", start_time="19:00", end_time="20:30")
    whole_month = ev(
        "Movie Night", mode="with", start_time="20:00", end_time="21:00", start_day=1, end_day=30
    )
    customs = [s for s in segments_for([], whole_month, one_night) if s.is_custom]
    assert [(s.event.name, s.start_hour, s.end_hour) for s in customs] == [
        ("Game Night", 19.0, 20.5), ("Movie Night", 20.5, 21.0),
    ]


def test_full_tie_goes_to_list_order():
    first = ev("Game Night", mode="with", start_time="19:00", end_time="21:00")
    second = ev("Movie Night", mode="with", start_time="20:00", end_time="21:00")
    customs = [s for s in segments_for([], first, second) if s.is_custom]
    assert [s.event.name for s in customs] == ["Game Night"]


# ── date matching ────────────────────────────────────────────────────────────


def test_yearly_wrap_spans_the_year_end():
    winter = ev(start_month=12, start_day=20, end_month=1, end_day=5)
    assert custom_event_active_on(winter, date(2026, 12, 31))
    assert custom_event_active_on(winter, date(2027, 1, 3))
    assert not custom_event_active_on(winter, date(2027, 1, 6))
    assert not custom_event_active_on(winter, date(2026, 12, 19))


def test_feb_29_yearly_falls_back_to_feb_28_in_non_leap_years():
    leap_day = ev(start_month=2, start_day=29, end_month=2, end_day=29)
    assert custom_event_active_on(leap_day, date(2027, 2, 28))
    assert custom_event_active_on(leap_day, date(2028, 2, 29))
    assert not custom_event_active_on(leap_day, date(2028, 2, 28))


def test_once_only_matches_its_own_year():
    one_time = ev(repeat="once", year=2026)
    assert custom_event_active_on(one_time, date(2026, 11, 10))
    assert not custom_event_active_on(one_time, date(2027, 11, 10))


def test_once_wrapping_the_year_end_matches_the_next_january():
    one_time = ev(repeat="once", year=2026, start_month=12, start_day=30, end_month=1, end_day=2)
    assert custom_event_active_on(one_time, date(2027, 1, 1))
    assert not custom_event_active_on(one_time, date(2026, 1, 1))
    assert not custom_event_active_on(one_time, date(2027, 12, 31))


# ── window clamping ──────────────────────────────────────────────────────────


def test_start_before_sunset_clamps_to_color_start():
    segments = segments_for([], ev(start_time="17:00", end_time="19:00"))
    assert layout([s for s in segments if s.is_custom]) == [("Game Night", 18.0, 19.0)]


def test_end_after_lights_off_clamps_to_lights_off():
    segments = segments_for([], ev(start_time="21:00", end_time="23:30"))
    assert layout([s for s in segments if s.is_custom]) == [("Game Night", 21.0, 23.0)]


def test_empty_window_neither_runs_nor_suppresses_builtins():
    # Starts after the light's Warm White with no end_time -> ends at Warm
    # White -> empty once clamped.
    empty = ev(mode="override", start_time="22:30")
    assert segments_for([AWARE_A, AWARE_B], empty) == segments_for([AWARE_A, AWARE_B])


def test_times_with_seconds_parse_like_plain_times():
    with_seconds = segments_for([], ev(start_time="19:00:00", end_time="20:00:00"))
    plain = segments_for([], ev(start_time="19:00", end_time="20:00"))
    assert with_seconds == plain


# ── per light / category ─────────────────────────────────────────────────────


def test_applies_to_respects_all_lights_and_the_listed_lights():
    assert ev().applies_to("light.front_porch")
    listed = ev(all_lights=False, lights=("light.front_porch",))
    assert listed.applies_to("light.front_porch")
    assert not listed.applies_to("light.back_yard")
    assert not ev(all_lights=False, lights=()).applies_to("light.front_porch")


def test_category_off_ignores_custom_events():
    config = ScheduleConfig(categories={"personal": False}, custom_events=(ev(mode="override"),))
    segments = get_night_segments(NOW, LIGHT, config, [AWARE_A], sunset_hour=SUNSET)
    assert [s.event.name for s in segments] == ["Awareness A"]


def test_permanently_skipped_custom_event_does_not_run():
    segments = segments_for([], ev(mode="override"), skipped_events=frozenset({"Game Night"}))
    assert [s.event.name for s in segments] == ["Default"]


# ── fire key ─────────────────────────────────────────────────────────────────


def _key_at(hour: int, minute: int, holidays, *customs) -> str:
    now = datetime(2026, 11, 10, hour, minute)
    segments = segments_for(holidays, *customs, now=now)
    return get_desired_fire_key(now, LIGHT, segments, SUNSET)


def test_custom_segment_past_warm_white_keeps_its_event_key():
    late = ev(mode="with", start_time="21:00", end_time="22:30")
    assert _key_at(22, 15, [AWARE_A], late) == "event:Game Night"
    assert _key_at(22, 45, [AWARE_A], late) == "warmwhite"


def test_builtin_never_holds_past_warm_white():
    assert _key_at(22, 15, [AWARE_A]) == "warmwhite"
    assert _key_at(22, 15, [SACRED]) == "warmwhite"


def test_off_still_wins_at_lights_off():
    late = ev(mode="with", start_time="21:00", end_time="23:00")
    assert _key_at(23, 0, [AWARE_A], late) == "off"


# ── upcoming events ──────────────────────────────────────────────────────────


def test_upcoming_includes_custom_fields():
    custom = ev(mode="override", override_fill="normal", priority=2, all_lights=False,
                lights=("light.front_porch",), start_time="19:00", end_time="20:00")
    events = get_upcoming_events(datetime(2026, 11, 10), [], custom_events=(custom,))
    assert len(events) == 1
    event = events[0]
    assert (event.custom_id, event.mode, event.override_fill, event.priority) == (
        "game_night", "override", "normal", 2,
    )
    assert (event.all_lights, event.lights) == (False, ("light.front_porch",))
    assert (event.start_time, event.end_time) == ("19:00", "20:00")
    assert event.category == "personal"


def test_upcoming_wrapping_range_appears_every_night():
    winter = ev(start_month=12, start_day=30, end_month=1, end_day=2)
    events = get_upcoming_events(datetime(2026, 12, 28), [], custom_events=(winter,))
    assert [e.date for e in events] == [
        date(2026, 12, 30), date(2026, 12, 31), date(2027, 1, 1), date(2027, 1, 2),
    ]
    assert all(e.is_personal_range for e in events)
