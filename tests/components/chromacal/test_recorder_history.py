"""HA's history database (recorder) leaves out ChromaCal's big live lists."""

from __future__ import annotations

import pytest
from homeassistant.helpers import entity_registry as er

from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.chromacal.const import DOMAIN

LIGHT_ENTITY = "light.front_porch"

ENTRY_DATA = {
    "region": "us",
    "categories": {"federal": True},
    "lights": [
        {
            "name": "Front Porch",
            "zone": "",
            "entity": LIGHT_ENTITY,
            "start_type": "sunset",
            "start_time": "19:00",
            "end_type": "time",
            "end_time": "23:00",
            "fade_in": 30,
            "fade_out": 120,
            "warmwhite_time": "22:00",
            "warmwhite_enabled": True,
        }
    ],
}


async def _setup_entry(hass, entry_id: str) -> MockConfigEntry:
    entry = MockConfigEntry(domain=DOMAIN, data=ENTRY_DATA, entry_id=entry_id)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(recorder_mock, enable_custom_integrations):
    """The recorder has to start before hass, so it comes first here."""
    yield


async def test_marker_and_event_lists_stay_out_of_history(hass):
    """The panel reads these lists live; HA's history database shouldn't
    store a fresh copy on every marker drag."""
    from homeassistant.components.recorder.history import get_significant_states
    from homeassistant.util import dt as dt_util
    from pytest_homeassistant_custom_component.components.recorder.common import (
        async_wait_recording_done,
    )

    start = dt_util.utcnow()
    entry = await _setup_entry(hass, "test_house_view_history")
    await entry.runtime_data.async_add_house_marker("3d", 1.0, 2.0, 3.0, light_entity=LIGHT_ENTITY)
    await hass.async_block_till_done()
    await async_wait_recording_done(hass)

    registry = er.async_get(hass)
    house = registry.async_get_entity_id("sensor", DOMAIN, "test_house_view_history_house_view")
    upcoming = registry.async_get_entity_id("sensor", DOMAIN, "test_house_view_history_upcoming_events")
    assert hass.states.get(house).attributes["markers"]  # still live for the panel

    history = await hass.async_add_executor_job(
        get_significant_states, hass, start, None, [house, upcoming]
    )
    assert history[house] and history[upcoming]
    for state in history[house]:
        assert "markers" not in state.attributes
        assert "other_marker_files" not in state.attributes
        assert state.attributes["role"] == "house_view"
    for state in history[upcoming]:
        assert "events" not in state.attributes
