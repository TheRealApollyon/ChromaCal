"""Tests for House View: coordinator state/persistence, the
chromacal.set_house_view / add_house_marker / assign_house_marker /
remove_house_marker services, and the sensor that exposes all of it to
the panel.

Mirrors test_tonight_pick_and_color_override.py's structure -- House View
is persisted to config entry OPTIONS the same way, mutated via services
the same way, and exposed to the frontend via a sensor's
extra_state_attributes the same way.
"""

from __future__ import annotations

import pytest
import voluptuous as vol
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.chromacal.const import (
    ATTR_LIGHT_ENTITY,
    ATTR_MARKER_ID,
    ATTR_MODE,
    ATTR_PART,
    ATTR_PATH,
    ATTR_SIZE,
    ATTR_X,
    ATTR_Y,
    ATTR_Z,
    CONF_HOUSE_VIEW_MARKERS,
    CONF_HOUSE_VIEW_MODE,
    CONF_HOUSE_VIEW_PATH,
    CONF_HOUSE_VIEW_PATH_2D,
    CONF_HOUSE_VIEW_PATH_3D,
    DOMAIN,
    SERVICE_ADD_HOUSE_MARKER,
    SERVICE_ASSIGN_HOUSE_MARKER,
    SERVICE_REMOVE_HOUSE_MARKER,
    SERVICE_SET_HOUSE_MARKER_SIZES,
    SERVICE_SET_HOUSE_VIEW,
    SERVICE_UPDATE_HOUSE_MARKER,
)
from custom_components.chromacal.validation import MAX_HOUSE_MARKERS, MAX_SAVED_HOUSE_MARKERS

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


async def test_defaults_before_any_configuration(hass):
    entry = await _setup_entry(hass, "test_house_view_defaults")
    coordinator = entry.runtime_data

    assert coordinator.house_view_mode == "2d"
    assert coordinator.house_view_path == ""
    assert coordinator.house_view_markers == []


async def test_set_house_view_persists_mode_and_path(hass):
    entry = await _setup_entry(hass, "test_house_view_set")
    coordinator = entry.runtime_data

    await coordinator.async_set_house_view("3d", "/local/myhouse.glb")
    assert coordinator.house_view_mode == "3d"
    assert coordinator.house_view_path == "/local/myhouse.glb"

    live_entry = hass.config_entries.async_get_entry(entry.entry_id)
    assert live_entry.options[CONF_HOUSE_VIEW_MODE] == "3d"
    assert live_entry.options[CONF_HOUSE_VIEW_PATH] == "/local/myhouse.glb"


async def test_add_assign_remove_marker(hass):
    entry = await _setup_entry(hass, "test_house_view_marker_lifecycle")
    coordinator = entry.runtime_data

    await coordinator.async_add_house_marker("2d", 0.25, 0.5, None)
    assert len(coordinator.house_view_markers) == 1
    marker = coordinator.house_view_markers[0]
    assert marker["mode"] == "2d"
    assert marker["x"] == 0.25
    assert marker["y"] == 0.5
    assert marker["z"] is None
    assert marker["light_entity"] is None
    # A generated id, not list position -- see CONF_HOUSE_VIEW_MARKERS.
    marker_id = marker["id"]
    assert isinstance(marker_id, str) and marker_id

    await coordinator.async_assign_house_marker(marker_id, LIGHT_ENTITY)
    assert coordinator.house_view_markers[0]["light_entity"] == LIGHT_ENTITY

    live_entry = hass.config_entries.async_get_entry(entry.entry_id)
    assert live_entry.options[CONF_HOUSE_VIEW_MARKERS][0]["light_entity"] == LIGHT_ENTITY

    await coordinator.async_remove_house_marker(marker_id)
    assert coordinator.house_view_markers == []
    live_entry = hass.config_entries.async_get_entry(entry.entry_id)
    assert live_entry.options[CONF_HOUSE_VIEW_MARKERS] == []


async def test_assign_unknown_marker_id_is_a_silent_no_op(hass):
    """Same idiom as async_reset_color_override's pop(..., None) -- a
    stale/racing marker_id doesn't raise."""
    entry = await _setup_entry(hass, "test_house_view_unknown_marker")
    coordinator = entry.runtime_data

    await coordinator.async_assign_house_marker("does-not-exist", LIGHT_ENTITY)
    assert coordinator.house_view_markers == []

    await coordinator.async_remove_house_marker("does-not-exist")
    assert coordinator.house_view_markers == []


