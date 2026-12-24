"""House View files: private upload, listing and serving.

Files uploaded here live in <config>/chromacal/house_view/, which Home
Assistant never serves on its own (unlike <config>/www/, which is public
at /local/ with no login). They are only reachable through the views
below, which require a signed-in HA user -- so a photo or 3D model of
someone's house isn't readable by anyone who can reach their HA address.

The one thing done outside that folder: after "Make it private", the
public www/ original can be deleted, but only if the private copy
holds the same picture or model (RemoveWwwOriginalView).

Only plain image files and self-contained .glb models are accepted, each
checked by its first bytes, not just its name. Pictures lose
their hidden details (GPS position, dates) on the way in. No SVG (it can carry
script) and no .gltf (it points at side files these views won't serve).
"""

from __future__ import annotations

import logging
import os
import shutil
from pathlib import Path
import re
from typing import Any
from urllib.parse import unquote
import uuid

from aiohttp import web

from homeassistant.components.http import KEY_HASS, KEY_HASS_USER, HomeAssistantView
from homeassistant.core import HomeAssistant

from .const import DOMAIN
from .photo_privacy import UnreadablePicture, remove_hidden_details

HOUSE_FILES_URL = "/api/chromacal/house_files"
# Deletes the public www/ original once a private copy exists ("Make it
# private"). See RemoveWwwOriginalView for everything it refuses.
REMOVE_WWW_ORIGINAL_URL = "/api/chromacal/house_files_remove_www_original"
HOUSE_FILES_DIR = ("chromacal", "house_view")

MAX_UPLOAD_BYTES = 50 * 1024 * 1024
MAX_STORED_FILES = 50
# All uploads together, so a Pi's SD card can't be filled by uploading
# again and again (which would take Home Assistant itself down).
MAX_TOTAL_BYTES = 250 * 1024 * 1024
# Never let an upload leave the disk with less than this free.
MIN_FREE_BYTES = 500 * 1024 * 1024
MAX_NAME_LENGTH = 80
_CHUNK = 64 * 1024

# Extension -> (kind, content type). Magic bytes are checked separately.
_ALLOWED: dict[str, tuple[str, str]] = {
    ".png": ("2d", "image/png"),
    ".jpg": ("2d", "image/jpeg"),
    ".jpeg": ("2d", "image/jpeg"),
    ".webp": ("2d", "image/webp"),
    ".gif": ("2d", "image/gif"),
    ".glb": ("3d", "model/gltf-binary"),
}

# What the www/ listing offers (already public, so .svg/.gltf are fine to
# point at -- HA serves them there regardless of ChromaCal).
_WWW_EXTENSIONS = {
    ".png": "2d", ".jpg": "2d", ".jpeg": "2d", ".webp": "2d", ".gif": "2d", ".svg": "2d",
    ".glb": "3d", ".gltf": "3d",
}
# Only files directly in www/, plus a www/chromacal/ folder: other folders
# hold other things (HACS card assets, dashboard backgrounds, photo sets)
# that size alone can't tell apart from a house picture. Anything else can
# still be typed in as a path.
_WWW_OWN_DIR = "chromacal"
_WWW_MAX_ENTRIES = 300
# Icons, badges and card artwork other add-ons keep in www/ are small; a
# photo of a house or a 3D model isn't. Anything smaller is left out of
# the list (it can still be typed in as a path).
_WWW_MIN_BYTES = 40 * 1024
# Same character rule as validation.is_safe_house_view_path's /local/ check.
_WWW_SAFE = re.compile(r"^[A-Za-z0-9._~/ %()+-]+$")

# A stored name: what safe_file_name() produces.
_STORED_NAME = re.compile(r"^[a-z0-9][a-z0-9._-]{0,%d}$" % (MAX_NAME_LENGTH - 1))

# An upload still being written; see HouseFilesView.post.
_PARTIAL_UPLOAD = re.compile(r"\.upload-[0-9a-f]{32}")

_LOGGER = logging.getLogger(__name__)

_DATA_REGISTERED = f"{DOMAIN}_house_files_registered"


def files_dir(hass: HomeAssistant) -> Path:
    return Path(hass.config.path(*HOUSE_FILES_DIR))


def file_url(name: str) -> str:
    return f"{HOUSE_FILES_URL}/{name}"


