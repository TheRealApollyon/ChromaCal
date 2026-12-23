"""Limits on what stored settings can point at: House View paths stay on
/local/, Verify Off notifies only through notify.*, and user-created items
are capped."""

from __future__ import annotations

from dataclasses import replace
from unittest.mock import patch

import pytest
import voluptuous as vol
from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import ServiceValidationError
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_mock_service

from custom_components.chromacal.const import (
    CONF_END_TIME,
    CONF_END_TYPE,
    CONF_ENTITY,
    CONF_FADE_IN,
    CONF_FADE_OUT,
    CONF_NAME,
    CONF_START_TIME,
    CONF_START_TYPE,
    CONF_VERIFY_OFF_NOTIFY_SERVICE,
    CONF_WARMWHITE_ENABLED,
    DOMAIN,
    LIGHT_SUBENTRY_TYPE,
)
from custom_components.chromacal.validation import (
    MAX_CUSTOM_EVENTS,
    MAX_HOUSE_MARKERS,
    is_safe_house_view_path,
    is_valid_notify_service,
)

FRONT = "light.front_porch"
BACK = "light.back_yard"


def _light(name: str, entity: str) -> dict:
    return {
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
        "verify_enabled": False,
        "verify_off_enabled": True,
    }


@pytest.fixture
async def entry(hass, freezer):
    freezer.move_to("2026-11-10 21:00:00-06:00")
    await hass.config.async_set_time_zone("America/Chicago")
    hass.states.async_set("sun.sun", "below_horizon", {"next_setting": "2026-11-10T23:00:00+00:00"})
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            "region": "us",
            "categories": {"federal": True, "personal": True},
            "lights": [_light("Front Porch", FRONT)],
        },
        entry_id="validation_entry",
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


# ── Pure checks ─────────────────────────────────────────────────────


@pytest.mark.parametrize(
    "path",
    ["", "/local/house.png", "/local/plans/house v2.glb", "/local/my-house_(1).jpg"],
)
def test_safe_house_view_paths(path):
    assert is_safe_house_view_path(path)


@pytest.mark.parametrize(
    "path",
    [
        "https://example.com/house.png",
        "//example.com/house.png",
        "/api/states",
        "/local/../secrets.yaml",
        "/local//example.com/x.png",
        "local/house.png",
        "javascript:alert(1)",
        "/local/house.png?x=<script>",
    ],
)
def test_unsafe_house_view_paths(path):
    assert not is_safe_house_view_path(path)


@pytest.mark.parametrize("service", ["", "notify.mobile_app_my_phone", "notify.notify"])
def test_valid_notify_services(service):
    assert is_valid_notify_service(service)


@pytest.mark.parametrize(
    "service", ["lock.unlock", "script.open_garage", "notify", "notify.", "notify.Bad Name"]
)
def test_invalid_notify_services(service):
    assert not is_valid_notify_service(service)


# ── House View ──────────────────────────────────────────────────────


async def test_set_house_view_rejects_an_outside_url(hass, entry):
    coordinator = entry.runtime_data
    with pytest.raises(ServiceValidationError):
        await coordinator.async_set_house_view("2d", "https://example.com/house.png")
    assert coordinator.house_view_path == ""


async def test_set_house_view_service_rejects_traversal(hass, entry):
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN, "set_house_view", {"mode": "2d", "path": "/local/../secrets.yaml"}, blocking=True
        )


async def test_set_house_view_accepts_local_path(hass, entry):
    await hass.services.async_call(
        DOMAIN, "set_house_view", {"mode": "2d", "path": "/local/house.png"}, blocking=True
    )
    assert entry.runtime_data.house_view_path == "/local/house.png"


async def test_marker_coordinates_must_be_finite(hass, entry):
    with pytest.raises(vol.Invalid):
        await hass.services.async_call(
            DOMAIN, "add_house_marker", {"mode": "2d", "x": "nan", "y": 0.5}, blocking=True
        )


async def test_marker_count_is_capped(hass, entry):
    coordinator = entry.runtime_data
    coordinator.house_view_markers = [
        {"id": str(i), "mode": "2d", "file": "", "x": 0.1, "y": 0.1, "z": None, "light_entity": None}
        for i in range(MAX_HOUSE_MARKERS)
    ]
    with pytest.raises(ServiceValidationError):
        await coordinator.async_add_house_marker("2d", 0.5, 0.5, None)
    assert len(coordinator.house_view_markers) == MAX_HOUSE_MARKERS


