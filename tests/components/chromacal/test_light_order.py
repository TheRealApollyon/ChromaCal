"""Tests for light display order: the position field, its
insertion-order fallback for lights saved before it existed, the
move_light service, and add/edit flows keeping order stable."""

from __future__ import annotations

import pytest
from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import ServiceValidationError
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.chromacal.const import (
    ATTR_DIRECTION,
    ATTR_LIGHT_ENTITY,
    CONF_ENTITY,
    CONF_FADE_IN,
    CONF_FADE_OUT,
    CONF_NAME,
    CONF_POSITION,
    CONF_START_TYPE,
    CONF_WARMWHITE_ENABLED,
    DOMAIN,
    LIGHT_SUBENTRY_TYPE,
    SERVICE_MOVE_LIGHT,
)
from custom_components.chromacal.light_order import (
    next_light_position,
    ordered_light_subentries,
)

ENTRY_DATA = {"region": "us", "categories": {"federal": True}}


def _light(name: str, entity: str, position: int | None = None) -> dict:
    data = {
        "name": name,
        "zone": "",
        "entity": entity,
        "start_type": "sunset",
        "start_time": "19:00",
        "end_type": "time",
        "end_time": "23:00",
        "fade_in": 30,
        "fade_out": 120,
        "warmwhite_time": "22:00",
        "warmwhite_enabled": True,
    }
    if position is not None:
        data[CONF_POSITION] = position
    return {"subentry_type": LIGHT_SUBENTRY_TYPE, "title": name, "unique_id": None, "data": data}


async def _setup(hass, freezer, entry_id: str, lights: list[dict]) -> MockConfigEntry:
    freezer.move_to("2026-07-04 12:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    entry = MockConfigEntry(
        domain=DOMAIN, data=ENTRY_DATA, entry_id=entry_id, version=2, subentries_data=lights
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def _order(entry) -> list[str]:
    return [s.data[CONF_ENTITY] for s in ordered_light_subentries(entry)]


def _position_attr(hass, entity_id: str):
    return hass.states.get(entity_id).attributes["position"]


async def test_lights_without_position_keep_insertion_order(hass, freezer):
    """Upgrade path: nobody's layout reshuffles -- not even alphabetically."""
    entry = await _setup(
        hass,
        freezer,
        "order_legacy",
        [
            _light("Zinnia Path", "light.zinnia_path"),
            _light("Back Yard", "light.back_yard"),
            _light("Front Porch", "light.front_porch"),
        ],
    )
    assert _order(entry) == ["light.zinnia_path", "light.back_yard", "light.front_porch"]
    assert _position_attr(hass, "sensor.zinnia_path_schedule") == 0
    assert _position_attr(hass, "sensor.front_porch_schedule") == 2


async def test_stored_positions_decide_order(hass, freezer):
    entry = await _setup(
        hass,
        freezer,
        "order_stored",
        [
            _light("Front Porch", "light.front_porch", position=2),
            _light("Back Yard", "light.back_yard", position=0),
            _light("Garage", "light.garage", position=1),
        ],
    )
    assert _order(entry) == ["light.back_yard", "light.garage", "light.front_porch"]
    assert [l[CONF_ENTITY] for l in entry.runtime_data.lights] == _order(entry)
    assert next_light_position(entry) == 3


async def test_move_light_up_and_down_rewrites_positions(hass, freezer):
    entry = await _setup(
        hass,
        freezer,
        "order_move",
        [
            _light("Front Porch", "light.front_porch"),
            _light("Back Yard", "light.back_yard"),
            _light("Garage", "light.garage"),
        ],
    )

    await hass.services.async_call(
        DOMAIN,
        SERVICE_MOVE_LIGHT,
        {ATTR_LIGHT_ENTITY: "light.garage", ATTR_DIRECTION: "up"},
        blocking=True,
    )
    await hass.async_block_till_done()
    assert _order(entry) == ["light.front_porch", "light.garage", "light.back_yard"]
    # Every light now has a real stored position, legacy ones included.
    assert sorted(s.data[CONF_POSITION] for s in ordered_light_subentries(entry)) == [0, 1, 2]
    # Sensors republish right away -- no waiting for the next refresh.
    assert _position_attr(hass, "sensor.garage_schedule") == 1
    assert _position_attr(hass, "sensor.back_yard_schedule") == 2

    await hass.services.async_call(
        DOMAIN,
        SERVICE_MOVE_LIGHT,
        {ATTR_LIGHT_ENTITY: "light.front_porch", ATTR_DIRECTION: "down"},
        blocking=True,
    )
    await hass.async_block_till_done()
    assert _order(entry) == ["light.garage", "light.front_porch", "light.back_yard"]


async def test_move_past_either_end_is_a_no_op(hass, freezer):
    entry = await _setup(
        hass,
        freezer,
        "order_ends",
        [_light("Front Porch", "light.front_porch"), _light("Back Yard", "light.back_yard")],
    )
    coordinator = entry.runtime_data
    await coordinator.async_move_light("light.front_porch", "up")
    await coordinator.async_move_light("light.back_yard", "down")
    assert _order(entry) == ["light.front_porch", "light.back_yard"]
    assert all(CONF_POSITION not in s.data for s in entry.subentries.values())


async def test_move_unknown_light_raises(hass, freezer):
    entry = await _setup(hass, freezer, "order_unknown", [_light("Front Porch", "light.front_porch")])
    with pytest.raises(ServiceValidationError):
        await entry.runtime_data.async_move_light("light.not_configured", "up")


async def test_new_light_goes_last_and_edit_keeps_its_place(hass, freezer):
    entry = await _setup(
        hass,
        freezer,
        "order_flows",
        [
            _light("Front Porch", "light.front_porch", position=1),
            _light("Back Yard", "light.back_yard", position=0),
        ],
    )

    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, LIGHT_SUBENTRY_TYPE), context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"],
        {
            CONF_NAME: "Garage",
            CONF_ENTITY: "light.garage",
            CONF_START_TYPE: "sunset",
            CONF_FADE_IN: "30",
            CONF_FADE_OUT: "120",
            CONF_WARMWHITE_ENABLED: True,
        },
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    entry = hass.config_entries.async_get_entry(entry.entry_id)
    assert _order(entry) == ["light.back_yard", "light.front_porch", "light.garage"]

    front_porch_id = next(
        sid for sid, s in entry.subentries.items() if s.data[CONF_ENTITY] == "light.front_porch"
    )
    result = await entry.start_subentry_reconfigure_flow(hass, front_porch_id)
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"],
        {
            CONF_NAME: "Front Porch Renamed",
            CONF_ENTITY: "light.front_porch",
            CONF_START_TYPE: "sunset",
            CONF_FADE_IN: "60",
            CONF_FADE_OUT: "120",
            CONF_WARMWHITE_ENABLED: True,
        },
    )
    assert result["reason"] == "reconfigure_successful"
    await hass.async_block_till_done()
    entry = hass.config_entries.async_get_entry(entry.entry_id)
    assert entry.subentries[front_porch_id].data[CONF_POSITION] == 1
    assert _order(entry) == ["light.back_yard", "light.front_porch", "light.garage"]
