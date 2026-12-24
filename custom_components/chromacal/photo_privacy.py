"""Remove hidden details from a House View picture before it is stored.

Phones write the exact GPS position, the time and the camera into a photo.
Everyone signed in can open House View's picture, so only the picture itself
is kept, plus which way up it goes. The image data is copied as it is, never
re-compressed, so it looks the same. Works on an allow list: a kind of block
this code doesn't know is dropped, not kept.
"""

from __future__ import annotations

import itertools
import re
import struct
import zlib

_PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"
_PNG_KEEP = {
    b"IHDR", b"PLTE", b"IDAT", b"IEND",
    b"tRNS", b"gAMA", b"cHRM", b"sRGB", b"iCCP", b"cICP", b"sBIT", b"bKGD", b"pHYs",
    b"acTL", b"fcTL", b"fdAT",  # animation
}  # fmt: skip
_WEBP_KEEP = {b"VP8 ", b"VP8L", b"VP8X", b"ALPH", b"ANIM", b"ANMF", b"ICCP"}
_WEBP_EXIF_FLAG = 0x08
_WEBP_XMP_FLAG = 0x04
# The next real marker inside JPEG picture data (FF00 and FFD0-FFD7 are data).
# No "+" after the FF: on a long run of FF bytes the search would take hours,
# and Home Assistant can do nothing else meanwhile.
_JPEG_MARKER = re.compile(rb"\xff[^\x00\xd0-\xd7\xff]")
_ORIENTATION_TAG = 0x0112
# Real pictures have a few thousand blocks at most. Millions of empty ones
# fit in one upload, and keeping track of them takes over 1 GB of memory,
# enough to crash Home Assistant on a small computer.
_MAX_BLOCKS = 100_000


class UnreadablePicture(ValueError):
    """The file isn't built the way its type says, so it can't be cleaned."""


def remove_hidden_details(suffix: str, data: bytes) -> bytes:
    """`data` without location, dates or camera details. Other file types
    (.gif, .glb) come back unchanged; phones don't make those."""
    clean = {".jpg": _jpeg, ".jpeg": _jpeg, ".png": _png, ".webp": _webp}.get(suffix)
    if clean is None:
        return data
    try:
        return clean(data)
    except (IndexError, struct.error) as err:
        raise UnreadablePicture from err


def _check_block_count(blocks: int) -> None:
    if blocks > _MAX_BLOCKS:
        raise UnreadablePicture


def _orientation(exif: bytes) -> int:
    """Which way up the photo goes (2-8), or 1 for normal or unknown."""
    tiff = exif.removeprefix(b"Exif\x00\x00")
    order = {b"II": "<", b"MM": ">"}.get(tiff[:2])
    if order is None:
        return 1
    try:
        (start,) = struct.unpack_from(order + "I", tiff, 4)
        (count,) = struct.unpack_from(order + "H", tiff, start)
        for index in range(count):
            entry = start + 2 + index * 12
            tag, _kind, _count, value = struct.unpack_from(order + "HHIH", tiff, entry)
            if tag == _ORIENTATION_TAG:
                return value if 2 <= value <= 8 else 1
    except struct.error:
        pass
    return 1


def _orientation_only(orientation: int) -> bytes:
    """A new details block that holds the orientation and nothing else."""
    return b"MM\x00*" + struct.pack(">IHHHIHHI", 8, 1, _ORIENTATION_TAG, 3, 1, orientation, 0, 0)


def _jpeg(data: bytes) -> bytes:
    kept: list[bytes] = []
    orientation = 1
    pos = 2
    for blocks in itertools.count(1):
        _check_block_count(blocks)
        if data[pos] != 0xFF:
            raise UnreadablePicture
        while data[pos] == 0xFF:
            pos += 1
        marker = data[pos]
        pos += 1
        if marker == 0xD9:  # end of picture; a phone may add a video after it
            break
        (length,) = struct.unpack_from(">H", data, pos)
        body = data[pos + 2 : pos + length]
        if length < 2 or len(body) != length - 2:
            raise UnreadablePicture
        pos += length
        if marker == 0xE1 and body.startswith(b"Exif\x00\x00"):
            orientation = _orientation(body)
        keep = (
            (marker == 0xE0 and body.startswith(b"JFIF\x00"))
            or (marker == 0xE2 and body.startswith(b"ICC_PROFILE\x00"))  # colors
            or (marker == 0xEE and body.startswith(b"Adobe"))  # colors
            or not (0xE0 <= marker <= 0xEF or marker == 0xFE)
        )
        if keep:
            kept.append(b"\xff" + bytes([marker]) + struct.pack(">H", length) + body)
        if marker == 0xDA:
            found = _JPEG_MARKER.search(data, pos)
            kept.append(data[pos : found.start() if found else len(data)])
            if found is None:  # cut short, but browsers still show it
                break
            pos = found.start()
    if orientation != 1:
        exif = b"Exif\x00\x00" + _orientation_only(orientation)
        kept.insert(0, b"\xff\xe1" + struct.pack(">H", len(exif) + 2) + exif)
    return b"\xff\xd8" + b"".join(kept) + b"\xff\xd9"


def _png_chunk(kind: bytes, body: bytes) -> bytes:
    return struct.pack(">I", len(body)) + kind + body + struct.pack(">I", zlib.crc32(kind + body))


def _png(data: bytes) -> bytes:
    kept = [_PNG_SIGNATURE]
    pos = len(_PNG_SIGNATURE)
    for blocks in itertools.count(1):
        _check_block_count(blocks)
        (length,) = struct.unpack_from(">I", data, pos)
        kind = data[pos + 4 : pos + 8]
        end = pos + 12 + length
        if end > len(data):
            raise UnreadablePicture
        if kind in _PNG_KEEP:
            kept.append(data[pos:end])
        elif kind == b"eXIf" and (orientation := _orientation(data[pos + 8 : end - 4])) != 1:
            kept.append(_png_chunk(b"eXIf", _orientation_only(orientation)))
        if kind == b"IEND":
            return b"".join(kept)
        pos = end


def _webp(data: bytes) -> bytes:
    (size,) = struct.unpack_from("<I", data, 4)
    stop = 8 + size
    if stop > len(data):
        raise UnreadablePicture
    kept: list[tuple[bytes, bytes]] = []
    has_orientation = False
    pos = 12
    blocks = 0
    while pos < stop:
        blocks += 1
        _check_block_count(blocks)
        kind = data[pos : pos + 4]
        (length,) = struct.unpack_from("<I", data, pos + 4)
        body = data[pos + 8 : pos + 8 + length]
        if len(body) != length:
            raise UnreadablePicture
        if kind in _WEBP_KEEP:
            kept.append((kind, body))
        elif kind == b"EXIF" and (orientation := _orientation(body)) != 1:
            kept.append((kind, _orientation_only(orientation)))
            has_orientation = True
        pos += 8 + length + (length & 1)
    parts: list[bytes] = []
    for kind, body in kept:
        if kind == b"VP8X":  # its flags say which details are in the file
            flags = body[0] & ~(_WEBP_EXIF_FLAG | _WEBP_XMP_FLAG)
            body = bytes([flags | (_WEBP_EXIF_FLAG if has_orientation else 0)]) + body[1:]
        parts.append(kind + struct.pack("<I", len(body)) + body + b"\x00" * (len(body) & 1))
    out = b"".join(parts)
    return b"RIFF" + struct.pack("<I", len(out) + 4) + b"WEBP" + out