async def test_assign_house_marker_rejects_non_light_entity(hass):
    """Security-review finding: assign_house_marker's light_entity used to
    accept any syntactically-valid entity_id in the instance (cv.entity_id
    alone doesn't check domain), even though a marker only ever means
    "one of ChromaCal's own configured lights" and the UI picker already
    only ever offers those. Now constrained with cv.entity_domain("light")."""
    entry = await _setup_entry(hass, "test_house_view_wrong_domain")
    coordinator = entry.runtime_data
    await coordinator.async_add_house_marker("2d", 0.1, 0.2, None)
    marker_id = coordinator.house_view_markers[0]["id"]

    with pytest.raises(vol.Invalid):
        await hass.services.async_call(
            DOMAIN,
            SERVICE_ASSIGN_HOUSE_MARKER,
            {ATTR_MARKER_ID: marker_id, ATTR_LIGHT_ENTITY: "switch.chromacal_emergency_mode"},
            blocking=True,
        )

    # A real light entity is still accepted.
    await hass.services.async_call(
        DOMAIN,
        SERVICE_ASSIGN_HOUSE_MARKER,
        {ATTR_MARKER_ID: marker_id, ATTR_LIGHT_ENTITY: LIGHT_ENTITY},
        blocking=True,
    )
    assert coordinator.house_view_markers[0]["light_entity"] == LIGHT_ENTITY


async def test_house_view_survives_reload(hass):
    entry = await _setup_entry(hass, "test_house_view_reload")
    coordinator = entry.runtime_data

    await coordinator.async_set_house_view("2d", "/local/myhouse.png")
    await coordinator.async_add_house_marker("2d", 0.1, 0.2, None)
    marker_id = coordinator.house_view_markers[0]["id"]
    await coordinator.async_assign_house_marker(marker_id, LIGHT_ENTITY)

    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()

    live_entry = hass.config_entries.async_get_entry(entry.entry_id)
    reloaded_coordinator = live_entry.runtime_data
    assert reloaded_coordinator.house_view_mode == "2d"
    assert reloaded_coordinator.house_view_path == "/local/myhouse.png"
    assert len(reloaded_coordinator.house_view_markers) == 1
    assert reloaded_coordinator.house_view_markers[0]["light_entity"] == LIGHT_ENTITY


async def test_services_are_registered_and_mutate_coordinator_state(hass):
    entry = await _setup_entry(hass, "test_house_view_services")
    coordinator = entry.runtime_data

    assert hass.services.has_service(DOMAIN, SERVICE_SET_HOUSE_VIEW)
    assert hass.services.has_service(DOMAIN, SERVICE_ADD_HOUSE_MARKER)
    assert hass.services.has_service(DOMAIN, SERVICE_ASSIGN_HOUSE_MARKER)
    assert hass.services.has_service(DOMAIN, SERVICE_REMOVE_HOUSE_MARKER)

    await hass.services.async_call(
        DOMAIN,
        SERVICE_SET_HOUSE_VIEW,
        {ATTR_MODE: "3d", ATTR_PATH: "/local/myhouse.glb"},
        blocking=True,
    )
    assert coordinator.house_view_mode == "3d"

    await hass.services.async_call(
        DOMAIN,
        SERVICE_ADD_HOUSE_MARKER,
        {ATTR_MODE: "3d", ATTR_X: 1.0, ATTR_Y: 2.0, ATTR_Z: 3.0},
        blocking=True,
    )
    assert len(coordinator.house_view_markers) == 1
    marker_id = coordinator.house_view_markers[0]["id"]
    assert coordinator.house_view_markers[0]["z"] == 3.0

    await hass.services.async_call(
        DOMAIN,
        SERVICE_ASSIGN_HOUSE_MARKER,
        {ATTR_MARKER_ID: marker_id, ATTR_LIGHT_ENTITY: LIGHT_ENTITY},
        blocking=True,
    )
    assert coordinator.house_view_markers[0]["light_entity"] == LIGHT_ENTITY

    await hass.services.async_call(
        DOMAIN, SERVICE_REMOVE_HOUSE_MARKER, {ATTR_MARKER_ID: marker_id}, blocking=True
    )
    assert coordinator.house_view_markers == []


async def test_services_removed_on_unload(hass):
    entry = await _setup_entry(hass, "test_house_view_services_unload")

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    assert not hass.services.has_service(DOMAIN, SERVICE_SET_HOUSE_VIEW)
    assert not hass.services.has_service(DOMAIN, SERVICE_ADD_HOUSE_MARKER)
    assert not hass.services.has_service(DOMAIN, SERVICE_ASSIGN_HOUSE_MARKER)
    assert not hass.services.has_service(DOMAIN, SERVICE_REMOVE_HOUSE_MARKER)


