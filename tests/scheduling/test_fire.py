"""Tests for build_fire_command (the command half of fireScheduledCommand)."""

from __future__ import annotations

from datetime import datetime

from scheduling.engine import LightConfig
from scheduling.fire import build_fire_command, event_color_index
from scheduling.models import NightSegment, SegmentEvent

NOW = datetime(2026, 7, 23, 20, 30, 0)
LIGHT = LightConfig(name="Porch", fade_in=30, fade_out=120)


def test_off_key_turns_off_with_fade_out_transition():
    cmd = build_fire_command("off", LIGHT, [], NOW)
    assert cmd.domain == "light"
    assert cmd.service == "turn_off"
    assert cmd.service_data == {"transition": 120}


def test_warmwhite_key_uses_kelvin_default_when_no_color_or_kelvin_configured():
    cmd = build_fire_command("warmwhite", LIGHT, [], NOW)
    assert cmd.service == "turn_on"
    # Default Warm White is 2700K
    assert cmd.service_data["color_temp_kelvin"] == 2700
    assert cmd.service_data["brightness"] == 255
    assert cmd.service_data["transition"] == 30  # max(fade_in=30, 30)


def test_warmwhite_uses_the_lights_own_kelvin_and_brightness():
    light = LightConfig(
        name="Porch", fade_in=30, warmwhite_kelvin=2200, warmwhite_brightness_pct=20
    )
    cmd = build_fire_command("warmwhite", light, [], NOW)
    assert cmd.service_data["color_temp_kelvin"] == 2200
    assert cmd.service_data["brightness"] == 51  # 20% of 255


def test_warmwhite_brightness_never_rounds_down_to_off():
    light = LightConfig(name="Porch", warmwhite_brightness_pct=0)  # 0 = unset -> 100%
    assert build_fire_command("warmwhite", light, [], NOW).service_data["brightness"] == 255
    light = LightConfig(name="Porch", warmwhite_brightness_pct=1)
    assert build_fire_command("warmwhite", light, [], NOW).service_data["brightness"] >= 1


def test_warmwhite_brightness_only_dims_the_overnight_warm_white():
    """The sunset fade-in still ramps to full brightness; the setting is for
    the all-night safety light after the cutoff."""
    light = LightConfig(name="Porch", warmwhite_kelvin=2200, warmwhite_brightness_pct=20)
    cmd = build_fire_command("sunset_fade", light, [], NOW)
    assert cmd.service_data["color_temp_kelvin"] == 2200
    assert cmd.service_data["brightness"] == 255


def test_warmwhite_key_prefers_explicit_color_over_kelvin():
    light = LightConfig(name="Porch", fade_in=30, warmwhite_color="#FF0000")
    cmd = build_fire_command("warmwhite", light, [], NOW)
    assert cmd.service_data["rgb_color"] == [255, 0, 0]
    assert "color_temp_kelvin" not in cmd.service_data


def test_warmwhite_transition_is_at_least_30_even_if_fade_in_is_shorter():
    light = LightConfig(name="Porch", fade_in=5)
    cmd = build_fire_command("warmwhite", light, [], NOW)
    assert cmd.service_data["transition"] == 30


def test_sunset_fade_key_uses_kelvin_default_when_no_color_or_kelvin_configured():
    light = LightConfig(name="Porch", sunset_fade_duration_sec=2700)
    cmd = build_fire_command("sunset_fade", light, [], NOW)
    assert cmd.service == "turn_on"
    assert cmd.service_data["color_temp_kelvin"] == 2700
    assert cmd.service_data["brightness"] == 255
    assert cmd.service_data["transition"] == 2700


def test_sunset_fade_key_prefers_explicit_color_over_kelvin():
    light = LightConfig(name="Porch", warmwhite_color="#FF0000", sunset_fade_duration_sec=1800)
    cmd = build_fire_command("sunset_fade", light, [], NOW)
    assert cmd.service_data["rgb_color"] == [255, 0, 0]
    assert "color_temp_kelvin" not in cmd.service_data


