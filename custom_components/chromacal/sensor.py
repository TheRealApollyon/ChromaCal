"""Sensor platform for ChromaCal -- one entity per configured light showing
tonight's resolved, currently-active schedule.
"""

from __future__ import annotations

from datetime import date
from typing import Any

import homeassistant.util.dt as dt_util
from homeassistant.components.sensor import SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import ChromaCalCoordinator
from .notes import MAX_NOTE_LENGTH, DayNote
from .scheduling.engine import normalize_hhmm
from .scheduling.models import CustomEvent


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry[ChromaCalCoordinator],
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up one schedule sensor per configured light, plus one global
    Upcoming Events sensor (not per-light -- the list depends on region/
    categories/personal events, none of which are light-specific).

    Each light's sensor is added in its own async_add_entities() call with
    config_subentry_id set -- that parameter is per-call, not
    per-entity, so a light with multiple entities can't share one bulk
    call with entities belonging to a different light or to the parent
    entry (the global Upcoming Events sensor gets no subentry at all).
    """
    coordinator: ChromaCalCoordinator = entry.runtime_data
    for light_entity, schedule in coordinator.data.items():
        async_add_entities(
            [ChromaCalScheduleSensor(coordinator, entry.entry_id, light_entity)],
            config_subentry_id=schedule.subentry_id,
        )
    async_add_entities(
        [
            ChromaCalUpcomingEventsSensor(coordinator, entry.entry_id),
            ChromaCalHouseViewSensor(coordinator, entry.entry_id),
            ChromaCalTodayNoteSensor(coordinator, entry.entry_id),
        ]
    )


def _custom_event_expired(event: CustomEvent, today: date) -> bool:
    """A one-time event whose end date has passed."""
    if event.repeat != "once" or event.year is None:
        return False
    wraps = (event.end_month, event.end_day) < (event.start_month, event.start_day)
    end_year = event.year + 1 if wraps else event.year
    return (end_year, event.end_month, event.end_day) < (today.year, today.month, today.day)


def _format_hour(hour: float) -> str:
    """Decimal hour (e.g. 20.32, or 25.0 for a sacred-tier midnight-crossing
    segment) -> HH:MM, wrapping past midnight."""
    total_minutes = round(hour * 60) % (24 * 60)
    return f"{total_minutes // 60:02d}:{total_minutes % 60:02d}"


class ChromaCalScheduleSensor(CoordinatorEntity[ChromaCalCoordinator], SensorEntity):
    """Tonight's currently-active resolved event for one configured light."""

    _attr_has_entity_name = True

    def __init__(
        self, coordinator: ChromaCalCoordinator, entry_id: str, light_entity: str
    ) -> None:
        super().__init__(coordinator)
        self._light_entity = light_entity
        schedule = coordinator.data[light_entity]
        self._attr_name = "Schedule"
        # Keyed on the light's stable subentry_id, not
        # light_entity -- see __init__.py's async_migrate_entry for why
        # that matters and how already-configured lights got moved over
        # without losing this entity's identity.
        self._attr_unique_id = f"{entry_id}_{schedule.subentry_id}_schedule"
        # Own device per light, identified by subentry_id, NOT the shared
        # (DOMAIN, entry_id) hub identifier every global entity uses --
        # a device can only belong to one config_subentry_id at a time,
        # and this entity IS added with config_subentry_id=schedule.
        # subentry_id (see async_setup_entry below). Sharing the hub's
        # identifier here caused HA to silently reassign that one shared
        # device between the hub and whichever light's entities were set
        # up last, on every restart -- confirmed live 2026-08-28, real
        # Pi trial: only the last-loaded per-light entity (button.py's
        # Force White, since PLATFORMS loads button.py last) ended up
        # visible; every other sensor/switch/button silently vanished.
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, schedule.subentry_id)},
            name=schedule.light_name,
        )

    @property
    def native_value(self) -> str | None:
        schedule = self.coordinator.data.get(self._light_entity)
        if schedule is None or schedule.current_segment is None:
            return None
        return schedule.current_segment.event.name

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        schedule = self.coordinator.data.get(self._light_entity)
        if schedule is None:
            return {}

        attrs: dict[str, Any] = {
            # role lets the frontend panel tell this sensor apart from the
            # global Upcoming Events sensor below by data, not by parsing
            # display names -- same reasoning as switch.py/button.py's
            # role/scope attributes.
            "role": "schedule",
            "light_entity": schedule.light_entity,
            # ChromaCal's own configured name for this light -- NOT the
            # same thing as the underlying light entity's own
            # friendly_name (that's whatever the light's own integration
            # calls it, e.g. "Kitchen Lights", and can freely differ from
            # what the user named it here). Only reachable before this
            # otherwise via this entity's own composed name
            # (f"{light_name} Schedule", has_entity_name-prefixed by the
            # device name too) -- fragile to parse back out, so exposed
            # directly instead. The panel/card were reading the light
            # entity's friendly_name as a stand-in, which silently showed
            # the wrong name for any light renamed away from its entity's
            # own name.
            "light_name": schedule.light_name,
            "sunset_hour": schedule.sunset_hour,
            "schedule_end_time": _format_hour(schedule.schedule_end_hour),
            # Event name -> the light effect that runs instead of its colors.
            "effects": self.coordinator.effects_for(self._light_entity),
            "segments": [
                {
                    "name": segment.event.name,
                    "event_type": segment.event.event_type,
                    "colors": list(segment.event.colors),
                    "icon": segment.event.icon,
                    "start_time": _format_hour(segment.start_hour),
                    "end_time": _format_hour(segment.end_hour),
                    "is_custom": segment.is_custom,
                }
                for segment in schedule.segments
            ],
        }

        # Tonight's Schedule -- the light's own configured
        # values, not just their effect on the resolved schedule above.
        # warmwhite_time in particular: only its effect (the last segment
        # capped early) was visible before this; the frontend shouldn't
        # have to reverse-engineer the boundary from segment math when
        # the source value is right here on LightConfig.
        light = self.coordinator.light_config_for(self._light_entity)
        if light is not None:
            attrs["fade_in"] = light.fade_in
            attrs["fade_out"] = light.fade_out
            attrs["warmwhite_time"] = normalize_hhmm(light.warmwhite_time)
            attrs["warmwhite_enabled"] = light.warmwhite_enabled
            attrs["warmwhite_kelvin"] = light.warmwhite_kelvin
            attrs["warmwhite_brightness"] = light.warmwhite_brightness_pct
            attrs["verify_enabled"] = light.verify_enabled
            attrs["verify_off_enabled"] = light.verify_off_enabled
            # Needed for Tonight's Schedule's "HA Fade-In Starts" row --
            # sunset_fade_duration_sec is deliberately NOT exposed here,
            # nothing displays it. verify_off_notify_service must NEVER be
            # added here either -- it's a phone-specific string, config-
            # entry-local only, not something that belongs in an entity
            # attribute (logged/recorded/possibly synced elsewhere).
            attrs["sunset_fade_enabled"] = light.sunset_fade_enabled
            attrs["sunset_fade_offset_min"] = light.sunset_fade_offset_min

        # Manual override (Salute/Force White/Emergency) -- so Tonight's
        # Schedule can show when something else currently owns the light,
        # instead of silently rendering the normal schedule as if it were
        # still in charge.
        # Display order -- the panel sorts lights by this.
        attrs["position"] = self.coordinator.light_position(self._light_entity)

        override = self.coordinator.override_for(self._light_entity)
        attrs["override_source"] = override.source if override is not None else None

        # Verify-and-retry -- real state for a future panel
        # surface to bind to, not a placeholder. None until the first
        # on/off transition after this coordinator started, same as
        # segments/current_segment above being empty before the first
        # refresh -- not a bug, just nothing to report yet.
        verify = self.coordinator.verify_state_for(self._light_entity)
        if verify is not None:
            attrs["verify_result"] = verify.result
            attrs["verify_checked_at"] = (
                verify.checked_at.isoformat() if verify.checked_at else None
            )
            attrs["verify_attempts_used"] = verify.attempts_used

        # Which of the current event's colors is live right now -- computed
        # by the coordinator with the same math the fire path uses, so the
        # panel's per-color ON/OFF never re-derives elapsed-time logic.
        active = self.coordinator.active_color(self._light_entity, dt_util.now())
        attrs["active_color_event"] = active[0] if active else None
        attrs["active_color_index"] = active[1] if active else None
        # Every color showing right now: more than one when the group is
        # split into color sets.
        attrs["active_color_indexes"] = self.coordinator.active_color_indexes(
            self._light_entity, dt_util.now()
        )

        current = schedule.current_segment
        if current is not None:
            attrs["event_type"] = current.event.event_type
            attrs["colors"] = list(current.event.colors)
            attrs["icon"] = current.event.icon
            attrs["start_time"] = _format_hour(current.start_hour)
            attrs["end_time"] = _format_hour(current.end_hour)

        return attrs


