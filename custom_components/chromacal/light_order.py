"""Display order for configured lights.

Each light subentry may carry a CONF_POSITION integer. Lights saved before
this field existed have none, so they fall back to their insertion order
-- nobody's layout reshuffles on upgrade. Ties (and the no-position case)
break on insertion order too, so the result is always stable.
"""

from __future__ import annotations

from homeassistant.config_entries import ConfigEntry, ConfigSubentry

from .const import CONF_POSITION, LIGHT_SUBENTRY_TYPE


def ordered_light_subentries(entry: ConfigEntry) -> list[ConfigSubentry]:
    """Light subentries in display order."""
    lights = [s for s in entry.subentries.values() if s.subentry_type == LIGHT_SUBENTRY_TYPE]
    keyed = [
        (subentry.data.get(CONF_POSITION, index), index, subentry)
        for index, subentry in enumerate(lights)
    ]
    keyed.sort(key=lambda item: (item[0], item[1]))
    return [subentry for _, _, subentry in keyed]


def next_light_position(entry: ConfigEntry) -> int:
    """Position for a newly added light: after every existing one."""
    lights = [s for s in entry.subentries.values() if s.subentry_type == LIGHT_SUBENTRY_TYPE]
    return max(
        (s.data.get(CONF_POSITION, index) for index, s in enumerate(lights)),
        default=-1,
    ) + 1