def safe_file_name(raw: str) -> str | None:
    """A stored-file name from an uploaded file's name, or None if its type
    isn't allowed. Lower-case, only [a-z0-9._-], no leading dot, capped."""
    base = unquote(raw).replace("\\", "/").rsplit("/", 1)[-1].strip().lower()
    stem, dot, ext = base.rpartition(".")
    if not dot or f".{ext}" not in _ALLOWED:
        return None
    stem = re.sub(r"[^a-z0-9._-]+", "-", stem).strip("-._") or "house"
    stem = re.sub(r"\.{2,}", ".", stem)  # is_stored_name refuses ".."
    stem = stem[: MAX_NAME_LENGTH - len(ext) - 1].rstrip("-._")
    return f"{stem}.{ext}"


def is_stored_name(name: str) -> bool:
    return (
        bool(_STORED_NAME.fullmatch(name))
        and ".." not in name
        and Path(name).suffix in _ALLOWED
    )


def tidy_files(folder: Path) -> None:
    """Once per start, before uploads are possible: fix files no list shows.

    Before 2.15.1 a name like "a..b.png" was saved but then refused
    everywhere, so it took up room and couldn't be deleted. Those get a name
    that works. An upload cut off by a power loss leaves a hidden partial
    file; those are removed. Anything else in the folder is left alone.
    """
    try:
        paths = sorted(folder.iterdir()) if folder.is_dir() else []
    except OSError:
        paths = []
    for path in paths:
        try:
            if path.is_symlink() or not path.is_file():
                continue
            if _PARTIAL_UPLOAD.fullmatch(path.name):
                path.unlink()
            elif ".." in path.name and (name := safe_file_name(path.name)):
                target = folder / name
                number = 2
                while target.exists():
                    stem, _, ext = name.rpartition(".")
                    target = folder / f"{stem[: MAX_NAME_LENGTH - 10]}-{number}.{ext}"
                    number += 1
                path.rename(target)
        except OSError:
            _LOGGER.warning("ChromaCal: couldn't tidy up a House View file")


def _matches_type(name: str, head: bytes) -> bool:
    """True if the file's first bytes are really the type its name says."""
    ext = Path(name).suffix
    if ext == ".png":
        return head.startswith(b"\x89PNG\r\n\x1a\n")
    if ext in (".jpg", ".jpeg"):
        return head.startswith(b"\xff\xd8\xff")
    if ext == ".gif":
        return head.startswith((b"GIF87a", b"GIF89a"))
    if ext == ".webp":
        return head[:4] == b"RIFF" and head[8:12] == b"WEBP"
    if ext == ".glb":
        return head.startswith(b"glTF")
    return False


def _clean_picture(path: Path, suffix: str) -> int:
    """Remove a new upload's hidden details. Returns its size afterwards."""
    data = path.read_bytes()
    clean = remove_hidden_details(suffix, data)
    if clean != data:
        path.write_bytes(clean)
    return len(clean)


def _is_safely_copied(original: Path, copy: Path) -> bool:
    """True if the private copy is the same file, or the same picture
    without its hidden details."""
    if original.stat().st_size > MAX_UPLOAD_BYTES:
        return False  # too big to have been uploaded, so don't read it all
    stored = copy.read_bytes()
    data = original.read_bytes()
    if data == stored:
        return True
    try:
        return remove_hidden_details(original.suffix.lower(), data) == stored
    except UnreadablePicture:
        return False


def _list_stored(folder: Path) -> list[dict[str, Any]]:
    if not folder.is_dir():
        return []
    files = []
    for entry in sorted(folder.iterdir()):
        if entry.is_file() and is_stored_name(entry.name):
            files.append(
                {
                    "name": entry.name,
                    "url": file_url(entry.name),
                    "kind": _ALLOWED[entry.suffix][0],
                    "size": entry.stat().st_size,
                }
            )
    return files


def _list_www(www: Path) -> list[dict[str, Any]]:
    if not www.is_dir():
        return []
    found: list[dict[str, Any]] = []
    root_depth = len(www.parts)
    for current, dirs, names in os.walk(www, followlinks=False):
        depth = len(Path(current).parts) - root_depth
        # From the top: only into chromacal/, and nothing below that.
        dirs[:] = [d for d in dirs if d.lower() == _WWW_OWN_DIR] if depth == 0 else []
        for name in sorted(names):
            kind = _WWW_EXTENSIONS.get(Path(name).suffix.lower())
            if kind is None or name.startswith("."):
                continue
            path = Path(current) / name
            rel = path.relative_to(www).as_posix()
            if not _WWW_SAFE.fullmatch(rel):
                continue
            try:
                if path.stat().st_size < _WWW_MIN_BYTES:
                    continue
            except OSError:
                continue
            found.append({"url": f"/local/{rel}", "kind": kind})
            if len(found) >= _WWW_MAX_ENTRIES:
                return found
    return found


