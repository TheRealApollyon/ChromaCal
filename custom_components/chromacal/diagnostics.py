"""Download diagnostics: a file someone can attach to a bug report.

Settings, tonight's schedule and what ChromaCal last did, with anything
personal left out: light names and zones, entity ids (replaced by
light_1, light_2, ...), notification targets, custom event names, House
View file paths. Nothing is sent anywhere; Home Assistant saves the file
and the user decides whether to share it.
"""

from __future__ import annotations

from dataclasses import asdict
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration

from .const import (
    CONF_ENTITY,
    CONF_NAME,
    CONF_SUBENTRY_ID,
    CONF_VERIFY_OFF_NOTIFY_SERVICE,
    CONF_ZONE,
    DOMAIN,
)
from .coordinator import ChromaCalCoordinator

REDACTED = "**REDACTED**"

# Per-light settings that can identify a home or a person.
_PERSONAL_LIGHT_KEYS = frozenset(
    {CONF_NAME, CONF_ZONE, CONF_ENTITY, CONF_SUBENTRY_ID, CONF_VERIFY_OFF_NOTIFY_SERVICE}
)

# The parts of a light's own state that explain what it's doing.
_LIGHT_STATE_KEYS = (
    "color_mode",
    "supported_color_modes",
    "rgb_color",
    "xy_color",
    "color_temp_kelvin",
    "brightness",
    "effect",
)


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ConfigEntry[ChromaCalCoordinator]
) -> dict[str, Any]:
    coordinator = entry.runtime_data
    integration = await async_get_integration(hass, DOMAIN)
    built_in = set(coordinator.get_all_event_names())

    light_ids: dict[str, str] = {}
    lights: list[dict[str, Any]] = []
    for index, light in enumerate(coordinator.lights, start=1):
        entity_id = light.get(CONF_ENTITY, "")
        light_ids[entity_id] = f"light_{index}"
        lights.append(_light_diagnostics(hass, coordinator, light, f"light_{index}"))

    def _anon(entity_id: str) -> str:
        return light_ids.get(entity_id, REDACTED)

    return {
        "version": str(integration.version),
        "region": coordinator.region,
        "categories": dict(coordinator.categories),
        "emergency_active": coordinator.emergency_active,
        "notes_enabled": coordinator.notes_enabled,
        "tonight_pick": _built_in_or_redacted(coordinator.tonight_pick, built_in),
        "skipped_events": sorted(
            _built_in_or_redacted(name, built_in) for name in coordinator.skipped_events
        ),
        "tonight_skips": sorted(
            _built_in_or_redacted(name, built_in) for name in coordinator.tonight_skips
        ),
        "color_overrides": sorted(
            _built_in_or_redacted(name, built_in) for name in coordinator.color_overrides
        ),
        "custom_events": [
            {
                **{k: v for k, v in event.to_dict().items() if k not in ("id", "name")},
                "lights": [_anon(entity) for entity in event.lights],
            }
            for event in coordinator.custom_events
        ],
        "lights": lights,
        "house_view": {
            "mode": coordinator.house_view_mode,
            "has_2d": bool(coordinator.house_view_paths.get("2d")),
            "has_3d": bool(coordinator.house_view_paths.get("3d")),
            "markers": len(coordinator.house_view_markers),
        },
        "upcoming_events": [
            {"date": event.date.isoformat(), "name": _built_in_or_redacted(event.name, built_in)}
            for event in coordinator.upcoming_events[:15]
        ],
    }


def _built_in_or_redacted(name: str | None, built_in: set[str]) -> str | None:
    """Built-in holiday names are public; anything else is the user's own."""
    if name is None:
        return None
    return name if name in built_in else REDACTED


def _light_diagnostics(
    hass: HomeAssistant, coordinator: ChromaCalCoordinator, light: dict[str, Any], light_id: str
) -> dict[str, Any]:
    entity_id = light.get(CONF_ENTITY, "")
    state = hass.states.get(entity_id)
    schedule = (coordinator.data or {}).get(entity_id)
    override = coordinator.override_for(entity_id)
    verify = coordinator.verify_state_for(entity_id)
    current = schedule.current_segment if schedule is not None else None

    return {
        "id": light_id,
        "settings": {k: v for k, v in light.items() if k not in _PERSONAL_LIGHT_KEYS},
        "notify_service_set": bool(light.get(CONF_VERIFY_OFF_NOTIFY_SERVICE)),
        "light": None
        if state is None
        else {
            "state": state.state,
            "is_group": isinstance(state.attributes.get("entity_id"), list),
            **{key: state.attributes.get(key) for key in _LIGHT_STATE_KEYS},
        },
        "tonight": None
        if schedule is None
        else {
            "sunset_hour": schedule.sunset_hour,
            "schedule_end_hour": schedule.schedule_end_hour,
            "segments": [
                {
                    "event_type": segment.event.event_type,
                    "start_hour": segment.start_hour,
                    "end_hour": segment.end_hour,
                    "is_custom": segment.is_custom,
                    "is_pick": segment.is_pick,
                }
                for segment in schedule.segments
            ],
            "current_event_type": current.event.event_type if current else None,
        },
        "override": None if override is None else asdict(override),
        "verify": None if verify is None else asdict(verify),
    }
