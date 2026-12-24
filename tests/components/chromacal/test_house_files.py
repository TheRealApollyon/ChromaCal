"""House View file upload, listing, serving and deleting.

Uploaded files must stay private (served only to signed-in users, never
from www/), only real images or .glb models may be stored, and only an
admin can add, list or delete them.
"""

from __future__ import annotations

import io
from pathlib import Path
import struct
import zlib

import aiohttp
from PIL import Image
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.chromacal import house_files
from custom_components.chromacal.const import DOMAIN
from custom_components.chromacal.house_files import (
    HOUSE_FILES_URL,
    REMOVE_WWW_ORIGINAL_URL,
    files_dir,
    is_stored_name,
    safe_file_name,
)
from custom_components.chromacal.photo_privacy import remove_hidden_details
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

def _chunk(kind, body):
    return struct.pack(">I", len(body)) + kind + body + struct.pack(">I", zlib.crc32(kind + body))


def _png(shade=0):
    """A real 1x1 picture."""
    return (
        b"\x89PNG\r\n\x1a\n"
        + _chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 0, 0, 0, 0))
        + _chunk(b"IDAT", zlib.compress(bytes([0, shade])))
        + _chunk(b"IEND", b"")
    )


PNG = _png()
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
    assert (await client.post(HOUSE_FILES_URL, data=_form("a.glb", GLB + b"\x00" * 60))).status == 200
    resp = await client.post(HOUSE_FILES_URL, data=_form("b.glb", GLB + b"\x00" * 60))
    assert resp.status == 413
    assert sorted(p.name for p in files_dir(hass).iterdir()) == ["a.glb"]
    # Replacing a.glb with a same-size file is fine: it doesn't add up.
    assert (await client.post(HOUSE_FILES_URL, data=_form("a.glb", GLB + b"\x01" * 60))).status == 200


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
        "/api/chromacal/house_files/house.png\n",
        "/local/house.png\n",
        "/local/%2e%2e/api/house.png",
        "/local/.%2E/api/house.png",
        "/local/%2E%2E%2Fapi/house.png",
        "/local/a%5C..%5Chouse.png",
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
    target.write_bytes(_png(shade=255))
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


# ── Hidden details in photos ───────────────────────────────────────────────


def _photo(fmt: str, orientation: int = 6) -> bytes:
    """A real photo with a GPS position, a date and a camera name in it."""
    image = Image.new("RGB", (48, 32))
    image.putdata([(x * 5, y * 7, 90) for y in range(32) for x in range(48)])
    exif = Image.Exif()
    exif[0x0112] = orientation
    exif[0x010F] = "SecretCamera"
    exif[0x0132] = "2026:12:19 22:00:00"
    exif.get_ifd(0x8825).update({1: "N", 2: (12.0, 34.0, 56.0), 3: "E", 4: (65.0, 43.0, 21.0)})
    out = io.BytesIO()
    extra = {"lossless": True, "xmp": b"<x>SecretPlace</x>"} if fmt == "WEBP" else {}
    image.save(out, fmt, exif=exif, **extra)
    return out.getvalue()


@pytest.mark.parametrize(("fmt", "name"), [("JPEG", "a.jpg"), ("PNG", "a.png"), ("WEBP", "a.webp")])
async def test_photos_lose_location_and_date_but_look_the_same(hass, entry, hass_client, fmt, name):
    photo = _photo(fmt)
    before = Image.open(io.BytesIO(photo))
    assert before.getexif().get_ifd(0x8825)  # the test photo really has a position
    assert b"SecretCamera" in photo

    client = await hass_client()
    resp = await client.post(HOUSE_FILES_URL, data=_form(name, photo))
    assert resp.status == 200
    stored = (files_dir(hass) / name).read_bytes()
    assert (await resp.json())["size"] == len(stored)

    after = Image.open(io.BytesIO(stored))
    assert dict(after.getexif()) == {0x0112: 6}  # which way up, and nothing else
    assert not after.getexif().get_ifd(0x8825)
    assert b"Secret" not in stored
    assert after.convert("RGB").tobytes() == before.convert("RGB").tobytes()


