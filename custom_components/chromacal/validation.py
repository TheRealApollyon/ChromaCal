"""Input checks shared by the config flow, the services and the coordinator.

Everything here is about limiting what a stored setting can point at, so a
typo or a malicious value can't turn a ChromaCal setting into a way to call
an unrelated service or load content from somewhere else.
"""

from __future__ import annotations

import re

# House View files must be served by this HA instance from /config/www/,
# which HA exposes at /local/. No other origin, no scheme, no traversal.
HOUSE_VIEW_PATH_PREFIX = "/local/"
_HOUSE_VIEW_PATH = re.compile(r"^/local/[A-Za-z0-9._~/ %()+-]+$")

# Verify Off may only notify through the notify domain, never an arbitrary
# domain.service (e.g. lock.unlock or script.anything).
_NOTIFY_SERVICE = re.compile(r"^notify\.[a-z0-9_]+$")

# Upper bounds on user-created items, so the stored config and the panel
# stay a sensible size.
MAX_CUSTOM_EVENTS = 200
MAX_HOUSE_MARKERS = 100


def is_safe_house_view_path(path: str) -> bool:
    """True for "" (clears the view) or a plain /local/... path."""
    if path == "":
        return True
    if not _HOUSE_VIEW_PATH.match(path):
        return False
    segments = path.split("/")
    return ".." not in segments and "//" not in path


def is_valid_notify_service(service: str) -> bool:
    """True for "" (no extra notification) or notify.<name>."""
    return service == "" or bool(_NOTIFY_SERVICE.match(service))