async def test_house_view_sensor_exposes_config_to_the_panel(hass):
    """The panel's entire House View data model comes from this sensor's
    attributes (mirrors how the Upcoming Events sensor feeds the
    Tonight's Pick/Color Override UI) -- not from the coordinator
    directly, since the panel only ever reads HA entity states."""
    entry = await _setup_entry(hass, "test_house_view_sensor")
    coordinator = entry.runtime_data

    registry = er.async_get(hass)
    entity_id = registry.async_get_entity_id("sensor", DOMAIN, "test_house_view_sensor_house_view")
    assert entity_id is not None

    state = hass.states.get(entity_id)
    assert state.state == "0"
    assert state.attributes["role"] == "house_view"
    assert state.attributes["mode"] == "2d"
    assert state.attributes["path"] == ""
    assert state.attributes["markers"] == []

    await coordinator.async_set_house_view("3d", "/local/myhouse.glb")
    await coordinator.async_add_house_marker("3d", 1.0, 2.0, 3.0)
    marker_id = coordinator.house_view_markers[0]["id"]
    await coordinator.async_assign_house_marker(marker_id, LIGHT_ENTITY)
    await hass.async_block_till_done()

    state = hass.states.get(entity_id)
    assert state.state == "1"
    assert state.attributes["mode"] == "3d"
    assert state.attributes["path"] == "/local/myhouse.glb"
    assert state.attributes["markers"] == [
        {
            "id": marker_id,
            "mode": "3d",
            "x": 1.0,
            "y": 2.0,
            "z": 3.0,
            "light_entity": LIGHT_ENTITY,
        }
    ]


# ── Moving and resizing a placed marker ────────────────────────────────────


async def test_update_marker_moves_and_resizes_only_what_is_given(hass):
    entry = await _setup_entry(hass, "test_house_view_update_marker")
    coordinator = entry.runtime_data
    await coordinator.async_add_house_marker("3d", 1.0, 2.0, 3.0)
    marker_id = coordinator.house_view_markers[0]["id"]
    await coordinator.async_assign_house_marker(marker_id, LIGHT_ENTITY)

    await hass.services.async_call(
        DOMAIN,
        SERVICE_UPDATE_HOUSE_MARKER,
        {ATTR_MARKER_ID: marker_id, ATTR_X: 1.5, ATTR_Y: 2.5, ATTR_Z: 3.5},
        blocking=True,
    )
    marker = coordinator.house_view_markers[0]
    assert (marker["x"], marker["y"], marker["z"]) == (1.5, 2.5, 3.5)
    assert marker["light_entity"] == LIGHT_ENTITY  # untouched

    await hass.services.async_call(
        DOMAIN, SERVICE_UPDATE_HOUSE_MARKER, {ATTR_MARKER_ID: marker_id, ATTR_SIZE: 0.5}, blocking=True
    )
    marker = coordinator.house_view_markers[0]
    assert marker["size"] == 0.5
    assert marker["x"] == 1.5  # untouched

    live_entry = hass.config_entries.async_get_entry(entry.entry_id)
    assert live_entry.options[CONF_HOUSE_VIEW_MARKERS][0]["size"] == 0.5


async def test_update_unknown_marker_is_a_silent_no_op(hass):
    entry = await _setup_entry(hass, "test_house_view_update_unknown")
    coordinator = entry.runtime_data
    await coordinator.async_add_house_marker("2d", 0.25, 0.5, None)
    before = list(coordinator.house_view_markers)

    await coordinator.async_update_house_marker("no-such-marker", {"x": 0.9})
    assert coordinator.house_view_markers == before


@pytest.mark.parametrize("size", [0.1, 5, -1])
async def test_update_marker_rejects_out_of_range_size(hass, size):
    entry = await _setup_entry(hass, f"test_house_view_update_size_{size}")
    coordinator = entry.runtime_data
    await coordinator.async_add_house_marker("2d", 0.25, 0.5, None)
    marker_id = coordinator.house_view_markers[0]["id"]

    with pytest.raises(vol.Invalid):
        await hass.services.async_call(
            DOMAIN, SERVICE_UPDATE_HOUSE_MARKER, {ATTR_MARKER_ID: marker_id, ATTR_SIZE: size}, blocking=True
        )
    assert "size" not in coordinator.house_view_markers[0]