class ChromaCalUpcomingEventsSensor(CoordinatorEntity[ChromaCalCoordinator], SensorEntity):
    """The next 45 days of enabled holiday/personal events -- global, not
    per-light, since the list depends only on region/categories/personal
    events. Native value is the nearest event's name (something legible
    at a glance in HA's own entity list); the full list lives in
    extra_state_attributes for the panel's Upcoming Events card.

    Not filtered by skip state, same as get_upcoming_events() itself --
    the panel is responsible for showing skip status (via the existing
    skip switches) and dimming skipped rows, not this sensor.
    """

    _attr_has_entity_name = True
    _attr_name = "Upcoming Events"
    _attr_icon = "mdi:calendar-clock"
    # Same as House View: live data for the panel, kept out of history.
    _unrecorded_attributes = frozenset({"events", "custom_events"})

    def __init__(self, coordinator: ChromaCalCoordinator, entry_id: str) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{entry_id}_upcoming_events"
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, entry_id)}, name="ChromaCal")

    @property
    def native_value(self) -> str | None:
        events = self.coordinator.upcoming_events
        return events[0].name if events else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        today = dt_util.now().date()
        return {
            "role": "upcoming_events",
            "events": [
                {
                    "date": event.date.isoformat(),
                    "name": event.name,
                    "category": event.category,
                    "event_type": event.event_type,
                    "icon": event.icon,
                    "colors": list(event.colors),
                    "is_today": event.is_today,
                    "is_personal_range": event.is_personal_range,
                    "custom_id": event.custom_id,
                    "mode": event.mode,
                    "override_fill": event.override_fill,
                    "priority": event.priority,
                    "all_lights": event.all_lights,
                    "lights": list(event.lights),
                    "start_time": event.start_time,
                    "end_time": event.end_time,
                }
                for event in self.coordinator.upcoming_events
            ],
            # Every stored custom event, including ones outside the 45-day
            # window and expired one-time events, for the panel's list.
            "custom_events": [
                {**event.to_dict(), "expired": _custom_event_expired(event, today)}
                for event in self.coordinator.custom_events
            ],
            # Tonight's Pick / Color Override (all-lights, not per-event
            # attributes -- see coordinator.py's field docstrings) -- the
            # panel compares an event's own name against these to decide
            # whether its ☆/🎨 buttons show as active.
            "tonight_pick": self.coordinator.tonight_pick,
            "event_effects": {
                name: dict(lights) for name, lights in self.coordinator.event_effects.items()
            },
            "color_overrides": {
                name: list(colors) for name, colors in self.coordinator.color_overrides.items()
            },
        }