def test_jpeg_drops_comments_unknown_blocks_and_a_video_after_the_picture():
    photo = _photo("JPEG", orientation=1)
    extra = b"".join(
        b"\xff" + bytes([marker]) + struct.pack(">H", 8) + b"Secret" for marker in (0xFE, 0xED, 0xE5)
    )
    stored = remove_hidden_details(".jpg", photo[:2] + extra + photo[2:] + b"SecretVideo")
    assert b"Secret" not in stored
    assert stored.endswith(b"\xff\xd9")
    assert not dict(Image.open(io.BytesIO(stored)).getexif())


@pytest.mark.timeout(20)
def test_a_damaged_jpeg_full_of_ff_bytes_is_cleaned_quickly():
    """The search for the next marker once took hours on these, and all of
    Home Assistant waited for it."""
    photo = _photo("JPEG", orientation=1)
    run = b"\xff" * 2_000_000
    for tail in (b"", b"\x00", b"\xd9"):
        stored = remove_hidden_details(".jpg", photo[:-2] + run + tail)
        assert b"Secret" not in stored
        assert stored.endswith(b"\xff\xd9")


def test_a_comment_after_extra_ff_bytes_is_still_dropped():
    photo = _photo("JPEG", orientation=1)
    comment = b"\xff\xff\xff\xfe" + struct.pack(">H", 8) + b"Secret"
    stored = remove_hidden_details(".jpg", photo[:-2] + comment + photo[-2:])
    assert b"Secret" not in stored
    same = Image.open(io.BytesIO(stored)).convert("RGB").tobytes()
    assert same == Image.open(io.BytesIO(photo)).convert("RGB").tobytes()


def test_progressive_jpeg_and_color_profile_survive():
    out = io.BytesIO()
    image = Image.effect_noise((200, 150), 60).convert("RGB")
    image.save(out, "JPEG", progressive=True, icc_profile=b"profile" * 20, quality=90)
    stored = Image.open(io.BytesIO(remove_hidden_details(".jpg", out.getvalue())))
    assert stored.info["icc_profile"] == b"profile" * 20
    assert stored.convert("RGB").tobytes() == Image.open(out).convert("RGB").tobytes()


@pytest.mark.parametrize(
    ("name", "body"),
    [
        ("a.jpg", b"\xff\xd8\xff" + b"\x00" * 40),
        ("a.jpg", b"\xff\xd8\xff\xe1\xff\xff"),
        ("a.png", PNG[:-20]),
        ("a.webp", b"RIFF\xff\xff\x00\x00WEBPVP8 "),
    ],
)
async def test_a_picture_that_cannot_be_cleaned_is_refused(hass, entry, hass_client, name, body):
    client = await hass_client()
    assert (await client.post(HOUSE_FILES_URL, data=_form(name, body))).status == 400
    assert list(files_dir(hass).iterdir()) == []


async def test_www_original_can_go_once_its_cleaned_copy_is_stored(hass, entry, hass_client):
    client = await hass_client()
    target, copy = await _www_with_private_copy(hass, client, "house.jpg", _photo("JPEG"))
    assert (files_dir(hass) / copy).read_bytes() != target.read_bytes()
    resp = await client.post(REMOVE_WWW_ORIGINAL_URL, json={"path": "/local/house.jpg", "copy": copy})
    assert resp.status == 200
    assert not target.exists()


# ── Names that were saved but then refused everywhere ──────────────────────