async def test_set_marker_sizes_changes_only_that_modes_markers(hass):
    entry = await _setup_entry(hass, "test_house_view_set_sizes")
    coordinator = entry.runtime_data
    await coordinator.async_add_house_marker("2d", 0.1, 0.1, None)
    await coordinator.async_add_house_marker("2d", 0.2, 0.2, None)
    await coordinator.async_add_house_marker("3d", 1.0, 1.0, 1.0)

    await hass.services.async_call(
        DOMAIN, SERVICE_SET_HOUSE_MARKER_SIZES, {ATTR_MODE: "2d", ATTR_SIZE: 0.6}, blocking=True
    )

    sizes = [(m["mode"], m.get("size")) for m in coordinator.house_view_markers]
    assert sizes == [("2d", 0.6), ("2d", 0.6), ("3d", None)]
    live_entry = hass.config_entries.async_get_entry(entry.entry_id)
    assert [m.get("size") for m in live_entry.options[CONF_HOUSE_VIEW_MARKERS]] == [0.6, 0.6, None]


# ── Duplicate (add with size/light) and lighting up a model part ───────────


async def test_add_marker_can_copy_size_light_and_part(hass):
    entry = await _setup_entry(hass, "test_house_view_add_copy")
    coordinator = entry.runtime_data
    await hass.services.async_call(
        DOMAIN,
        SERVICE_ADD_HOUSE_MARKER,
        {
            ATTR_MODE: "3d", ATTR_X: 1.0, ATTR_Y: 0.5, ATTR_Z: 9.0,
            ATTR_SIZE: 0.5, ATTR_LIGHT_ENTITY: LIGHT_ENTITY, ATTR_PART: "0/57",
        },
        blocking=True,
    )
    marker = coordinator.house_view_markers[0]
    assert (marker["size"], marker["light_entity"], marker["part"]) == (0.5, LIGHT_ENTITY, "0/57")


async def test_plain_add_stores_no_size_or_part(hass):
    entry = await _setup_entry(hass, "test_house_view_add_plain")
    coordinator = entry.runtime_data
    await coordinator.async_add_house_marker("2d", 0.1, 0.2, None)
    assert "size" not in coordinator.house_view_markers[0]
    assert "part" not in coordinator.house_view_markers[0]


@pytest.mark.parametrize("part", ["abc", "../0", "0//1", "/0", "1" * 201])
async def test_add_marker_rejects_a_malformed_part(hass, part):
    await _setup_entry(hass, f"test_house_view_bad_part_{len(part)}_{part[:2]}")
    with pytest.raises(vol.Invalid):
        await hass.services.async_call(
            DOMAIN,
            SERVICE_ADD_HOUSE_MARKER,
            {ATTR_MODE: "3d", ATTR_X: 0, ATTR_Y: 0, ATTR_Z: 0, ATTR_PART: part},
            blocking=True,
        )


async def test_update_marker_can_attach_and_detach_a_part(hass):
    entry = await _setup_entry(hass, "test_house_view_update_part")
    coordinator = entry.runtime_data
    await coordinator.async_add_house_marker("3d", 1.0, 2.0, 3.0)
    marker_id = coordinator.house_view_markers[0]["id"]

    await hass.services.async_call(
        DOMAIN, SERVICE_UPDATE_HOUSE_MARKER, {ATTR_MARKER_ID: marker_id, ATTR_PART: "0/3/1"}, blocking=True
    )
    assert coordinator.house_view_markers[0]["part"] == "0/3/1"

    await hass.services.async_call(
        DOMAIN, SERVICE_UPDATE_HOUSE_MARKER, {ATTR_MARKER_ID: marker_id, ATTR_PART: None}, blocking=True
    )
    assert coordinator.house_view_markers[0]["part"] is None


# ── One saved file per view (2D picture, 3D model) ─────────────────────────