class ChromaCalHouseViewSensor(CoordinatorEntity[ChromaCalCoordinator], SensorEntity):
    """House View's config -- global, not per-light, same reasoning as
    ChromaCalUpcomingEventsSensor above: one 2D image or 3D model with
    markers on it applies across every configured light, not one per
    light. Native value is the marker count (something legible at a
    glance); the mode/path/full marker list live in extra_state_attributes
    for the panel's House View section.
    """

    _attr_has_entity_name = True
    _attr_name = "House View"
    _attr_icon = "mdi:floor-plan"
    # The marker list is the panel's live data, not history: keep it out
    # of HA's database, which would store a new copy on every marker drag
    # (about 6 KB with 40 markers) and warns past 16 KB.
    _unrecorded_attributes = frozenset(
        {"markers", "other_marker_files", "path", "path_2d", "path_3d"}
    )

    def __init__(self, coordinator: ChromaCalCoordinator, entry_id: str) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{entry_id}_house_view"
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, entry_id)}, name="ChromaCal")

    @property
    def native_value(self) -> int:
        return len(self.coordinator.shown_house_markers)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {
            "role": "house_view",
            "mode": self.coordinator.house_view_mode,
            "path": self.coordinator.house_view_path,
            "path_2d": self.coordinator.house_view_paths["2d"],
            "path_3d": self.coordinator.house_view_paths["3d"],
            "markers": [
                {key: value for key, value in marker.items() if key != "file"}
                for marker in self.coordinator.shown_house_markers
            ],
            "other_marker_files": self.coordinator.other_house_marker_files,
        }


class ChromaCalTodayNoteSensor(CoordinatorEntity[ChromaCalCoordinator], SensorEntity):
    """On This Day: today's note, for the panel and for anyone who wants it
    on a dashboard or read aloud. Empty while the On This Day Notes switch
    is off or today has no note."""

    _attr_has_entity_name = True
    _attr_name = "Today's Note"
    _attr_icon = "mdi:book-open-variant"
    _unrecorded_attributes = frozenset({"notes"})

    def __init__(self, coordinator: ChromaCalCoordinator, entry_id: str) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{entry_id}_today_note"
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, entry_id)}, name="ChromaCal")

    def _notes(self) -> list[DayNote]:
        return self.coordinator.today_notes if self.coordinator.notes_enabled else []

    @property
    def native_value(self) -> str | None:
        notes = self._notes()
        return notes[0].text[:MAX_NOTE_LENGTH] if notes else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {
            "role": "today_note",
            "enabled": self.coordinator.notes_enabled,
            "notes": [
                {"event": note.event, "icon": note.icon, "text": note.text}
                for note in self._notes()
            ],
        }
