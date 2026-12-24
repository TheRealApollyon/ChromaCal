"""Which single lights are inside a light group."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant

# Home Assistant's own list of a group's members (ZHA groups have it), then
# the older attribute that light groups and Hue rooms use.
_MEMBER_ATTRIBUTES = ("group_entities", "entity_id")


def group_members(hass: HomeAssistant, light_entity: str) -> list[str]:
    """The group's lights, or [] for a single light or an unavailable group."""
    state = hass.states.get(light_entity)
    if state is None:
        return []
    for attribute in _MEMBER_ATTRIBUTES:
        members: Any = state.attributes.get(attribute)
        if isinstance(members, (list, tuple, set)):
            found = [
                m for m in members if isinstance(m, str) and m.startswith("light.") and m != light_entity
            ]
            if found:
                return list(dict.fromkeys(found))
    return []


def light_name(hass: HomeAssistant, light_entity: str) -> str:
    state = hass.states.get(light_entity)
    return str(state.attributes.get("friendly_name") or light_entity) if state else light_entity


def current_color_sets(
    sets: tuple[tuple[str, ...], ...], members: list[str]
) -> tuple[tuple[str, ...], ...]:
    """The saved sets, matched to who is in the group today.

    A light that left the group is dropped, and one that joined later goes
    with the first set until someone sorts it. Empty sets keep their place,
    so the others keep their starting color. () means "all together".
    """
    if not sets or not members:
        return ()
    known = {light for lights in sets for light in lights}
    kept = [[light for light in lights if light in members] for lights in sets]
    kept[0] += [light for light in members if light not in known]
    if sum(bool(lights) for lights in kept) < 2:
        return ()
    return tuple(tuple(lights) for lights in kept)
