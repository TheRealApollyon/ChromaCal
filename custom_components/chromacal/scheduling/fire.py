"""Ports the command-construction half of fireScheduledCommand() from
v1 -- what service call SHOULD fire for a given desired-state
key. The actual hass.services.async_call() happens in the coordinator;
everything here is pure and testable without Home Assistant.

Not ported: applyIntensity()'s saturation/brightness adjustment. No config
flow collects CFG.lightingStyle or a per-light intensityOverride yet, so
v1's real-world effective value is always 'balanced' (satMul=1, briMul=1,
a no-op) -- skipping it here produces identical output to porting it and
always hitting that no-op branch. Add it when that config surface exists.

Ongoing multi-color cycling: v1 got that from its bridge/Blueprint pub-sub
path, not from repeated fireScheduledCommand calls (that function only ever
fired once per key transition). This module's build_fire_command() still
only computes one color-index snapshot per call; the ~60s re-check that
detects "has the index advanced" and re-invokes this to get the next color
lives in coordinator.py's async_recheck_color_cycle(), not here.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from typing import Any

from .engine import WARMWHITE_DEFAULT_KELVIN, LightConfig
from .models import NightSegment


@dataclass(frozen=True)
class FireCommand:
    """A service call to make: domain.service(entity_id=..., **service_data)."""

    domain: str
    service: str
    service_data: dict[str, Any]


def hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    """Public (not fire.py-private) -- coordinator.py's Quick Controls
    actions (Color Override, Test Tonight's Color) need the exact same
    "#RRGGBB" -> (r, g, b) conversion for colors that never flow through
    build_fire_command() at all."""
    h = hex_color.lstrip("#")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def warmwhite_brightness_0_255(light: LightConfig) -> int:
    """The light's Warm White brightness setting (percent) on HA's 0-255
    `brightness` scale. Never 0: that would mean "off" to some bulbs."""
    pct = light.warmwhite_brightness_pct or 100
    return max(1, min(255, round(255 * pct / 100)))


def event_color_index(
    event_name: str, segments: list[NightSegment], now: datetime
) -> int | None:
    """Which of an 'event:<name>' segment's colors is live at `now` --
    the single source of truth for both build_fire_command() and the
    schedule sensor's active_color_index, so the two can't drift. None if
    no segment has that name. Looked up by name (first match), exactly
    as the fire path does."""
    segment = next((s for s in segments if s.event.name == event_name), None)
    if segment is None:
        return None
    count = len(segment.event.colors) or 1
    if count == 1:
        return 0
    now_hour = now.hour + now.minute / 60 + now.second / 3600
    elapsed_sec = max(0.0, (now_hour - segment.start_hour) * 3600)
    return int(elapsed_sec // 60) % count


def build_fire_command(
    key: str, light: LightConfig, segments: list[NightSegment], now: datetime
) -> FireCommand | None:
    """What service call corresponds to desired-state `key`?

    Returns None for 'warmup'/'pre' (do nothing, matching v1) and for an
    'event:X' key whose segment can't be found (defensive, mirrors v1's
    early return there).
    """
    fade_in = light.fade_in or 30
    fade_out = light.fade_out or 120

    if key == "off":
        return FireCommand("light", "turn_off", {"transition": fade_out})

    if key == "warmwhite":
        if light.warmwhite_color:
            r, g, b = hex_to_rgb(light.warmwhite_color)
            color_data: dict[str, Any] = {"rgb_color": [r, g, b]}
        else:
            kelvin = (light.warmwhite_kelvin or WARMWHITE_DEFAULT_KELVIN)
            color_data = {"color_temp_kelvin": kelvin}
        return FireCommand(
            "light",
            "turn_on",
            {
                **color_data,
                "brightness": warmwhite_brightness_0_255(light),
                "transition": max(fade_in, 30),
            },
        )

    if key == "sunset_fade":
        # Same color/kelvin resolution as 'warmwhite' -- a single turn_on
        # with a long transition is the whole "ramp", the same way
        # fade_out's transition:120 already does a gradual dim-out
        # elsewhere in this module. No new recheck-loop machinery needed
        # (see this module's own docstring on why color-cycling DID need
        # one and a plain transition never does).
        if light.warmwhite_color:
            r, g, b = hex_to_rgb(light.warmwhite_color)
            color_data = {"rgb_color": [r, g, b]}
        else:
            kelvin = (light.warmwhite_kelvin or WARMWHITE_DEFAULT_KELVIN)
            color_data = {"color_temp_kelvin": kelvin}
        return FireCommand(
            "light",
            "turn_on",
            {**color_data, "brightness": 255, "transition": light.sunset_fade_duration_sec},
        )

    if key.startswith("event:"):
        event_name = key[len("event:") :]
        segment = next((s for s in segments if s.event.name == event_name), None)
        if segment is None:
            return None
        colors = segment.event.colors or ("#FFC97A",)
        # Elapsed-time-based color index: stateless, matches v1, but only
        # ever evaluated once per key transition here -- see module
        # docstring on why this doesn't yet produce ongoing cycling.
        color_idx = event_color_index(event_name, segments, now) or 0
        r, g, b = hex_to_rgb(colors[color_idx])
        return FireCommand(
            "light",
            "turn_on",
            {"rgb_color": [r, g, b], "brightness": 255, "transition": fade_in},
        )

    if key == "default":
        kelvin = (light.warmwhite_kelvin or WARMWHITE_DEFAULT_KELVIN)
        return FireCommand(
            "light",
            "turn_on",
            {"color_temp_kelvin": kelvin, "brightness": 200, "transition": fade_in},
        )

    return None  # 'warmup' and 'pre': do nothing