@pytest.mark.parametrize(
    "raw",
    [
        "a..b.png", "a...png", "..a.png", "a. .b.png", "a.%2e.b.png", "..png", "é..é.jpg",
        "A" * 200 + ".png", "a" * 75 + ".b.png", "a" * 74 + "..b.webp", "-.-.-.glb",
    ],
)
def test_every_name_we_give_is_a_name_we_accept(raw):
    name = safe_file_name(raw)
    assert name is not None and is_stored_name(name), name
    assert is_safe_house_view_path(f"{HOUSE_FILES_URL}/{name}")


async def test_a_file_with_two_dots_can_be_listed_shown_and_deleted(hass, entry, hass_client):
    client = await hass_client()
    body = await (await client.post(HOUSE_FILES_URL, data=_form("a..b.png", PNG))).json()
    assert body["name"] == "a.b.png"
    listed = await (await client.get(HOUSE_FILES_URL)).json()
    assert [f["name"] for f in listed["uploaded"]] == ["a.b.png"]
    assert (await client.get(body["url"])).status == 200
    assert (await client.delete(body["url"])).status == 200
    assert list(files_dir(hass).iterdir()) == []


async def test_files_stuck_by_older_versions_are_fixed_at_startup(hass, tmp_path):
    hass.config.config_dir = str(tmp_path)
    folder = files_dir(hass)
    folder.mkdir(parents=True)
    (folder / "a..b.png").write_bytes(PNG + b"stuck")
    (folder / "a.b.png").write_bytes(PNG)  # already taken: must not be replaced
    (folder / ("c" * 75 + "..png")).write_bytes(PNG)
    (folder / (".upload-" + "0" * 32)).write_bytes(b"half a file")  # power loss
    (folder / "notes.txt").write_text("not ours")

    entry = MockConfigEntry(domain=DOMAIN, data=ENTRY_DATA, entry_id="test_tidy")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    assert sorted(p.name for p in folder.iterdir()) == [
        "a.b-2.png", "a.b.png", "c" * 75 + ".png", "notes.txt",
    ]
    assert (folder / "a.b.png").read_bytes() == PNG
    assert (folder / "a.b-2.png").read_bytes() == PNG + b"stuck"
    assert len(house_files._list_stored(folder)) == 3


def _many_blocks(kind: str, count: int) -> bytes:
    """A picture with this many empty blocks."""
    if kind == ".png":
        block = struct.pack(">I", 0) + b"IDAT" + struct.pack(">I", zlib.crc32(b"IDAT"))
        end = struct.pack(">I", 0) + b"IEND" + struct.pack(">I", zlib.crc32(b"IEND"))
        return b"\x89PNG\r\n\x1a\n" + block * count + end
    if kind == ".webp":
        body = (b"ALPH" + struct.pack("<I", 0)) * count
        return b"RIFF" + struct.pack("<I", len(body) + 4) + b"WEBP" + body
    return b"\xff\xd8" + b"\xff\xdb\x00\x02" * count + b"\xff\xd9"


@pytest.mark.parametrize("kind", [".jpg", ".png", ".webp"])
async def test_a_picture_with_too_many_blocks_is_refused(hass, entry, hass_client, kind):
    """Millions of empty blocks would use over 1 GB of memory."""
    client = await hass_client()
    resp = await client.post(HOUSE_FILES_URL, data=_form(f"bomb{kind}", _many_blocks(kind, 100_001)))
    assert resp.status == 400
    assert not list(files_dir(hass).iterdir())
    # Far more than a real picture has is still fine.
    assert (await client.post(HOUSE_FILES_URL, data=_form(f"big{kind}", _many_blocks(kind, 20_000)))).status == 200


async def test_a_www_file_over_the_upload_limit_is_never_read(hass, entry, hass_client, monkeypatch):
    client = await hass_client()
    target, copy = await _www_with_private_copy(hass, client)
    monkeypatch.setattr(house_files, "MAX_UPLOAD_BYTES", len(PNG) - 1)
    resp = await client.post(REMOVE_WWW_ORIGINAL_URL, json={"path": "/local/house.png", "copy": copy})
    assert resp.status == 409
    assert target.exists()