def test_sunset_fade_transition_uses_the_configured_duration_not_fade_in():
    light = LightConfig(name="Porch", fade_in=15, sunset_fade_duration_sec=900)
    cmd = build_fire_command("sunset_fade", light, [], NOW)
    assert cmd.service_data["transition"] == 900  # not fade_in's 15, and not warmwhite's max(fade_in, 30)


def test_event_key_single_color_no_cycling():
    segment = NightSegment(
        SegmentEvent("Halloween", ("#FF5000",), "holiday", "🎃"), 18.0, 22.0
    )
    cmd = build_fire_command("event:Halloween", LIGHT, [segment], NOW)
    assert cmd.service == "turn_on"
    assert cmd.service_data["rgb_color"] == [255, 80, 0]
    assert cmd.service_data["brightness"] == 255
    assert cmd.service_data["transition"] == 30


def test_event_key_multi_color_picks_index_from_elapsed_time():
    # Segment started at 20:00, now is 20:01:30 -> 90s elapsed
    # -> colorIdx = floor(90/60) % 3 = 1 % 3 = 1
    # (deliberately not exactly 60s: 1/60*3600 can round to 59.999... in
    # float, which would flake this test at the boundary -- not a bug in
    # build_fire_command, just bad test data if left exactly on the edge)
    segment = NightSegment(
        SegmentEvent("Pride Month", ("#FF0000", "#00FF00", "#0000FF"), "awareness", "🏳️‍🌈"),
        20.0,
        23.0,
    )
    now = datetime(2026, 7, 23, 20, 1, 30)
    cmd = build_fire_command("event:Pride Month", LIGHT, [segment], now)
    assert cmd.service_data["rgb_color"] == [0, 255, 0]  # index 1


def test_event_key_missing_segment_returns_none():
    assert build_fire_command("event:Nonexistent", LIGHT, [], NOW) is None


def test_default_key_uses_dimmer_warm_white():
    cmd = build_fire_command("default", LIGHT, [], NOW)
    assert cmd.service_data["color_temp_kelvin"] == 2700
    assert cmd.service_data["brightness"] == 200


def test_warmup_and_pre_keys_return_none():
    assert build_fire_command("warmup", LIGHT, [], NOW) is None
    assert build_fire_command("pre", LIGHT, [], NOW) is None


# ── event_color_index: shared by the fire path and the sensor ───────────

THREE = NightSegment(SegmentEvent("Three", ("#110000", "#002200", "#000033"), "awareness", "💙"), 20.0, 22.0)


def test_event_color_index_steps_once_a_minute_and_wraps():
    assert event_color_index("Three", [THREE], datetime(2026, 7, 23, 20, 0, 30)) == 0
    assert event_color_index("Three", [THREE], datetime(2026, 7, 23, 20, 1, 30)) == 1
    assert event_color_index("Three", [THREE], datetime(2026, 7, 23, 20, 2, 30)) == 2
    assert event_color_index("Three", [THREE], datetime(2026, 7, 23, 20, 3, 30)) == 0


def test_event_color_index_matches_the_color_build_fire_command_sends():
    for minute in range(6):
        now = datetime(2026, 7, 23, 20, minute, 30)
        command = build_fire_command("event:Three", LIGHT, [THREE], now)
        index = event_color_index("Three", [THREE], now)
        h = THREE.event.colors[index].lstrip("#")
        assert command.service_data["rgb_color"] == [int(h[i : i + 2], 16) for i in (0, 2, 4)]


def test_event_color_index_single_color_and_unknown_name():
    one = NightSegment(SegmentEvent("One", ("#123456",), "holiday", "🎆"), 20.0, 22.0)
    assert event_color_index("One", [one], datetime(2026, 7, 23, 21, 7, 0)) == 0
    assert event_color_index("Missing", [one], NOW) is None
