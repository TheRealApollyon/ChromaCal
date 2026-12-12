"""House View file upload, listing, serving and deleting.

Uploaded files must stay private (served only to signed-in users, never
from www/), only real images or .glb models may be stored, and only an
admin can add, list or delete them.
"""

from __future__ import annotations

from pathlib import Path

import aiohttp
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.chromacal import house_files
from custom_components.chromacal.const import DOMAIN
from custom_components.chromacal.house_files import (
    HOUSE_FILES_URL,
    REMOVE_WWW_ORIGINAL_URL,
    files_dir,
    safe_file_name,
)
from custom_components.chromacal.validation import is_safe_house_view_path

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

PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 64
GLB = b"glTF\x02\x00\x00\x00" + b"\x00" * 64


@pytest.fixture
async def entry(hass, tmp_path):
    hass.config.config_dir = str(tmp_path)  # a fresh config folder per test
    entry = MockConfigEntry(domain=DOMAIN, data=ENTRY_DATA, entry_id="test_house_files")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def _form(name: str, body: bytes) -> aiohttp.FormData:
    form = aiohttp.FormData()
    form.add_field("file", body, filename=name, content_type="application/octet-stream")
    return form


async def test_upload_is_stored_privately_and_served_to_signed_in_users(hass, entry, hass_client):
    client = await hass_client()
    resp = await client.post(HOUSE_FILES_URL, data=_form("My House.PNG", PNG))
    assert resp.status == 200
    body = await resp.json()
    assert body == {"name": "my-house.png", "url": f"{HOUSE_FILES_URL}/my-house.png", "kind": "2d", "size": len(PNG)}

    stored = files_dir(hass) / "my-house.png"
    assert stored.read_bytes() == PNG
    # Not under www/, so HA never serves it publicly at /local/.
    assert Path(hass.config.path("www")) not in stored.parents

    resp = await client.get(body["url"])
    assert resp.status == 200
    assert await resp.read() == PNG
    assert resp.headers["Content-Type"] == "image/png"
    assert resp.headers["X-Content-Type-Options"] == "nosniff"


async def test_files_need_a_signed_in_user(hass, entry, hass_client, hass_client_no_auth):
    client = await hass_client()
    await client.post(HOUSE_FILES_URL, data=_form("house.glb", GLB))

    anonymous = await hass_client_no_auth()
    assert (await anonymous.get(f"{HOUSE_FILES_URL}/house.glb")).status == 401
    assert (await anonymous.get(HOUSE_FILES_URL)).status == 401
    assert (await anonymous.post(HOUSE_FILES_URL, data=_form("x.png", PNG))).status == 401


async def test_non_admin_can_view_but_not_upload_list_or_delete(
    hass, entry, hass_client, hass_read_only_access_token
):
    admin = await hass_client()
    await admin.post(HOUSE_FILES_URL, data=_form("house.glb", GLB))

    user = await hass_client(hass_read_only_access_token)
    assert (await user.get(f"{HOUSE_FILES_URL}/house.glb")).status == 200
    assert (await user.post(HOUSE_FILES_URL, data=_form("x.png", PNG))).status == 403
    assert (await user.get(HOUSE_FILES_URL)).status == 403
    assert (await user.delete(f"{HOUSE_FILES_URL}/house.glb")).status == 403
    assert (files_dir(hass) / "house.glb").is_file()


@pytest.mark.parametrize(
    ("name", "body"),
    [
        ("house.svg", b"<svg onload='alert(1)'></svg>"),  # SVG can run script
        ("house.gltf", b'{"asset":{}}'),  # needs side files we won't serve
        ("house.html", b"<html></html>"),
        ("house", PNG),
        ("house.png", b"<html>not really a png</html>"),  # contents don't match
        ("house.glb", PNG),
    ],
)
async def test_rejects_types_we_do_not_store(hass, entry, hass_client, name, body):
    client = await hass_client()
    resp = await client.post(HOUSE_FILES_URL, data=_form(name, body))
    assert resp.status == 400
    folder = files_dir(hass)
    assert not folder.exists() or [p.name for p in folder.iterdir()] == []


async def test_rejects_an_oversized_upload_and_leaves_nothing_behind(
    hass, entry, hass_client, monkeypatch
):
    monkeypatch.setattr(house_files, "MAX_UPLOAD_BYTES", 1000)
    client = await hass_client()
    resp = await client.post(HOUSE_FILES_URL, data=_form("big.png", PNG + b"\x00" * 5000))
    assert resp.status == 413
    assert [p.name for p in files_dir(hass).iterdir()] == []


