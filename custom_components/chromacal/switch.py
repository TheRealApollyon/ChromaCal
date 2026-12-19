"""Switch platform for ChromaCal: the skip system, plus Emergency Mode.

Skip system -- two switch types, deliberately scoped and persisted
differently:

- Permanent skip: one switch per event in the whole enabled region+
  categories calendar, created once (static, like the sensor platform).
  Persisted in the config entry's OPTIONS, not the switch's own state, so
  it survives independently of any particular entity's lifecycle.
- Skip-tonight: one switch per event that's actually a candidate for
  *today* -- typically 0-3 entities, occasionally more. Added and removed
  dynamically as that set changes at local midnight (see coordinator.py's
  ensure_today_candidates()), which is why this is the first entity type
  in this integration that isn't created once and left alone.

Emergency Mode is here too, not in button.py -- it's genuinely
start/stop with a real running state (an alternating color broadcast that
continues until explicitly cancelled), not a fire-once trigger. A button
entity has no persisted on/off state to show "is this currently active"
without bolting on a separate sensor; a switch's is_on gives that for
free. Same reasoning that made the skip system a switch in the first
place.

Permanent skips and the notes switch are saved settings for the whole
house, so only an admin (or an automation) can flip them. Skip Tonight and
Emergency Mode stay open to everyone.

All switches here are always reversible by construction -- a switch has both an on and off state, there's no separate
one-way action.
"""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import ChromaCalCoordinator
from .permissions import async_require_admin

_PERMANENT_PREFIX = "_skip_"
_TONIGHT_PREFIX = "_skip_tonight_"
# Custom events' permanent-skip switches are keyed by the event's id, not
# its name, so a rename keeps the same entity. Distinct prefix so the two
# styles can never collide.
_CUSTOM_PREFIX = "_customskip_"


def _permanent_unique_id(entry_id: str, event_name: str) -> str:
    return f"{entry_id}{_PERMANENT_PREFIX}{event_name}"


def _tonight_unique_id(entry_id: str, event_name: str) -> str:
    return f"{entry_id}{_TONIGHT_PREFIX}{event_name}"


