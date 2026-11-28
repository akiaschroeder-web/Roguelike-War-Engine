#!/usr/bin/env python3
"""Prepare the Tingle micro pack and scarecrow add-on source art (art_sources/tingle/): copy to art-src/ under game ids
as trimmed RGBA PNGs. Pillow and NumPy only (no rembg).

  tingle_alt1_balloon.png  -> tingleBalloon       (alt art for the existing `tingle`)
  tingle_alt2.webp         -> tingleRupeeland     (alt art for the existing `tingle`)
  tingle_alt3_balloon.webp -> tingleBalloonFight  (alt art for the existing `tingle`)
  uncleRupee.webp, pinkle.webp, kakashi.webp, buriki.png, lion.webp, barkle.webp, ankle.webp, knuckle.webp,
  davidJr.webp, pierre.webp -> their ids (already transparent: faint halo cleared, trimmed, scaled down)
  bonooru_patternbg.png    -> bonooru

Every source but Bonooru's is already cut out. Bonooru's file has its navy crest-patterned backdrop baked in at very
low alpha (1-9), with RGB navy (blue well above red); the scarecrow itself is opaque straw, a red neckerchief and a
blue vest. The mask keeps pixels that are opaque enough (alpha >= ALPHA) and are not backdrop-coloured semi-transparent
pixels (navy, blue > red + 30, alpha < 128), then keeps only the largest connected region (the scarecrow; stray crest
fragments drop out), closes pinholes and feathers the edge by a pixel. No polygon was needed.

Usage: python3 scripts/prep_tingle_art.py [ids...]   (then ONLY=... python3 scripts/process_art.py)
       PREVIEW=<dir> also writes <dir>/<id>_preview.png (on magenta), for checking a cut.
"""
import os
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "art_sources" / "tingle"
OUT = ROOT / "art-src"
ALPHA = int(os.environ.get("ALPHA", 24))
MAX_H = 1100

COPIES = {
    "tingleBalloon": "tingle_alt1_balloon.png", "tingleRupeeland": "tingle_alt2.webp", "tingleBalloonFight": "tingle_alt3_balloon.webp",
    "uncleRupee": "uncleRupee.webp", "pinkle": "pinkle.webp", "kakashi": "kakashi.webp", "buriki": "buriki.png", "lion": "lion.webp",
    "barkle": "barkle.webp", "ankle": "ankle.webp", "knuckle": "knuckle.webp", "davidJr": "davidJr.webp", "pierre": "pierre.webp",
}


def trim(im: Image.Image) -> Image.Image:
    box = im.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox()
    return im.crop(box) if box else im


def fit(im: Image.Image) -> Image.Image:
    if im.height > MAX_H:
        k = MAX_H / im.height
        im = im.resize((round(im.width * k), MAX_H), Image.LANCZOS)
    return im


def copy(name: str) -> Image.Image:
    im = Image.open(SRC / name).convert("RGBA")
    r, g, b, al = im.split()
    im = Image.merge("RGBA", (r, g, b, al.point(lambda v: 0 if v < 12 else v)))
    return fit(trim(im))


def largest(mask: np.ndarray) -> np.ndarray:
    """The largest 4-connected region of a boolean mask."""
    h, w = mask.shape
    seen = np.zeros_like(mask, dtype=bool)
    best = None
    best_n = 0
    for y0, x0 in zip(*np.nonzero(mask)):
        if seen[y0, x0]:
            continue
        comp = []
        q = deque([(y0, x0)])
        seen[y0, x0] = True
        while q:
            y, x = q.popleft()
            comp.append((y, x))
            for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    q.append((ny, nx))
        if len(comp) > best_n:
            best_n, best = len(comp), comp
    out = np.zeros_like(mask, dtype=bool)
    if best:
        ys, xs = zip(*best)
        out[list(ys), list(xs)] = True
    return out


def bonooru() -> Image.Image:
    im = Image.open(SRC / "bonooru_patternbg.png").convert("RGBA")
    a = np.array(im).astype(np.int32)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    navy = (b > r + 30) & (al < 128)
    keep = (al >= ALPHA) & ~navy
    keep = largest(keep)
    m = Image.fromarray((keep * 255).astype(np.uint8), "L")
    m = m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    # Never more opaque than the source pixel was.
    mm = np.minimum(np.array(m).astype(np.int32), np.where(al >= ALPHA, 255, al * 4).clip(0, 255))
    out = Image.merge("RGBA", (*im.convert("RGB").split(), Image.fromarray(mm.astype(np.uint8), "L")))
    return fit(trim(out))


def main() -> None:
    OUT.mkdir(exist_ok=True)
    only = set(sys.argv[1:])
    preview = os.environ.get("PREVIEW")
    jobs = [(cid, lambda n=name: copy(n)) for cid, name in COPIES.items()] + [("bonooru", bonooru)]
    for cid, fn in jobs:
        if only and cid not in only:
            continue
        im = fn()
        im.save(OUT / f"{cid}.png", optimize=True)
        print(f"-> art-src/{cid}.png {im.size}")
        if preview:
            bg = Image.new("RGBA", im.size, (255, 0, 255, 255))
            bg.alpha_composite(im)
            bg.convert("RGB").save(Path(preview) / f"{cid}_preview.png")


if __name__ == "__main__":
    main()