def _remove_www_original(www: Path, local_path: str, copy: Path) -> int:
    """Delete www/<file> only if it's a plain picture/model file inside www/
    (no symlink anywhere on the way) and the private copy holds the
    same picture or model. Returns an HTTP status."""
    if not local_path.startswith("/local/"):
        return 400
    rel = unquote(local_path[len("/local/") :])
    parts = rel.split("/")
    if (
        not _WWW_SAFE.fullmatch(rel)
        or any(part in ("", ".", "..") or part.startswith(".") for part in parts)
        or Path(rel).suffix.lower() not in _WWW_EXTENSIONS
    ):
        return 400
    target = www.joinpath(*parts)
    www_real = os.path.realpath(www)
    target_real = os.path.realpath(target)
    if os.path.commonpath([www_real, target_real]) != www_real or target_real != os.path.join(
        www_real, *parts
    ):
        return 400  # outside www/, or reached through a symlink
    if not os.path.isfile(target_real) or not copy.is_file():
        return 404
    if not _is_safely_copied(Path(target_real), copy):
        return 409  # not the same file: never delete something that isn't safely copied
    os.unlink(target_real)
    return 200


def _require_admin(request: web.Request) -> None:
    user = request.get(KEY_HASS_USER)
    if user is None or not user.is_admin:
        raise web.HTTPForbidden(text="Only an admin can manage House View files.")


class HouseFilesView(HomeAssistantView):
    """GET: list uploaded files and www/ files. POST: upload a file."""

    url = HOUSE_FILES_URL
    name = "api:chromacal:house_files"
    requires_auth = True

    async def get(self, request: web.Request) -> web.Response:
        _require_admin(request)
        hass: HomeAssistant = request.app[KEY_HASS]
        uploaded = await hass.async_add_executor_job(_list_stored, files_dir(hass))
        www = await hass.async_add_executor_job(_list_www, Path(hass.config.path("www")))
        return self.json({"uploaded": uploaded, "www": www, "max_bytes": MAX_UPLOAD_BYTES})

    async def post(self, request: web.Request) -> web.Response:
        _require_admin(request)
        hass: HomeAssistant = request.app[KEY_HASS]
        folder = files_dir(hass)

        try:
            reader = await request.multipart()
            field = await reader.next()
        except (ValueError, AssertionError) as err:
            raise web.HTTPBadRequest(text="Expected a file upload.") from err
        while field is not None and getattr(field, "name", None) != "file":
            field = await reader.next()
        if field is None or not getattr(field, "filename", None):
            raise web.HTTPBadRequest(text="Expected a file upload.")

        name = safe_file_name(field.filename)
        if name is None:
            raise web.HTTPBadRequest(
                text="Upload a .png, .jpg, .webp or .gif picture, or a .glb 3D model."
            )

        existing = await hass.async_add_executor_job(_list_stored, folder)
        if len(existing) >= MAX_STORED_FILES and name not in {f["name"] for f in existing}:
            raise web.HTTPBadRequest(
                text=f"There are already {MAX_STORED_FILES} House View files. Delete some first."
            )
        # A re-upload with the same name replaces that file, so it doesn't count.
        used = sum(f["size"] for f in existing if f["name"] != name)

        await hass.async_add_executor_job(lambda: folder.mkdir(parents=True, exist_ok=True))
        free = (await hass.async_add_executor_job(shutil.disk_usage, folder)).free
        limit = min(MAX_UPLOAD_BYTES, MAX_TOTAL_BYTES - used, free - MIN_FREE_BYTES)
        if limit <= 0:
            raise web.HTTPRequestEntityTooLarge(
                max_size=0,
                actual_size=0,
                text="No room for more House View files. Delete some first.",
            )
        temp = folder / f".upload-{uuid.uuid4().hex}"
        handle = await hass.async_add_executor_job(temp.open, "wb")
        size = 0
        head = b""
        try:
            while chunk := await field.read_chunk(_CHUNK):
                size += len(chunk)
                if size > limit:
                    raise web.HTTPRequestEntityTooLarge(
                        max_size=limit,
                        actual_size=size,
                        text=(
                            f"That file is over {MAX_UPLOAD_BYTES // (1024 * 1024)} MB."
                            if limit == MAX_UPLOAD_BYTES
                            else "Not enough room left for that file. Delete some House View files first."
                        ),
                    )
                if len(head) < 16:
                    head += chunk[: 16 - len(head)]
                await hass.async_add_executor_job(handle.write, chunk)
            await hass.async_add_executor_job(handle.close)
            if not _matches_type(name, head):
                raise web.HTTPBadRequest(
                    text="That file's contents don't match its type. Re-export it and try again."
                )
            try:
                size = await hass.async_add_executor_job(_clean_picture, temp, Path(name).suffix)
            except UnreadablePicture as err:
                raise web.HTTPBadRequest(
                    text="ChromaCal couldn't read that picture. Save it again as a PNG or JPG and try again."
                ) from err
            await hass.async_add_executor_job(os.replace, temp, folder / name)
        except BaseException:
            await hass.async_add_executor_job(handle.close)
            await hass.async_add_executor_job(lambda: temp.unlink(missing_ok=True))
            raise

        kind = _ALLOWED[Path(name).suffix][0]
        return self.json({"name": name, "url": file_url(name), "kind": kind, "size": size})