async def test_2d_and_3d_each_keep_their_own_file(hass):
    entry = await _setup_entry(hass, "test_house_view_two_slots")
    coordinator = entry.runtime_data
    await coordinator.async_set_house_view("2d", "/local/front.jpg")
    await coordinator.async_set_house_view("3d", "/local/house.glb")

    assert coordinator.house_view_paths == {"2d": "/local/front.jpg", "3d": "/local/house.glb"}
    assert coordinator.house_view_mode == "3d"  # the default view for new screens
    options = hass.config_entries.async_get_entry(entry.entry_id).options
    assert options[CONF_HOUSE_VIEW_PATH_2D] == "/local/front.jpg"
    assert options[CONF_HOUSE_VIEW_PATH_3D] == "/local/house.glb"
    # Still written for anyone going back to 2.13.
    assert options[CONF_HOUSE_VIEW_PATH] == "/local/house.glb"

    entity_id = er.async_get(hass).async_get_entity_id(
        "sensor", DOMAIN, "test_house_view_two_slots_house_view"
    )
    attrs = hass.states.get(entity_id).attributes
    assert (attrs["path_2d"], attrs["path_3d"]) == ("/local/front.jpg", "/local/house.glb")


@pytest.mark.parametrize(
    ("mode", "path"),
    [("3d", "/local/front.jpg"), ("2d", "/local/house.glb"), ("2d", "/local/house.gltf")],
)
async def test_a_file_goes_only_in_its_own_view(hass, mode, path):
    entry = await _setup_entry(hass, f"test_house_view_kind_{mode}_{path[-4:]}")
    coordinator = entry.runtime_data
    with pytest.raises(ServiceValidationError):
        await coordinator.async_set_house_view(mode, path)
    assert coordinator.house_view_paths == {"2d": "", "3d": ""}


