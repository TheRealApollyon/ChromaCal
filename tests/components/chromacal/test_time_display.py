"""Configured times saved as "HH:MM:SS" (HA's TimeSelector quirk) must show
as "HH:MM" in the panel, and new saves must store "HH:MM"."""

from __future__ import annotations

from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.chromacal.const import (
    CONF_END_TIME,
    CONF_ENTITY,
    CONF_FADE_IN,
    CONF_FADE_OUT,
    CONF_NAME,
    CONF_START_TIME,
    CONF_START_TYPE,
    CONF_WARMWHITE_ENABLED,
    CONF_WARMWHITE_TIME,
    DOMAIN,
    LIGHT_SUBENTRY_TYPE,
)

LIGHT_DATA = {
    "name": "Front Porch",
    "zone": "",
    "entity": "light.front_porch",
    "start_type": "sunset",
    "start_time": "19:00",
    "end_type": "time",
    "end_time": "23:00",
    "fade_in": 30,
    "fade_out": 120,
    "warmwhite_time": "22:00:00",  # as HA's TimeSelector really saves it
    "warmwhite_enabled": True,
}


async def _setup(hass, freezer) -> MockConfigEntry:
    freezer.move_to("2026-12-07 12:00:00-06:00")
    await hass.config.async_set_time_zone("America/Chicago")
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={"region": "us", "categories": {"federal": True}},
        entry_id="time_display",
        version=2,
        subentries_data=[
            {
                "subentry_type": LIGHT_SUBENTRY_TYPE,
                "title": "Front Porch",
                "unique_id": None,
                "data": LIGHT_DATA,
            }
        ],
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_stored_seconds_are_published_as_hhmm(hass, freezer):
    await _setup(hass, freezer)
    attrs = hass.states.get("sensor.front_porch_schedule").attributes
    assert attrs["warmwhite_time"] == "22:00"


async def test_editing_a_light_stores_hhmm(hass, freezer):
    entry = await _setup(hass, freezer)
    subentry_id = next(iter(entry.subentries))

    result = await entry.start_subentry_reconfigure_flow(hass, subentry_id)
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"],
        {
            CONF_NAME: "Front Porch",
            CONF_ENTITY: "light.front_porch",
            CONF_START_TYPE: "time",
            CONF_START_TIME: "18:30:00",
            CONF_END_TIME: "23:00:00",
            CONF_FADE_IN: "30",
            CONF_FADE_OUT: "120",
            CONF_WARMWHITE_TIME: "21:45:00",
            CONF_WARMWHITE_ENABLED: True,
        },
    )
    assert result["reason"] == "reconfigure_successful"
    await hass.async_block_till_done()

    data = hass.config_entries.async_get_entry(entry.entry_id).subentries[subentry_id].data
    assert data[CONF_START_TIME] == "18:30"
    assert data[CONF_END_TIME] == "23:00"
    assert data[CONF_WARMWHITE_TIME] == "21:45"