class HouseFileView(HomeAssistantView):
    """GET: serve one uploaded file to a signed-in user. DELETE: remove it."""

    url = HOUSE_FILES_URL + "/{filename}"
    name = "api:chromacal:house_file"
    requires_auth = True

    def _path(self, request: web.Request, filename: str) -> Path:
        if not is_stored_name(filename):
            raise web.HTTPNotFound
        hass: HomeAssistant = request.app[KEY_HASS]
        return files_dir(hass) / filename

    async def get(self, request: web.Request, filename: str) -> web.StreamResponse:
        path = self._path(request, filename)
        hass: HomeAssistant = request.app[KEY_HASS]
        if not await hass.async_add_executor_job(path.is_file):
            raise web.HTTPNotFound
        return web.FileResponse(
            path,
            headers={
                "Content-Type": _ALLOWED[path.suffix][1],
                "X-Content-Type-Options": "nosniff",
                "Cache-Control": "private, no-cache",
                "Content-Security-Policy": "default-src 'none'; sandbox",
            },
        )

    async def delete(self, request: web.Request, filename: str) -> web.Response:
        _require_admin(request)
        path = self._path(request, filename)
        hass: HomeAssistant = request.app[KEY_HASS]
        if not await hass.async_add_executor_job(path.is_file):
            raise web.HTTPNotFound
        await hass.async_add_executor_job(path.unlink)
        return self.json({"deleted": filename})


class RemoveWwwOriginalView(HomeAssistantView):
    """POST {"path": "/local/...", "copy": "<uploaded name>"}: after "Make it
    private", delete the public original from www/. Admin only, and only a
    file whose picture or model is safely in the private copy -- this can't remove
    anything that isn't already safely stored, or anything outside www/."""

    url = REMOVE_WWW_ORIGINAL_URL
    name = "api:chromacal:house_files_remove_www_original"
    requires_auth = True

    async def post(self, request: web.Request) -> web.Response:
        _require_admin(request)
        hass: HomeAssistant = request.app[KEY_HASS]
        try:
            body = await request.json()
        except ValueError as err:
            raise web.HTTPBadRequest(text="Expected JSON.") from err
        path = body.get("path") if isinstance(body, dict) else None
        copy = body.get("copy") if isinstance(body, dict) else None
        if not isinstance(path, str) or not isinstance(copy, str) or not is_stored_name(copy):
            raise web.HTTPBadRequest(text="Expected the www path and the private copy's name.")
        status = await hass.async_add_executor_job(
            _remove_www_original, Path(hass.config.path("www")), path, files_dir(hass) / copy
        )
        if status == 409:
            raise web.HTTPConflict(
                text="The file in www isn't the same as the private copy, so it was left alone."
            )
        if status == 404:
            raise web.HTTPNotFound(text="That file isn't in your www folder anymore.")
        if status != 200:
            raise web.HTTPBadRequest(text="ChromaCal can only remove a picture or model inside www.")
        return self.json({"deleted": path})


async def async_register_house_file_views(hass: HomeAssistant) -> None:
    """Register the views once per HA run (HTTP views can't be removed)."""
    if hass.data.get(_DATA_REGISTERED):
        return
    hass.data[_DATA_REGISTERED] = True
    await hass.async_add_executor_job(tidy_files, files_dir(hass))
    hass.http.register_view(HouseFilesView())
    hass.http.register_view(HouseFileView())
    hass.http.register_view(RemoveWwwOriginalView())
