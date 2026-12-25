"""Input checks shared by the config flow, the services and the coordinator.

Everything here is about limiting what a stored setting can point at, so a
typo or a malicious value can't turn a ChromaCal setting into a way to call
an unrelated service or load content from somewhere else.
"""

from __future__ import annotations

import re
from urllib.parse import unquote

# House View files must be served by this HA instance from /config/www/,
# which HA exposes at /local/. No other origin, no scheme, no traversal.
HOUSE_VIEW_PATH_PREFIX = "/local/"
_HOUSE_VIEW_PATH = re.compile(r"^/local/[A-Za-z0-9._~/ %()+-]+$")
# Or a file uploaded through ChromaCal (kept private, see house_files.py).
_HOUSE_VIEW_UPLOAD_PATH = re.compile(r"^/api/chromacal/house_files/[a-z0-9][a-z0-9._-]{0,79}$")

# Verify Off may only notify through the notify domain, never an arbitrary
# domain.service (e.g. lock.unlock or script.anything).
_NOTIFY_SERVICE = re.compile(r"^notify\.[a-z0-9_]+$")

# Upper bounds on user-created items, so the stored config and the panel
# stay a sensible size.
MAX_CUSTOM_EVENTS = 200
MAX_HOUSE_MARKERS = 100  # on one picture or model
MAX_SAVED_HOUSE_MARKERS = 1000  # on all of them together
MAX_LINE_POINTS = 30  # corners in one line on a picture


def is_safe_house_view_path(path: str) -> bool:
    """True for "" (clears the view), a plain /local/... path, or a file
    uploaded through ChromaCal (/api/chromacal/house_files/<name>)."""
    if path == "":
        return True
    if _HOUSE_VIEW_UPLOAD_PATH.fullmatch(path):
        return ".." not in path
    if not _HOUSE_VIEW_PATH.fullmatch(path):
        return False
    # Browsers read %2E%2E as "..", so check the path the way they see it.
    decoded = unquote(path)
    return not {".", ".."} & set(re.split(r"[/\\]", decoded)) and "//" not in decoded


def house_view_kind(path: str) -> str | None:
    """Which view a House View file belongs in: "3d" for a .glb/.gltf
    model, "2d" for anything else (a picture), None for no file."""
    if not path:
        return None
    return "3d" if path.lower().endswith((".glb", ".gltf")) else "2d"


def is_valid_notify_service(service: str) -> bool:
    """True for "" (no extra notification) or notify.<name>."""
    return service == "" or bool(_NOTIFY_SERVICE.fullmatch(service))
