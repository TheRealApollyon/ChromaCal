"""Light effects (WLED, Govee scenes and so on) as Home Assistant lists them."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from .groups import group_members
from .scheduling.fire import FireCommand

# These keep playing their effect when they're only sent a new color, so
# "Force White" would come out as twinkling white. Each has its own name for
# "no effect". Other lights end the effect by themselves, and some (Govee's
# cloud) would ignore the color if an effect came with it.
_STOP_EFFECT_BY_PLATFORM = {"wled": "Solid", "esphome": "None", "hue": "off"}


def effect_list(hass: HomeAssistant, light_entity: str) -> list[str]:
    """The effects this light offers right now."""
    state = hass.states.get(light_entity)
    names: Any = state.attributes.get("effect_list") if state is not None else None
    return [name for name in names if isinstance(name, str)] if isinstance(names, (list, tuple)) else []


def usable_effects(
    hass: HomeAssistant, light_entity: str, chosen: dict[str, str]
) -> dict[str, str]:
    """The chosen effects (by event name) that the light still has, so a
    renamed or deleted one falls back to the event's colors. An unavailable
    light shows no list at all; its effects are kept."""
    if not chosen:
        return {}
    state = hass.states.get(light_entity)
    if state is None or state.state == "unavailable":
        return dict(chosen)
    offered = set(effect_list(hass, light_entity))
    return {event: effect for event, effect in chosen.items() if effect in offered}


def stop_effect_name(hass: HomeAssistant, light_entity: str) -> str | None:
    """The effect to send along with a color so that a running one ends, or
    None if this light doesn't need that."""
    platforms = _platforms(hass, light_entity)
    if len(platforms) != 1:
        return None
    name = _STOP_EFFECT_BY_PLATFORM.get(platforms.pop() or "")
    return name if name in effect_list(hass, light_entity) else None


def _platforms(hass: HomeAssistant, light_entity: str) -> set[str | None]:
    """The integrations behind a light, or behind the lights in a group."""
    registry = er.async_get(hass)
    return {
        entry.platform if (entry := registry.async_get(light)) is not None else None
        for light in group_members(hass, light_entity) or [light_entity]
    }


def effect_start_data(
    hass: HomeAssistant, light_entity: str, command: FireCommand
) -> dict[str, Any]:
    """Extra data an effect needs to start properly.

    ZHA's color loop only turns the hue, starting from what the bulb shows.
    Coming from white there is no color to turn, so the bulb would just stay
    white. It gets a full color first."""
    if (
        command.service_data.get("effect") == "colorloop"
        and "rgb_color" not in command.service_data
        and _platforms(hass, light_entity) == {"zha"}
    ):
        return {"rgb_color": [255, 0, 0]}
    return {}


def is_solid(command: FireCommand) -> bool:
    """Does the command ask for a plain color or white?"""
    return command.service == "turn_on" and "effect" not in command.service_data
