"""Download diagnostics: a file someone can attach to a public bug report.

Everything here is an allow list: only what is named below goes in, so a
setting added later stays out until someone decides it's safe to share.

Left out on purpose, because removing names alone isn't enough:
- Sunset, and every time that follows from it (schedule windows, when a
  light was last checked, when an override ends). Sunset plus the date
  narrows down where a home is.
- Dates of custom events, including in the upcoming list. A hidden name
  next to a real date still gives away a birthday.

Nothing is sent anywhere; Home Assistant saves the file and the user decides
whether to share it. Home Assistant adds its own system details to the file,
including the time zone, which ChromaCal can't change.
"""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration

from .const import (
    CONF_END_TIME,
    CONF_END_TYPE,
    CONF_ENTITY,
    CONF_FADE_IN,
    CONF_FADE_OUT,
    CONF_START_TIME,
    CONF_START_TYPE,
    CONF_SUNSET_FADE_DURATION_SEC,
    CONF_SUNSET_FADE_ENABLED,
    CONF_SUNSET_FADE_OFFSET_MIN,
    CONF_VERIFY_CHECK_DELAY,
    CONF_VERIFY_ENABLED,
    CONF_VERIFY_OFF_ENABLED,
    CONF_VERIFY_OFF_NOTIFY_ON_SUCCESS,
    CONF_VERIFY_OFF_NOTIFY_SERVICE,
    CONF_VERIFY_RETRY_COUNT,
    CONF_WARMWHITE_BRIGHTNESS,
    CONF_WARMWHITE_ENABLED,
    CONF_WARMWHITE_KELVIN,
    CONF_WARMWHITE_TIME,
    DOMAIN,
)
from .coordinator import ChromaCalCoordinator

REDACTED = "**REDACTED**"

# The only per-light settings that go in the file. Add one here only if a
# stranger could read it without learning who or where someone is.
_SHARED_LIGHT_SETTINGS = (
    CONF_START_TYPE,
    CONF_START_TIME,
    CONF_END_TYPE,
    CONF_END_TIME,
    CONF_FADE_IN,
    CONF_FADE_OUT,
    CONF_WARMWHITE_ENABLED,
    CONF_WARMWHITE_TIME,
    CONF_WARMWHITE_KELVIN,
    CONF_WARMWHITE_BRIGHTNESS,
    CONF_SUNSET_FADE_ENABLED,
    CONF_SUNSET_FADE_OFFSET_MIN,
    CONF_SUNSET_FADE_DURATION_SEC,
    CONF_VERIFY_ENABLED,
    CONF_VERIFY_RETRY_COUNT,
    CONF_VERIFY_CHECK_DELAY,
    CONF_VERIFY_OFF_ENABLED,
    CONF_VERIFY_OFF_NOTIFY_ON_SUCCESS,
)

# The parts of a light's own state that explain what it's doing.
_LIGHT_STATE_KEYS = (
    "color_mode",
    "supported_color_modes",
    "rgb_color",
    "xy_color",
    "color_temp_kelvin",
    "brightness",
)


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ConfigEntry[ChromaCalCoordinator]
) -> dict[str, Any]:
    coordinator = entry.runtime_data
    integration = await async_get_integration(hass, DOMAIN)
    # Names can clash after a region change; the custom event stays private.
    public_names = set(coordinator.get_all_event_names()) - {
        event.name for event in coordinator.custom_events
    }

    light_ids = {
        light.get(CONF_ENTITY, ""): f"light_{index}"
        for index, light in enumerate(coordinator.lights, start=1)
    }

    return {
        "version": str(integration.version),
        "region": coordinator.region,
        "categories": dict(coordinator.categories),
        "emergency_active": coordinator.emergency_active,
        "notes_enabled": coordinator.notes_enabled,
        "tonight_pick": _public_or_redacted(coordinator.tonight_pick, public_names),
        "skipped_events": _public_names(coordinator.skipped_events, public_names),
        "tonight_skips": _public_names(coordinator.tonight_skips, public_names),
        "color_overrides": _public_names(coordinator.color_overrides, public_names),
        "custom_events": [
            {
                "event_type": event.event_type,
                "mode": event.mode,
                "override_fill": event.override_fill,
                "priority": event.priority,
                "repeat": event.repeat,
                "color_count": len(event.colors),
                "has_set_times": bool(event.start_time or event.end_time),
                "all_lights": event.all_lights,
                "lights": [light_ids.get(entity, REDACTED) for entity in event.lights],
            }
            for event in coordinator.custom_events
        ],
        "lights": [
            _light_diagnostics(hass, coordinator, light, f"light_{index}")
            for index, light in enumerate(coordinator.lights, start=1)
        ],
        "house_view": {
            "mode": coordinator.house_view_mode,
            "has_2d": bool(coordinator.house_view_paths.get("2d")),
            "has_3d": bool(coordinator.house_view_paths.get("3d")),
            "markers": len(coordinator.house_view_markers),
        },
        # Custom events are dropped, not just renamed: their place in a
        # dated list would still give the date away.
        "upcoming_events": [
            {"date": event.date.isoformat(), "name": event.name}
            for event in coordinator.upcoming_events[:15]
            if event.name in public_names
        ],
    }


def _public_or_redacted(name: str | None, public_names: set[str]) -> str | None:
    """Built-in holiday names are public; anything else is the user's own."""
    return name if name is None or name in public_names else REDACTED


def _public_names(names: Any, public_names: set[str]) -> list[str]:
    return sorted(name if name in public_names else REDACTED for name in names)


def _light_diagnostics(
    hass: HomeAssistant, coordinator: ChromaCalCoordinator, light: dict[str, Any], light_id: str
) -> dict[str, Any]:
    entity_id = light.get(CONF_ENTITY, "")
    state = hass.states.get(entity_id)
    schedule = (coordinator.data or {}).get(entity_id)
    override = coordinator.override_for(entity_id)
    verify = coordinator.verify_state_for(entity_id)

    return {
        "id": light_id,
        "settings": {key: light[key] for key in _SHARED_LIGHT_SETTINGS if key in light},
        "notify_service_set": bool(light.get(CONF_VERIFY_OFF_NOTIFY_SERVICE)),
        "light": None
        if state is None
        else {
            "state": state.state,
            "is_group": isinstance(state.attributes.get("entity_id"), list),
            # Effect and preset names can be the user's own words.
            "effect_set": bool(state.attributes.get("effect")),
            **{key: state.attributes.get(key) for key in _LIGHT_STATE_KEYS},
        },
        "tonight": None
        if schedule is None
        else {
            "sunset_known": schedule.sunset_hour is not None,
            "segments": [
                {
                    "event_type": segment.event.event_type,
                    "is_custom": segment.is_custom,
                    "is_pick": segment.is_pick,
                    "is_current": segment == schedule.current_segment,
                }
                for segment in schedule.segments
            ],
        },
        "override": None
        if override is None
        else {"source": override.source, "indefinite": override.expires_at is None},
        "verify": None
        if verify is None
        else {"result": verify.result, "attempts_used": verify.attempts_used},
    }