async def test_all_uploads_together_are_capped(hass, entry, hass_client, monkeypatch):
    """Uploading again and again can't fill the disk."""
    monkeypatch.setattr(house_files, "MAX_TOTAL_BYTES", 200)
    client = await hass_client()
    assert (await client.post(HOUSE_FILES_URL, data=_form("a.png", PNG + b"\x00" * 60))).status == 200
    resp = await client.post(HOUSE_FILES_URL, data=_form("b.png", PNG + b"\x00" * 60))
    assert resp.status == 413
    assert sorted(p.name for p in files_dir(hass).iterdir()) == ["a.png"]
    # Replacing a.png with a same-size file is fine: it doesn't add up.
    assert (await client.post(HOUSE_FILES_URL, data=_form("a.png", PNG + b"\x01" * 60))).status == 200


async def test_upload_refused_when_the_disk_is_nearly_full(hass, entry, hass_client, monkeypatch):
    real = house_files.shutil.disk_usage
    monkeypatch.setattr(
        house_files.shutil,
        "disk_usage",
        lambda p: real(p)._replace(free=house_files.MIN_FREE_BYTES + 10),
    )
    client = await hass_client()
    resp = await client.post(HOUSE_FILES_URL, data=_form("a.png", PNG))
    assert resp.status == 413
    assert [p.name for p in files_dir(hass).iterdir()] == []


async def test_path_tricks_never_reach_outside_the_folder(hass, entry, hass_client):
    secret = Path(hass.config.path("secrets.yaml"))
    secret.write_text("password: hunter2")
    client = await hass_client()
    for path in ("..%2Fsecrets.yaml", "%2E%2E%2Fsecrets.yaml", "secrets.yaml", ".upload-x", "a%2Fb.png"):
        resp = await client.get(f"{HOUSE_FILES_URL}/{path}")
        # 404 from ChromaCal, or 400 when HA's own security filter blocks it first.
        assert resp.status in (400, 404), path
        assert b"hunter2" not in await resp.read()


def test_upload_names_are_cleaned():
    assert safe_file_name("../../etc/My House!!.JPG") == "my-house.jpg"
    assert safe_file_name("C:\\Users\\me\\Desktop\\.hidden.glb") == "hidden.glb"
    assert safe_file_name("x" * 300 + ".png").endswith(".png")
    assert len(safe_file_name("x" * 300 + ".png")) <= 80
    assert safe_file_name("model.gltf") is None
    assert safe_file_name("house.svg") is None


async def test_list_shows_uploads_and_www_files(hass, entry, hass_client):
    www = Path(hass.config.path("www"))
    www.mkdir(parents=True, exist_ok=True)
    (www / "front.jpg").write_bytes(b"x" * 50_000)
    (www / "chromacal").mkdir(parents=True, exist_ok=True)
    (www / "chromacal" / "back.png").write_bytes(b"x" * 50_000)
    (www / "tarot").mkdir(parents=True, exist_ok=True)
    (www / "tarot" / "cups_02.jpg").write_bytes(b"x" * 50_000)  # someone's photo set
    (www / "backgrounds").mkdir(parents=True, exist_ok=True)
    (www / "backgrounds" / "nebula.jpg").write_bytes(b"x" * 50_000)  # a dashboard background
    (www / "notes.txt").write_text("x")
    (www / "community" / "clock-weather-card").mkdir(parents=True, exist_ok=True)
    (www / "community" / "clock-weather-card" / "clear-day.svg").write_bytes(b"x" * 50_000)  # HACS card asset
    (www / "sun.png").write_bytes(b"x" * 2_000)  # small icon
    (www / "bad name;.png").write_bytes(b"x" * 50_000)  # not a safe /local/ path

    client = await hass_client()
    await client.post(HOUSE_FILES_URL, data=_form("house.glb", GLB))
    body = await (await client.get(HOUSE_FILES_URL)).json()

    assert [f["url"] for f in body["uploaded"]] == [f"{HOUSE_FILES_URL}/house.glb"]
    assert body["uploaded"][0]["kind"] == "3d"
    assert body["www"] == [
        {"url": "/local/front.jpg", "kind": "2d"},
        {"url": "/local/chromacal/back.png", "kind": "2d"},
    ]
    for item in body["www"] + body["uploaded"]:
        assert is_safe_house_view_path(item["url"])


async def test_delete_removes_the_file(hass, entry, hass_client):
    client = await hass_client()
    await client.post(HOUSE_FILES_URL, data=_form("house.glb", GLB))
    assert (await client.delete(f"{HOUSE_FILES_URL}/house.glb")).status == 200
    assert not (files_dir(hass) / "house.glb").exists()
    assert (await client.get(f"{HOUSE_FILES_URL}/house.glb")).status == 404


async def test_house_view_can_point_at_an_uploaded_file(hass, entry):
    coordinator = entry.runtime_data
    await coordinator.async_set_house_view("3d", f"{HOUSE_FILES_URL}/house.glb")
    assert coordinator.house_view_path == f"{HOUSE_FILES_URL}/house.glb"