@pytest.mark.parametrize(
    ("legacy_mode", "legacy_path", "expected"),
    [
        ("3d", "/local/house.glb", {"2d": "", "3d": "/local/house.glb"}),
        ("2d", "/local/front.png", {"2d": "/local/front.png", "3d": ""}),
        # Saved as 2D but it's really a model: it goes in the 3D slot.
        ("2d", "/local/house.glb", {"2d": "", "3d": "/local/house.glb"}),
        ("2d", "", {"2d": "", "3d": ""}),
    ],
)
async def test_a_pre_2_14_single_path_moves_into_the_right_slot(hass, legacy_mode, legacy_path, expected):
    entry = MockConfigEntry(
        domain=DOMAIN,
        data=ENTRY_DATA,
        options={CONF_HOUSE_VIEW_MODE: legacy_mode, CONF_HOUSE_VIEW_PATH: legacy_path},
        entry_id=f"test_house_view_legacy_{legacy_mode}_{legacy_path[-4:]}",
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.runtime_data.house_view_paths == expected


async def test_clearing_one_view_leaves_the_other(hass):
    entry = await _setup_entry(hass, "test_house_view_clear_one")
    coordinator = entry.runtime_data
    await coordinator.async_set_house_view("2d", "/local/front.jpg")
    await coordinator.async_set_house_view("3d", "/local/house.glb")
    await coordinator.async_set_house_view("2d", "")
    assert coordinator.house_view_paths == {"2d": "", "3d": "/local/house.glb"}


# ── Every file keeps its own markers (2.15.2) ───────────────────────

OUTSIDE = "/api/chromacal/house_files/outside.glb"
INSIDE = "/api/chromacal/house_files/inside.glb"


def _spots(coordinator) -> list[float]:
    return [m["x"] for m in coordinator.shown_house_markers]


async def test_each_file_keeps_its_own_markers(hass):
    entry = await _setup_entry(hass, "test_per_file")
    coordinator = entry.runtime_data
    await coordinator.async_set_house_view("3d", OUTSIDE)
    await coordinator.async_add_house_marker("3d", 1.0, 0.0, 0.0, light_entity=LIGHT_ENTITY)
    await coordinator.async_set_house_view("3d", INSIDE)
    assert _spots(coordinator) == []
    await coordinator.async_add_house_marker("3d", 2.0, 0.0, 0.0)
    await coordinator.async_set_house_view("3d", OUTSIDE)
    assert _spots(coordinator) == [1.0]
    assert coordinator.shown_house_markers[0]["light_entity"] == LIGHT_ENTITY
    await coordinator.async_set_house_view("3d", INSIDE)
    assert _spots(coordinator) == [2.0]


async def test_switching_a_model_leaves_the_pictures_markers_shown(hass):
    entry = await _setup_entry(hass, "test_per_file_modes")
    coordinator = entry.runtime_data
    await coordinator.async_set_house_view("2d", "/local/front.png")
    await coordinator.async_add_house_marker("2d", 0.25, 0.5, None)
    await coordinator.async_set_house_view("3d", OUTSIDE)
    await coordinator.async_set_house_view("3d", INSIDE)
    assert _spots(coordinator) == [0.25]


async def test_markers_per_file_survive_a_reload(hass):
    entry = await _setup_entry(hass, "test_per_file_reload")
    await entry.runtime_data.async_set_house_view("3d", OUTSIDE)
    await entry.runtime_data.async_add_house_marker("3d", 1.0, 0.0, 0.0)
    await entry.runtime_data.async_set_house_view("3d", INSIDE)
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    coordinator = entry.runtime_data
    assert _spots(coordinator) == []
    await coordinator.async_set_house_view("3d", OUTSIDE)
    assert _spots(coordinator) == [1.0]


async def _setup_old_markers(hass, entry_id: str, options: dict) -> MockConfigEntry:
    old = [
        {"id": "a", "mode": "2d", "x": 0.1, "y": 0.1, "z": None, "light_entity": LIGHT_ENTITY},
        {"id": "b", "mode": "3d", "x": 3.0, "y": 1.0, "z": 1.0, "light_entity": None},
    ]
    entry = MockConfigEntry(
        domain=DOMAIN,
        data=ENTRY_DATA,
        entry_id=entry_id,
        options={CONF_HOUSE_VIEW_MARKERS: old, **options},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_markers_from_before_2_15_2_stay_on_the_files_in_use(hass):
    entry = await _setup_old_markers(
        hass,
        "test_old_markers",
        {CONF_HOUSE_VIEW_PATH_2D: "/local/front.png", CONF_HOUSE_VIEW_PATH_3D: OUTSIDE},
    )
    coordinator = entry.runtime_data
    assert _spots(coordinator) == [0.1, 3.0]
    await coordinator.async_set_house_view("3d", INSIDE)
    assert _spots(coordinator) == [0.1]
    await coordinator.async_set_house_view("3d", OUTSIDE)
    assert _spots(coordinator) == [0.1, 3.0]


async def test_old_markers_with_no_file_go_with_the_first_one_chosen(hass):
    entry = await _setup_old_markers(hass, "test_old_no_file", {})
    coordinator = entry.runtime_data
    await coordinator.async_set_house_view("3d", OUTSIDE)
    assert _spots(coordinator) == [0.1, 3.0]
    await coordinator.async_set_house_view("3d", INSIDE)
    assert _spots(coordinator) == [0.1]


async def test_deleted_file_gets_its_markers_back_when_uploaded_again(hass):
    entry = await _setup_entry(hass, "test_per_file_delete")
    coordinator = entry.runtime_data
    await coordinator.async_set_house_view("3d", OUTSIDE)
    await coordinator.async_add_house_marker("3d", 1.0, 0.0, 0.0)
    await coordinator.async_set_house_view("3d", "")  # what the panel does after Delete file
    assert _spots(coordinator) == []
    await coordinator.async_set_house_view("3d", INSIDE)
    assert _spots(coordinator) == []
    await coordinator.async_set_house_view("3d", OUTSIDE)
    assert _spots(coordinator) == [1.0]


async def test_copying_markers_to_a_new_file(hass):
    entry = await _setup_entry(hass, "test_copy_markers")
    coordinator = entry.runtime_data
    await coordinator.async_set_house_view("3d", OUTSIDE)
    await coordinator.async_add_house_marker("3d", 1.0, 2.0, 3.0, size=1.5, light_entity=LIGHT_ENTITY)
    call = {ATTR_MODE: "3d", ATTR_PATH: INSIDE, "copy_markers_from": OUTSIDE}
    await hass.services.async_call(DOMAIN, SERVICE_SET_HOUSE_VIEW, call, blocking=True)
    await hass.services.async_call(DOMAIN, SERVICE_SET_HOUSE_VIEW, call, blocking=True)  # a double tap
    (copy,) = coordinator.shown_house_markers
    assert (copy["x"], copy["size"], copy["light_entity"]) == (1.0, 1.5, LIGHT_ENTITY)
    await coordinator.async_update_house_marker(copy["id"], {"x": 9.0})
    await coordinator.async_set_house_view("3d", OUTSIDE)
    assert _spots(coordinator) == [1.0]  # the original didn't move


async def test_use_for_all_only_resizes_the_file_in_use(hass):
    entry = await _setup_entry(hass, "test_per_file_sizes")
    coordinator = entry.runtime_data
    await coordinator.async_set_house_view("3d", OUTSIDE)
    await coordinator.async_add_house_marker("3d", 1.0, 0.0, 0.0, size=1.0)
    await coordinator.async_set_house_view("3d", INSIDE)
    await coordinator.async_add_house_marker("3d", 2.0, 0.0, 0.0, size=1.0)
    await coordinator.async_set_house_marker_sizes("3d", 3.0)
    assert {m["x"]: m["size"] for m in coordinator.house_view_markers} == {1.0: 1.0, 2.0: 3.0}


async def test_sensor_shows_this_files_markers_and_offers_the_others(hass):
    entry = await _setup_entry(hass, "test_per_file_sensor")
    coordinator = entry.runtime_data
    await coordinator.async_set_house_view("3d", OUTSIDE)
    await coordinator.async_add_house_marker("3d", 1.0, 0.0, 0.0)
    await coordinator.async_set_house_view("3d", INSIDE)
    await hass.async_block_till_done()
    entity_id = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, "test_per_file_sensor_house_view")
    state = hass.states.get(entity_id)
    assert state.state == "0"
    assert state.attributes["markers"] == []
    assert state.attributes["other_marker_files"] == [{"mode": "3d", "path": OUTSIDE, "count": 1}]


async def test_marker_limits_are_per_file_and_in_all(hass):
    entry = await _setup_entry(hass, "test_per_file_limits")
    coordinator = entry.runtime_data
    base = {"mode": "3d", "x": 0.0, "y": 0.0, "z": 0.0, "light_entity": None}
    await coordinator.async_set_house_view("3d", OUTSIDE)
    coordinator.house_view_markers = [{**base, "id": f"f{i}", "file": INSIDE} for i in range(MAX_HOUSE_MARKERS)]
    await coordinator.async_add_house_marker("3d", 1.0, 0.0, 0.0)  # another file being full is fine
    coordinator.house_view_markers = [
        {**base, "id": f"m{i}", "file": f"/local/{i // 50}.glb"} for i in range(MAX_SAVED_HOUSE_MARKERS)
    ]
    with pytest.raises(ServiceValidationError):
        await coordinator.async_add_house_marker("3d", 1.0, 0.0, 0.0)


async def test_change_or_remove_several_markers_at_once(hass):
    entry = await _setup_entry(hass, "test_several_markers")
    coordinator = entry.runtime_data
    for x in (0.1, 0.2, 0.3):
        await coordinator.async_add_house_marker("2d", x, 0.5, None)
    first, second, third = (m["id"] for m in coordinator.house_view_markers)

    await hass.services.async_call(
        DOMAIN,
        SERVICE_ASSIGN_HOUSE_MARKER,
        {ATTR_MARKER_ID: [first, third], ATTR_LIGHT_ENTITY: LIGHT_ENTITY},
        blocking=True,
    )
    assert [m["light_entity"] for m in coordinator.house_view_markers] == [LIGHT_ENTITY, None, LIGHT_ENTITY]

    await hass.services.async_call(
        DOMAIN, SERVICE_REMOVE_HOUSE_MARKER, {ATTR_MARKER_ID: [first, third, "gone"]}, blocking=True
    )
    assert [m["id"] for m in coordinator.house_view_markers] == [second]
    live_entry = hass.config_entries.async_get_entry(entry.entry_id)
    assert [m["id"] for m in live_entry.options[CONF_HOUSE_VIEW_MARKERS]] == [second]


@pytest.mark.parametrize("ids", [[], ["x"] * (MAX_HOUSE_MARKERS + 1), ["x" * 65], [""]])
@pytest.mark.parametrize("service", [SERVICE_ASSIGN_HOUSE_MARKER, SERVICE_REMOVE_HOUSE_MARKER])
async def test_a_bad_list_of_markers_is_refused(hass, service, ids):
    await _setup_entry(hass, "test_bad_marker_list")
    with pytest.raises(vol.Invalid):
        await hass.services.async_call(DOMAIN, service, {ATTR_MARKER_ID: ids}, blocking=True)


async def _add_many(hass, also_at, **data):
    await hass.services.async_call(
        DOMAIN,
        SERVICE_ADD_HOUSE_MARKER,
        {ATTR_MODE: "3d", ATTR_X: 0, ATTR_Y: 0, ATTR_Z: 0, "also_at": also_at, **data},
        blocking=True,
    )


async def test_matching_parts_are_added_in_one_save(hass):
    coordinator = (await _setup_entry(hass, "house_also_at")).runtime_data
    await _add_many(
        hass,
        [{"x": 1, "y": 2, "z": 3, "part": "8"}, {"x": 4, "y": 5, "z": 6}],
        part="7",
        size=2,
        light_entity=LIGHT_ENTITY,
    )
    markers = coordinator.house_view_markers
    assert [m.get("part") for m in markers] == ["7", "8", None]
    assert [(m["x"], m["y"], m["z"]) for m in markers] == [(0, 0, 0), (1, 2, 3), (4, 5, 6)]
    assert all(m["light_entity"] == LIGHT_ENTITY and m["size"] == 2 for m in markers)
    assert len({m["id"] for m in markers}) == 3


async def test_matching_parts_over_the_limit_add_nothing(hass):
    coordinator = (await _setup_entry(hass, "house_also_at_full")).runtime_data
    with pytest.raises(ServiceValidationError):
        await _add_many(hass, [{"x": 1, "y": 1}] * 100)
    assert coordinator.house_view_markers == []


@pytest.mark.parametrize(
    "also_at",
    [
        [{"x": 1, "y": 1}] * 101,
        [{"x": 1}],
        [{"x": float("nan"), "y": 1}],
        [{"x": 1, "y": 1, "part": "../secrets"}],
        [{"x": 1, "y": 1, "file": "/local/other.glb"}],
    ],
)
async def test_bad_matching_parts_are_refused(hass, also_at):
    coordinator = (await _setup_entry(hass, "house_also_at_bad")).runtime_data
    with pytest.raises(vol.Invalid):
        await _add_many(hass, also_at)
    assert coordinator.house_view_markers == []


ROOF = [[0.1, 0.5], [0.3, 0.2], [0.5, 0.5]]


async def _roof(hass, entry_id: str, **extra):
    entry = await _setup_entry(hass, entry_id)
    await hass.services.async_call(
        DOMAIN,
        SERVICE_ADD_HOUSE_MARKER,
        {"mode": "2d", "x": 0.9, "y": 0.9, "points": ROOF, "light_entity": LIGHT_ENTITY, **extra},
        blocking=True,
    )
    return entry


async def _update(hass, marker_id, **changes):
    await hass.services.async_call(
        DOMAIN, SERVICE_UPDATE_HOUSE_MARKER, {"marker_id": marker_id, **changes}, blocking=True
    )


async def test_a_roof_line_is_one_marker_starting_at_its_first_corner(hass):
    entry = await _roof(hass, "test_line_add")
    [line] = entry.runtime_data.house_view_markers
    assert line["points"] == ROOF
    assert (line["x"], line["y"], line["z"]) == (0.1, 0.5, None)
    assert line["light_entity"] == LIGHT_ENTITY
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.runtime_data.house_view_markers[0]["points"] == ROOF


async def test_a_line_moves_only_by_its_corners(hass):
    entry = await _roof(hass, "test_line_move")
    line_id = entry.runtime_data.house_view_markers[0]["id"]
    moved = [[0.2, 0.6], [0.4, 0.3]]
    await _update(hass, line_id, points=moved, size=2)
    await _update(hass, line_id, x=0.7, y=0.7, part="0/1")
    [line] = entry.runtime_data.house_view_markers
    assert (line["points"], line["size"]) == (moved, 2)
    assert (line["x"], line["y"]) == (0.2, 0.6)
    assert "part" not in line


async def test_corners_do_not_turn_a_dot_into_a_line(hass):
    entry = await _setup_entry(hass, "test_line_dot")
    await entry.runtime_data.async_add_house_marker("2d", 0.5, 0.5, None)
    await _update(hass, entry.runtime_data.house_view_markers[0]["id"], points=ROOF)
    [dot] = entry.runtime_data.house_view_markers
    assert "points" not in dot
    assert (dot["x"], dot["y"]) == (0.5, 0.5)


@pytest.mark.parametrize(
    "points",
    [
        [],
        [[0.1, 0.1]],
        [[0.1, 0.1], [0.2]],
        [[0.1, 0.1], [0.2, 0.2, 0.2]],
        [[0.1, 0.1], [1.2, 0.2]],
        [[0.1, 0.1], [float("nan"), 0.2]],
        [[0.1, 0.1]] * 31,
        "0.1,0.1",
    ],
)
async def test_bad_lines_are_refused(hass, points):
    with pytest.raises(vol.Invalid):
        await _roof(hass, "test_line_bad", points=points)


@pytest.mark.parametrize(
    "extra", [{"mode": "3d"}, {"part": "0/1"}, {"also_at": [{"x": 0.1, "y": 0.1}]}]
)
async def test_lines_are_only_for_pictures(hass, extra):
    with pytest.raises(ServiceValidationError):
        await _roof(hass, "test_line_3d", **extra)