# ── Custom events ───────────────────────────────────────────────────


async def test_custom_event_count_is_capped(hass, entry):
    coordinator = entry.runtime_data
    coordinator.custom_events = [object()] * MAX_CUSTOM_EVENTS
    with pytest.raises(ServiceValidationError):
        await coordinator.async_create_custom_event(
            {"name": "Game Night", "colors": ("#123456",), "start_month": 11, "start_day": 10,
             "end_month": 11, "end_day": 10}
        )


# ── Verify Off notify target ────────────────────────────────────────


async def test_verify_off_ignores_a_non_notify_target(hass, entry):
    unlock_calls = async_mock_service(hass, "lock", "unlock")
    coordinator = entry.runtime_data
    light = replace(coordinator.light_config_for(FRONT), verify_off_notify_service="lock.unlock")
    hass.states.async_set(FRONT, "on")

    with patch("custom_components.chromacal.coordinator.persistent_notification.async_create"):
        await coordinator._run_verify_off_check(FRONT, light)
    await hass.async_block_till_done()

    assert unlock_calls == []


async def test_add_light_form_rejects_a_non_notify_target(hass, entry):
    base_input = {
        CONF_NAME: "Back Yard",
        CONF_ENTITY: BACK,
        CONF_START_TYPE: "sunset",
        CONF_FADE_IN: "30",
        CONF_FADE_OUT: "120",
        CONF_WARMWHITE_ENABLED: True,
    }
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, LIGHT_SUBENTRY_TYPE), context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {**base_input, CONF_VERIFY_OFF_NOTIFY_SERVICE: "lock.unlock"}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {CONF_VERIFY_OFF_NOTIFY_SERVICE: "invalid_notify_service"}

    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {**base_input, CONF_VERIFY_OFF_NOTIFY_SERVICE: "notify.mobile_app_my_phone"}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"][CONF_VERIFY_OFF_NOTIFY_SERVICE] == "notify.mobile_app_my_phone"
    await hass.async_block_till_done()


async def test_add_light_form_rejects_an_off_time_after_midnight(hass, entry):
    base_input = {
        CONF_NAME: "Back Yard",
        CONF_ENTITY: BACK,
        CONF_START_TYPE: "sunset",
        CONF_FADE_IN: "30",
        CONF_FADE_OUT: "120",
        CONF_WARMWHITE_ENABLED: True,
    }
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, LIGHT_SUBENTRY_TYPE), context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {**base_input, CONF_END_TIME: "00:30:00"}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {CONF_END_TIME: "end_time_not_evening"}

    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {**base_input, CONF_END_TIME: "23:30:00"}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"][CONF_END_TIME] == "23:30"
    assert result["data"][CONF_END_TYPE] == "time"
    await hass.async_block_till_done()


async def test_add_light_form_rejects_a_fixed_start_after_the_off_time(hass, entry):
    base_input = {
        CONF_NAME: "Back Yard",
        CONF_ENTITY: BACK,
        CONF_START_TYPE: "time",
        CONF_END_TIME: "22:00:00",
        CONF_FADE_IN: "30",
        CONF_FADE_OUT: "120",
        CONF_WARMWHITE_ENABLED: True,
    }
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, LIGHT_SUBENTRY_TYPE), context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {**base_input, CONF_START_TIME: "22:00:00"}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {CONF_START_TIME: "start_after_end"}

    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {**base_input, CONF_START_TIME: "19:45:00"}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"][CONF_START_TYPE] == "time"
    assert result["data"][CONF_START_TIME] == "19:45"
    await hass.async_block_till_done()


@pytest.mark.parametrize(
    ("service", "data"),
    [
        ("set_tonight_pick", {"event_name": "x" * 101}),
        ("set_color_override", {"event_name": "x" * 101, "colors": ["#FF0000"]}),
        ("reset_color_override", {"event_name": ""}),
        ("remove_house_marker", {"marker_id": "x" * 65}),
        ("delete_custom_event", {"event_id": "x" * 65}),
    ],
)
async def test_free_text_service_fields_are_bounded(hass, entry, service, data):
    with pytest.raises(vol.Invalid):
        await hass.services.async_call(DOMAIN, service, data, blocking=True)
