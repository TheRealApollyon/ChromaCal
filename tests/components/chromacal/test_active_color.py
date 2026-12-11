"""Active State per-color breakdown: the schedule sensor's
active_color_event/active_color_index must track exactly what the fire
path sends, and must push a fresh state when the color steps."""

from __future__ import annotations

import homeassistant.util.dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_mock_service

from custom_components.chromacal.const import DOMAIN

LIGHT_ENTITY = "light.front_porch"
SENSOR = "sensor.front_porch_schedule"
INDEPENDENCE_DAY = ["#DC143C", "#FFFFFF", "#0032D2"]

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


async def _setup(hass, entry_id: str):
    hass.states.async_set("sun.sun", "below_horizon", {"next_setting": "2026-07-05T01:00:00+00:00"})
    entry = MockConfigEntry(domain=DOMAIN, data=ENTRY_DATA, entry_id=entry_id)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    coordinator = entry.runtime_data
    await coordinator.async_refresh()  # past the observe-only first refresh
    await hass.async_block_till_done()
    return coordinator


def _attrs(hass) -> dict:
    return hass.states.get(SENSOR).attributes


def _hex_to_rgb(hex_color: str) -> list[int]:
    h = hex_color.lstrip("#")
    return [int(h[i : i + 2], 16) for i in (0, 2, 4)]


async def test_active_index_moves_with_the_firing_color(hass, freezer):
    # Sunset 20:00 local -> Independence Day starts 20:00; 21:00:30 is
    # 60.5 min in -> index 60 % 3 = 0.
    freezer.move_to("2026-07-04 21:00:30-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    turn_on = async_mock_service(hass, "light", "turn_on")
    coordinator = await _setup(hass, "active_color_moves")

    attrs = _attrs(hass)
    assert attrs["active_color_event"] == "Independence Day"
    assert attrs["colors"] == INDEPENDENCE_DAY
    assert attrs["active_color_index"] == 0
    assert turn_on[-1].data["rgb_color"] == _hex_to_rgb(INDEPENDENCE_DAY[0])

    for minute, expected in ((1, 1), (2, 2), (3, 0)):
        freezer.move_to(f"2026-07-04 21:0{minute}:30-05:00")
        await coordinator.async_recheck_color_cycle(dt_util.now())
        await hass.async_block_till_done()
        index = _attrs(hass)["active_color_index"]
        assert index == expected
        # ON row matches what really fired on the light.
        assert turn_on[-1].data["rgb_color"] == _hex_to_rgb(INDEPENDENCE_DAY[index])


async def test_no_active_color_during_warm_white(hass, freezer):
    freezer.move_to("2026-07-04 22:15:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    async_mock_service(hass, "light", "turn_on")
    await _setup(hass, "active_color_warm")
    attrs = _attrs(hass)
    assert attrs["active_color_index"] is None
    assert attrs["active_color_event"] is None


async def test_no_active_color_while_an_override_owns_the_light(hass, freezer):
    freezer.move_to("2026-07-04 21:00:30-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    async_mock_service(hass, "light", "turn_on")
    coordinator = await _setup(hass, "active_color_override")
    await coordinator.async_fire_force_white(LIGHT_ENTITY)
    await hass.async_block_till_done()
    assert _attrs(hass)["active_color_index"] is None


async def test_recheck_does_not_push_an_update_when_nothing_moved(hass, freezer):
    freezer.move_to("2026-07-04 21:00:10-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    async_mock_service(hass, "light", "turn_on")
    coordinator = await _setup(hass, "active_color_quiet")
    await coordinator.async_recheck_color_cycle(dt_util.now())
    await hass.async_block_till_done()
    before = hass.states.get(SENSOR).last_updated

    freezer.move_to("2026-07-04 21:00:40-05:00")  # same minute, same index
    await coordinator.async_recheck_color_cycle(dt_util.now())
    await hass.async_block_till_done()
    assert hass.states.get(SENSOR).last_updated == before