def _custom_unique_id(entry_id: str, event_id: str) -> str:
    return f"{entry_id}{_CUSTOM_PREFIX}{event_id}"


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry[ChromaCalCoordinator],
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up the static permanent-skip switches and start tracking the
    dynamic tonight-skip switches."""
    coordinator = entry.runtime_data

    async_add_entities(
        ChromaCalPermanentSkipSwitch(coordinator, entry.entry_id, name)
        for name in coordinator.get_all_event_names()
    )
    async_add_entities(
        [
            ChromaCalEmergencySwitch(coordinator, entry.entry_id),
            ChromaCalNotesSwitch(coordinator, entry.entry_id),
        ]
    )

    # existing_tonight_names: whatever the entity registry already
    # remembers for THIS entry, purely so a stale name from BEFORE this
    # restart (no longer a candidate) still gets cleaned up even though
    # this session never added it itself.
    #
    # known_tonight_names starts EMPTY, not seeded from the registry --
    # real bug, caught live (2026-08-01, confirmed with a real HA
    # restart + config-entry reload, not a hypothetical): a registry
    # entry persists across restarts regardless of whether the entity is
    # actually live, so seeding known_tonight_names from the registry
    # made every *still-valid* candidate that happened to already have a
    # registry entry look "already added" on the very first sync call --
    # async_add_entities() then never got called for it, so it silently
    # never came back after any same-day restart. async_add_entities()
    # reattaching to a pre-existing registry unique_id is the normal,
    # safe HA pattern (exactly what the static permanent-skip switches do
    # unconditionally on every setup) -- the fix is calling it for every
    # current candidate regardless of registry history, tracking "added
    # this session" separately from "the registry has heard of this name."
    registry = er.async_get(hass)
    existing_tonight_names: set[str] = {
        reg_entry.unique_id[len(entry.entry_id) + len(_TONIGHT_PREFIX) :]
        for reg_entry in er.async_entries_for_config_entry(registry, entry.entry_id)
        if reg_entry.domain == Platform.SWITCH
        and reg_entry.unique_id.startswith(f"{entry.entry_id}{_TONIGHT_PREFIX}")
    }
    known_tonight_names: set[str] = set()

    def _sync_tonight_switches() -> None:
        current = coordinator.todays_candidate_names
        new_names = current - known_tonight_names
        stale_names = (known_tonight_names | existing_tonight_names) - current

        if new_names:
            known_tonight_names.update(new_names)
            async_add_entities(
                ChromaCalTonightSkipSwitch(coordinator, entry.entry_id, name)
                for name in new_names
            )

        for name in stale_names:
            known_tonight_names.discard(name)
            existing_tonight_names.discard(name)
            entity_id = registry.async_get_entity_id(
                Platform.SWITCH, DOMAIN, _tonight_unique_id(entry.entry_id, name)
            )
            if entity_id:
                registry.async_remove(entity_id)

    # Reconcile once against the current (already-computed, from the
    # coordinator's first refresh) candidate set before wiring the ongoing
    # listener -- covers both "brand new switches for today" and "clean up
    # anything stale from before this restart" in the same pass.
    _sync_tonight_switches()
    entry.async_on_unload(coordinator.async_add_listener(_sync_tonight_switches))

    # Custom events' permanent-skip switches: same add/remove reconciliation
    # as the tonight switches above, keyed by custom event id.
    custom_prefix = f"{entry.entry_id}{_CUSTOM_PREFIX}"
    existing_custom_ids: set[str] = {
        reg_entry.unique_id[len(custom_prefix) :]
        for reg_entry in er.async_entries_for_config_entry(registry, entry.entry_id)
        if reg_entry.domain == Platform.SWITCH and reg_entry.unique_id.startswith(custom_prefix)
    }
    known_custom_ids: set[str] = set()

    def _sync_custom_switches() -> None:
        current = {event.id for event in coordinator.custom_events}
        new_ids = current - known_custom_ids
        stale_ids = (known_custom_ids | existing_custom_ids) - current

        if new_ids:
            known_custom_ids.update(new_ids)
            async_add_entities(
                ChromaCalCustomEventSkipSwitch(coordinator, entry.entry_id, event_id)
                for event_id in new_ids
            )

        for event_id in stale_ids:
            known_custom_ids.discard(event_id)
            existing_custom_ids.discard(event_id)
            entity_id = registry.async_get_entity_id(
                Platform.SWITCH, DOMAIN, _custom_unique_id(entry.entry_id, event_id)
            )
            if entity_id:
                registry.async_remove(entity_id)

    _sync_custom_switches()
    entry.async_on_unload(coordinator.async_add_listener(_sync_custom_switches))


class ChromaCalPermanentSkipSwitch(CoordinatorEntity[ChromaCalCoordinator], SwitchEntity):
    """Permanently skip (or restore) one calendar event, across all lights."""

    _attr_has_entity_name = True
    _attr_icon = "mdi:calendar-remove-outline"

    def __init__(self, coordinator: ChromaCalCoordinator, entry_id: str, event_name: str) -> None:
        super().__init__(coordinator)
        self._event_name = event_name
        self._attr_name = f"{event_name} Skip"
        self._attr_unique_id = _permanent_unique_id(entry_id, event_name)
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, entry_id)}, name="ChromaCal")

    @property
    def is_on(self) -> bool:
        return self._event_name in self.coordinator.skipped_events

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        # role/scope let the frontend panel group and identify switches by
        # data instead of parsing display names (which a user could rename)
        # -- same reasoning as sensor.py's existing attributes.
        return {"role": "skip", "scope": "permanent", "event_name": self._event_name}

    async def async_turn_on(self, **kwargs: Any) -> None:
        await async_require_admin(self.hass, self._context)
        await self.coordinator.async_set_permanent_skip(self._event_name, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await async_require_admin(self.hass, self._context)
        await self.coordinator.async_set_permanent_skip(self._event_name, False)


class ChromaCalCustomEventSkipSwitch(CoordinatorEntity[ChromaCalCoordinator], SwitchEntity):
    """Permanently skip (or restore) one custom event. Same attributes as
    the built-in permanent-skip switch, so the panel treats both alike;
    the event's name is read live so a rename keeps this entity."""

    _attr_has_entity_name = True
    _attr_icon = "mdi:calendar-remove-outline"

    def __init__(self, coordinator: ChromaCalCoordinator, entry_id: str, event_id: str) -> None:
        super().__init__(coordinator)
        self._event_id = event_id
        self._attr_unique_id = _custom_unique_id(entry_id, event_id)
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, entry_id)}, name="ChromaCal")

    @property
    def _event_name(self) -> str:
        event = self.coordinator.custom_event_by_id(self._event_id)
        return event.name if event is not None else ""

    @property
    def name(self) -> str:
        return f"{self._event_name} Skip"

    @property
    def available(self) -> bool:
        return super().available and self.coordinator.custom_event_by_id(self._event_id) is not None

    @property
    def is_on(self) -> bool:
        return self._event_name in self.coordinator.skipped_events

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {
            "role": "skip",
            "scope": "permanent",
            "event_name": self._event_name,
            "custom_id": self._event_id,
        }

    async def async_turn_on(self, **kwargs: Any) -> None:
        await async_require_admin(self.hass, self._context)
        await self.coordinator.async_set_permanent_skip(self._event_name, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await async_require_admin(self.hass, self._context)
        await self.coordinator.async_set_permanent_skip(self._event_name, False)


class ChromaCalTonightSkipSwitch(CoordinatorEntity[ChromaCalCoordinator], SwitchEntity):
    """Skip (or restore) one event for tonight only.

    Only exists while its event is one of coordinator.todays_candidate_names
    -- added/removed by async_setup_entry's coordinator listener, not
    created once like the permanent switches above.
    """

    _attr_has_entity_name = True
    _attr_icon = "mdi:calendar-minus-outline"

    def __init__(self, coordinator: ChromaCalCoordinator, entry_id: str, event_name: str) -> None:
        super().__init__(coordinator)
        self._event_name = event_name
        self._attr_name = f"{event_name} Skip Tonight"
        self._attr_unique_id = _tonight_unique_id(entry_id, event_name)
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, entry_id)}, name="ChromaCal")

    @property
    def is_on(self) -> bool:
        return self._event_name in self.coordinator.tonight_skips

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"role": "skip", "scope": "tonight", "event_name": self._event_name}

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_tonight_skip(self._event_name, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_tonight_skip(self._event_name, False)


class ChromaCalEmergencySwitch(CoordinatorEntity[ChromaCalCoordinator], SwitchEntity):
    """Broadcast an alternating emergency color pattern across every
    configured light until turned back off. See this module's docstring
    for why this is a switch, not a button.
    """

    _attr_has_entity_name = True
    _attr_name = "Emergency Mode"
    _attr_icon = "mdi:alert-octagon"

    def __init__(self, coordinator: ChromaCalCoordinator, entry_id: str) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{entry_id}_emergency_mode"
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, entry_id)}, name="ChromaCal")

    @property
    def is_on(self) -> bool:
        return self.coordinator.emergency_active

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"role": "emergency_mode"}

    async def async_turn_on(self, **kwargs: Any) -> None:
        # Fast to complete (fires once, registers a repeating interval, and
        # returns) unlike Salute, so a direct await is fine here -- no need
        # for the fire-and-forget task pattern button.py uses.
        await self.coordinator.async_start_emergency()

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_stop_emergency()


class ChromaCalNotesSwitch(CoordinatorEntity[ChromaCalCoordinator], SwitchEntity):
    """On This Day: show a short note about today's holiday on the panel
    and in the Today's Note sensor. Off by default; changes no lights."""

    _attr_has_entity_name = True
    _attr_name = "On This Day Notes"
    _attr_icon = "mdi:book-open-variant"
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator: ChromaCalCoordinator, entry_id: str) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{entry_id}_notes_enabled"
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, entry_id)}, name="ChromaCal")

    @property
    def is_on(self) -> bool:
        return self.coordinator.notes_enabled

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"role": "notes"}

    async def async_turn_on(self, **kwargs: Any) -> None:
        await async_require_admin(self.hass, self._context)
        self.coordinator.set_notes_enabled(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await async_require_admin(self.hass, self._context)
        self.coordinator.set_notes_enabled(False)
