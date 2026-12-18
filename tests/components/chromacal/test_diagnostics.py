"""Download diagnostics: useful for a bug report, with nothing personal in it."""

from __future__ import annotations

import json

from homeassistant.helpers.json import JSONEncoder
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.chromacal.const import DOMAIN
from custom_components.chromacal.diagnostics import async_get_config_entry_diagnostics

PERSONAL = (
    "Grandmas Porch",
    "Back Yard Zone",
    "light.grandmas_porch",
    "notify.mobile_app_grandmas_phone",
    "Grandmas Birthday",
)

ENTRY_DATA = {
    "region": "us",
    "categories": {"federal": True, "personal": True},
    "lights": [
        {
            "name": "Grandmas Porch",
            "zone": "Back Yard Zone",
            "entity": "light.grandmas_porch",
            "start_type": "sunset",
            "start_time": "19:00",
            "end_type": "time",
            "end_time": "23:00",
            "fade_in": 30,
            "fade_out": 120,
            "warmwhite_time": "22:00",
            "warmwhite_enabled": True,
            "verify_off_enabled": True,
            "verify_off_notify_service": "notify.mobile_app_grandmas_phone",
        }
    ],
}


async def test_diagnostics_explain_the_setup_without_personal_details(hass, freezer):
    freezer.move_to("2026-07-04 21:00:00-05:00")
    await hass.config.async_set_time_zone("America/Chicago")
    hass.states.async_set("light.grandmas_porch", "on", {"color_mode": "rgb", "rgb_color": [255, 0, 0]})
    entry = MockConfigEntry(domain=DOMAIN, data=ENTRY_DATA, entry_id="test_diag")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await entry.runtime_data.async_create_custom_event(
        {"name": "Grandmas Birthday", "colors": ["#123456"], "start_month": 7,
         "start_day": 4, "end_month": 7, "end_day": 4}
    )
    await hass.services.async_call(
        DOMAIN, "set_tonight_pick", {"event_name": "Grandmas Birthday"}, blocking=True
    )

    result = await async_get_config_entry_diagnostics(hass, entry)
    text = json.dumps(result, cls=JSONEncoder)

    for detail in PERSONAL:
        assert detail not in text, detail
    light = result["lights"][0]
    assert light["id"] == "light_1"
    assert light["light"]["rgb_color"] == [255, 0, 0]
    assert light["notify_service_set"] is True
    assert light["settings"]["end_time"] == "23:00"
    assert result["region"] == "us"
    assert result["custom_events"][0]["lights"] == []
    assert result["tonight_pick"] == "**REDACTED**"
    assert any(e["name"] == "Independence Day" for e in result["upcoming_events"])