@pytest.mark.parametrize(
    "path",
    [
        "/api/chromacal/house_files/../secrets.yaml",
        "/api/chromacal/house_files/House.png",
        "/api/other/house.png",
        "https://example.com/house.glb",
    ],
)
def test_house_view_path_rejects_other_api_paths(path):
    assert not is_safe_house_view_path(path)


# ── Removing the public www/ original after "Make it private" ──────────────


async def _www_with_private_copy(hass, client, rel="house.png", body=PNG):
    """A www/ file plus an identical private copy, like Make it private leaves."""
    www = Path(hass.config.path("www"))
    target = www.joinpath(*rel.split("/"))
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(body)
    resp = await client.post(HOUSE_FILES_URL, data=_form(Path(rel).name, body))
    return target, (await resp.json())["name"]


async def test_removes_the_www_original_once_it_is_safely_copied(hass, entry, hass_client):
    client = await hass_client()
    target, copy = await _www_with_private_copy(hass, client, "chromacal/house.png")
    resp = await client.post(REMOVE_WWW_ORIGINAL_URL, json={"path": "/local/chromacal/house.png", "copy": copy})
    assert resp.status == 200
    assert not target.exists()
    assert (files_dir(hass) / copy).read_bytes() == PNG  # the private copy stays


async def test_keeps_a_www_file_that_differs_from_the_copy(hass, entry, hass_client):
    client = await hass_client()
    target, copy = await _www_with_private_copy(hass, client)
    target.write_bytes(PNG + b"changed since")
    resp = await client.post(REMOVE_WWW_ORIGINAL_URL, json={"path": "/local/house.png", "copy": copy})
    assert resp.status == 409
    assert target.exists()


async def test_only_admins_can_remove_www_originals(
    hass, entry, hass_client, hass_client_no_auth, hass_read_only_access_token
):
    target, copy = await _www_with_private_copy(hass, await hass_client())
    body = {"path": "/local/house.png", "copy": copy}
    user = await hass_client(hass_read_only_access_token)
    assert (await user.post(REMOVE_WWW_ORIGINAL_URL, json=body)).status == 403
    anonymous = await hass_client_no_auth()
    assert (await anonymous.post(REMOVE_WWW_ORIGINAL_URL, json=body)).status == 401
    assert target.exists()


@pytest.mark.parametrize(
    "path",
    [
        "/local/../configuration.yaml",
        "/local/%2E%2E/configuration.yaml",
        "/local/sub/../../secrets.yaml",
        "/local/../outside.png",  # a picture, but outside www
        "/local/%2E%2E/outside.png",
        "/local/notes.txt",  # not a picture or model
        "/local/.hidden.png",
        "/api/chromacal/house_files/house.png",  # not a www path
        "/local/",
    ],
)
async def test_never_removes_anything_outside_www_or_not_a_picture(hass, entry, hass_client, path):
    client = await hass_client()
    _, copy = await _www_with_private_copy(hass, client)
    config = Path(hass.config.config_dir)
    for name in ("configuration.yaml", "secrets.yaml", "outside.png"):
        (config / name).write_bytes(PNG)  # even byte-identical to the copy
    (config / "www" / "notes.txt").write_bytes(PNG)
    (config / "www" / ".hidden.png").write_bytes(PNG)

    resp = await client.post(REMOVE_WWW_ORIGINAL_URL, json={"path": path, "copy": copy})
    assert resp.status == 400
    for kept in ("configuration.yaml", "secrets.yaml", "outside.png", "www/notes.txt", "www/.hidden.png", "www/house.png"):
        assert (config / kept).exists(), kept


async def test_never_follows_a_symlink_out_of_www(hass, entry, hass_client, tmp_path):
    client = await hass_client()
    _, copy = await _www_with_private_copy(hass, client)
    outside = tmp_path / "elsewhere"
    outside.mkdir()
    (outside / "family.png").write_bytes(PNG)
    link = Path(hass.config.path("www")) / "linked"
    link.symlink_to(outside, target_is_directory=True)

    resp = await client.post(REMOVE_WWW_ORIGINAL_URL, json={"path": "/local/linked/family.png", "copy": copy})
    assert resp.status == 400
    assert (outside / "family.png").exists()


async def test_remove_www_original_rejects_a_bad_copy_name(hass, entry, hass_client):
    client = await hass_client()
    target, _ = await _www_with_private_copy(hass, client)
    for copy in ("../../configuration.yaml", "house.svg", "", None):
        resp = await client.post(REMOVE_WWW_ORIGINAL_URL, json={"path": "/local/house.png", "copy": copy})
        assert resp.status == 400
    assert target.exists()
