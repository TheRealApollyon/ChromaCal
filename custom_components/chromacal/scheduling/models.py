"""Data shapes for the scheduling brain.

Field names are spelled out (month/day_start/day_end/category/event_type)
rather than v1's terse m/d1/d2/cat/type — a readability improvement with no
behavior change, since these are pure data carriers.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass, fields
from datetime import date
from typing import Any


@dataclass(frozen=True)
class HolidayEvent:
    """One entry from a regional calendar, GLOBAL_FLOATING, or a pagan solstice/equinox.

    event_type is one of: holiday | vigil | sacred | awareness | pagan_solstice
    (matches v1's tier system used by resolve_tier_winner/get_night_segments).
    """

    month: int
    day_start: int
    day_end: int
    name: str
    category: str
    icon: str
    colors: tuple[str, ...]
    event_type: str
    note: str | None = None


@dataclass(frozen=True)
class SegmentEvent:
    """The event payload embedded in a NightSegment — name/colors/type/icon only.

    Mirrors what v1's getNightSegments() actually returns for personal/default
    events (which have no month/day/category), so this is deliberately a
    smaller shape than HolidayEvent rather than reusing it.
    """

    name: str
    colors: tuple[str, ...]
    event_type: str
    icon: str


@dataclass(frozen=True)
class NightSegment:
    """One scheduled window for a light tonight: [start_hour, end_hour) showing event."""

    event: SegmentEvent
    start_hour: float
    end_hour: float
    is_sacred: bool = False
    is_pick: bool = False
    is_custom: bool = False


CUSTOM_EVENT_MODES = ("override", "with", "fallback")
CUSTOM_EVENT_FILLS = ("warm", "normal")
CUSTOM_EVENT_REPEATS = ("yearly", "once")
CUSTOM_EVENT_TYPES = ("personal", "celebration", "tribute", "memorial")


@dataclass(frozen=True)
class CustomEvent:
    """A user-created lighting event.

    all_lights and lights are deliberately two fields: an event whose only
    listed light is later removed must run on no lights, never silently
    widen to every light the way an "empty list means all" encoding would.
    """

    id: str
    name: str
    colors: tuple[str, ...]
    event_type: str = "personal"
    mode: str = "fallback"
    override_fill: str = "warm"
    priority: int = 5
    repeat: str = "yearly"
    start_month: int = 1
    start_day: int = 1
    end_month: int = 1
    end_day: int = 1
    year: int | None = None
    start_time: str | None = None
    end_time: str | None = None
    all_lights: bool = True
    lights: tuple[str, ...] = ()

    def applies_to(self, light_entity: str) -> bool:
        return self.all_lights or light_entity in self.lights

    def to_dict(self) -> dict[str, Any]:
        return {**asdict(self), "colors": list(self.colors), "lights": list(self.lights)}

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> CustomEvent:
        known = {f.name for f in fields(cls)}
        values = {key: value for key, value in data.items() if key in known}
        values["colors"] = tuple(values.get("colors", ()))
        values["lights"] = tuple(values.get("lights", ()))
        return cls(**values)


@dataclass(frozen=True)
class UpcomingEvent:
    """One occurrence of an enabled holiday or personal event landing within
    the Upcoming Events window -- see engine.py's get_upcoming_events().

    Not filtered by skip state -- same reasoning as get_candidates_for_date:
    an already-skipped event still needs to appear so there's something to
    build an un-skip control from. Skip status is a display/action concern
    for whatever renders this list, not something baked into the list itself.
    """

    date: date
    name: str
    category: str
    event_type: str
    icon: str
    colors: tuple[str, ...]
    is_today: bool
    is_personal_range: bool = False
    # Custom events only; None/defaults for built-ins.
    custom_id: str | None = None
    mode: str | None = None
    override_fill: str | None = None
    priority: int | None = None
    all_lights: bool = True
    lights: tuple[str, ...] = ()
    start_time: str | None = None
    end_time: str | None = None
