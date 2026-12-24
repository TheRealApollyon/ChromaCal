"""Adapts a ChromaCal config entry's plain dicts into this package's
dataclasses. Pure Python, zero Home Assistant imports.

Deliberately uses the light-config dict's literal string keys ("name",
"end_type", etc.) rather than importing const.py's CONF_* aliases for them:
const.py lives one level up in custom_components/chromacal/, and reaching it
would need a `..const` relative import — which breaks the "scheduling/ is
importable as its own top-level package" trick tests/scheduling/ relies on
to stay Docker-free (see pytest.ini's pythonpath entry). These keys are
config_flow.py's own CONF_* values; keep them in sync if those ever change.
"""

from __future__ import annotations

from typing import Any

from .engine import WARMWHITE_DEFAULT_KELVIN, LightConfig, ScheduleConfig
from .models import CustomEvent

# Bounds for a stored Warm White setting. Anything outside them (or not a
# number) falls back to the default instead of sending a bulb something odd:
# the form only offers valid values, so this only guards hand-edited or
# corrupted storage.
_KELVIN_RANGE = (1500, 6500)
_BRIGHTNESS_PCT_RANGE = (1, 100)
_COLOR_START_RANGE = (1, 6)


def _int_in_range(value: Any, bounds: tuple[int, int], default: int) -> int:
    try:
        number = int(value)
    except (TypeError, ValueError):
        return default
    low, high = bounds
    return number if low <= number <= high else default


def _color_sets(value: Any) -> tuple[tuple[str, ...], ...]:
    """Saved color sets, or () (all together) if they aren't usable."""
    if not isinstance(value, (list, tuple)):
        return ()
    sets = tuple(
        tuple(e for e in lights if isinstance(e, str) and e.startswith("light."))
        for lights in value
        if isinstance(lights, (list, tuple))
    )
    return sets if len(sets) > 1 else ()


def build_schedule_config(
    region: str,
    categories: dict[str, bool],
    *,
    pagan_extended_nights: bool = False,
    skipped_events: frozenset[str] = frozenset(),
    tonight_skips: frozenset[str] = frozenset(),
    collision_preferences: dict[str, str] | None = None,
    tonight_pick: dict[str, str] | None = None,
    color_overrides: dict[str, tuple[str, ...]] | None = None,
    custom_events: tuple[CustomEvent, ...] = (),
) -> ScheduleConfig:
    """Build a ScheduleConfig from a config entry's stored region/categories.

    The keyword-only extras (skips, collision preferences, tonight's pick,
    color overrides) come from the coordinator's runtime state rather than
    the config entry, so they default to empty here.
    """
    return ScheduleConfig(
        region=region,
        categories=dict(categories),
        pagan_extended_nights=pagan_extended_nights,
        skipped_events=frozenset(skipped_events),
        tonight_skips=frozenset(tonight_skips),
        collision_preferences=dict(collision_preferences or {}),
        tonight_pick=dict(tonight_pick or {}),
        color_overrides=dict(color_overrides or {}),
        custom_events=tuple(custom_events),
    )


def build_light_config(light_data: dict[str, Any]) -> LightConfig:
    """Build a LightConfig from one entry in a config entry's `lights` list.

    start_offset and warmwhite_color aren't collected by the setup form,
    so they default rather than reading config keys that don't exist.
    warmwhite_kelvin/warmwhite_brightness are (2.14.2+); lights saved
    before then don't have them and get the old behavior (2700K, 100%). fade_in/fade_out ARE collected by the wizard and read
    here for real.
    """
    return LightConfig(
        name=light_data.get("name", ""),
        start_type=light_data.get("start_type", "sunset"),
        start_time=light_data.get("start_time"),
        end_type=light_data.get("end_type", "time"),
        end_time=light_data.get("end_time"),
        start_offset=0,
        warmwhite_enabled=light_data.get("warmwhite_enabled", True),
        warmwhite_time=light_data.get("warmwhite_time"),
        warmwhite_kelvin=_int_in_range(
            light_data.get("warmwhite_kelvin"), _KELVIN_RANGE, WARMWHITE_DEFAULT_KELVIN
        ),
        warmwhite_brightness_pct=_int_in_range(
            light_data.get("warmwhite_brightness"), _BRIGHTNESS_PCT_RANGE, 100
        ),
        fade_in=light_data.get("fade_in", 30),
        fade_out=light_data.get("fade_out", 120),
        verify_enabled=light_data.get("verify_enabled", True),
        verify_retry_count=light_data.get("verify_retry_count", 2),
        verify_check_delay=light_data.get("verify_check_delay", 180),
        verify_off_enabled=light_data.get("verify_off_enabled", False),
        verify_off_notify_service=light_data.get("verify_off_notify_service", ""),
        verify_off_notify_on_success=light_data.get("verify_off_notify_on_success", True),
        sunset_fade_enabled=light_data.get("sunset_fade_enabled", False),
        sunset_fade_offset_min=light_data.get("sunset_fade_offset_min", 30),
        sunset_fade_duration_sec=light_data.get("sunset_fade_duration_sec", 2700),
        color_offset=_int_in_range(light_data.get("color_start"), _COLOR_START_RANGE, 1) - 1,
        color_sets=_color_sets(light_data.get("color_sets")),
    )
