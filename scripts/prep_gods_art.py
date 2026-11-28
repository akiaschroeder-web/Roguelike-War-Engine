#!/usr/bin/env python3
"""Prepare the Gods and Goddesses micro pack source art (art_sources/gods/): copy to art-src/ under game ids as trimmed
RGBA PNGs. Pillow and NumPy only (no rembg).

  goldenGoddesses_trio.jpg -> goddessDin, goddessNayru, goddessFarore (each cropped out of the painting)
  goddessOfTime_bg.jpg     -> goddessOfTime
  gerudoGoddess_bg.jpg     -> gerudoGoddess
  hornedDemon.png          -> hornedDemon (already transparent: halo cleared, trimmed, scaled down)

None of the painted sources can be keyed by colour alone: the goddesses' bodies are as dark as the night sky behind
them and their gowns are translucent; the Goddess of Time's white robes are the colour of the mist; the Goddess of the
Sand is the same gold as her temple. So each is cut with a hand-traced silhouette polygon (fractions of the crop box),
minus hand-traced gap polygons (sky between an arm and a ribbon…), and, where the backdrop does differ in colour, a
colour predicate flood-filled from the polygon's outside removes backdrop pixels just inside the traced edge. The mask
is feathered. The translucent gowns keep the backdrop that shows through them, as in the painting.

Usage: python3 scripts/prep_gods_art.py [ids...]   (then ONLY=... python3 scripts/process_art.py)
       PREVIEW=<dir> also writes <dir>/<id>_preview.png (on magenta), for checking a cut.
"""
import os
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "art_sources" / "gods"
OUT = ROOT / "art-src"


def trim(im: Image.Image) -> Image.Image:
    box = im.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox()
    return im.crop(box) if box else im


def poly(shape, polys) -> np.ndarray:
    h, w = shape
    im = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(im)
    for p in polys:
        d.polygon([(x / 100 * w, y / 100 * h) for x, y in p], fill=255)
    return np.array(im) > 127


def flood(mask: np.ndarray, seeds) -> np.ndarray:
    h, w = mask.shape
    out = np.zeros_like(mask, dtype=bool)
    q = deque()
    for y, x in seeds:
        if mask[y, x] and not out[y, x]:
            out[y, x] = True
            q.append((y, x))
    while q:
        y, x = q.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not out[ny, nx]:
                out[ny, nx] = True
                q.append((ny, nx))
    return out


DARK = int(os.environ.get("DARK", 95))


def night_sky(a):
    # The trio's starry sky: dark navy-violet, bluer than the goddesses' olive-black skin.
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a.max(axis=2)
    return (mx < DARK) | ((b > r + 25) & (mx < 150))


# Silhouettes in percent of the crop box (x, y). Crop boxes in source pixels.
RECIPES = {
    "goddessDin": dict(src="goldenGoddesses_trio.jpg", core=[[(40, 14), (50, 14), (52, 24), (46, 28), (40, 24)], [(33, 30), (35, 33), (13, 51), (10, 49)], [(33, 28), (56, 28), (59, 45), (57, 60), (55, 92), (45, 97), (33, 90), (30, 60), (32, 45)]], box=(330, 20, 960, 1200), bg=night_sky, shape=[
        (18, 8), (27, 9), (38, 9), (50, 9), (60, 12), (68, 15), (72, 19), (73, 21), (77, 18), (80, 16), (89, 24), (88, 27), (84, 30), (76, 32), (68, 35),
        (64, 37), (66, 40), (72, 52), (76, 64), (80, 70), (86, 74), (84, 80), (78, 79), (74, 73), (70, 67), (71, 80), (67, 92), (60, 97), (45, 98), (35, 99),
        (25, 97), (12, 94), (10, 88), (13, 80), (9, 75), (10, 70), (12, 66), (16, 60), (22, 51), (27, 42), (16, 52), (11, 54), (6, 51), (8, 46), (14, 43), (20, 39),
        (26, 35), (30, 31), (27, 27), (19, 27), (15, 22), (16, 14)]),
    "goddessNayru": dict(src="goldenGoddesses_trio.jpg", core=[[(42, 17), (52, 17), (53, 25), (47, 29), (42, 25)], [(35, 32), (36, 35), (10, 51), (8, 48)], [(36, 30), (55, 30), (57, 45), (58, 60), (55, 88), (40, 96), (30, 85), (32, 60), (34, 45)]], box=(880, 20, 1510, 1200), bg=night_sky, shape=[
        (13, 8), (22, 3), (35, 1), (48, 3), (58, 6), (66, 11), (70, 17), (71, 22), (75, 21), (79, 18), (86, 21), (89, 25), (90, 28), (85, 31), (77, 33), (70, 36),
        (65, 38), (68, 46), (76, 54), (84, 60), (88, 62), (97, 64), (99, 70), (93, 74), (85, 73), (81, 66), (74, 60), (67, 56), (68, 66), (70, 74), (77, 77),
        (78, 86), (70, 87), (64, 82), (62, 78), (60, 88), (52, 91), (42, 94), (34, 98), (30, 96), (25, 92), (18, 88), (16, 80), (17, 74), (16, 71), (12, 75),
        (4, 74), (2, 68), (5, 63), (9, 59), (14, 53), (30, 40), (13, 55), (8, 56), (2, 54), (2, 50), (8, 46), (14, 44), (22, 40), (30, 36), (33, 33),
        (22, 32), (14, 28), (10, 20)]),
    "goddessFarore": dict(src="goldenGoddesses_trio.jpg", core=[[(44, 15), (53, 15), (54, 23), (49, 27), (44, 23)], [(32, 31), (33, 34), (9, 48), (7, 45)], [(35, 29), (57, 29), (59, 45), (59, 60), (56, 88), (45, 96), (30, 88), (28, 60), (32, 45)]], box=(1460, 20, 2090, 1200), bg=night_sky, shape=[
        (7, 23), (15, 20), (24, 18), (25, 11), (29, 9), (32, 12), (40, 10), (48, 8), (58, 10), (63, 11), (70, 9), (73, 13), (67, 17), (65, 22), (68, 27), (73, 26),
        (77, 20), (82, 18), (89, 25), (87, 28), (82, 30), (75, 32), (70, 35), (66, 38), (64, 42), (66, 47), (72, 55), (80, 65), (88, 72), (90, 76), (95, 80),
        (98, 88), (92, 94), (85, 91), (83, 82), (82, 78), (78, 77), (74, 73), (70, 68), (66, 70), (66, 82), (58, 88), (48, 90), (40, 94), (32, 98), (26, 96),
        (18, 92), (10, 86), (10, 78), (13, 66), (17, 58), (27, 42), (12, 53), (8, 55), (5, 50), (6, 46), (10, 43), (16, 38), (22, 33), (26, 32), (14, 31),
        (6, 28)]),
    "goddessOfTime": dict(src="goddessOfTime_bg.jpg", box=(100, 100, 620, 940), shape=[
        (24, 3), (27, 4), (28, 20), (31, 21), (30, 10), (35, 6), (43, 2), (47, 5), (55, 8), (59, 11), (54, 14), (53, 17), (57, 15), (70, 12), (84, 9),
        (91, 9), (87, 16), (81, 21), (82, 28), (78, 34), (70, 38), (62, 41), (53, 43), (53, 46), (57, 53), (61, 61), (64, 70), (67, 80), (73, 86), (83, 90),
        (93, 94), (90, 97), (70, 97), (50, 97), (30, 98), (16, 96), (14, 88), (17, 80), (10, 76), (6, 72), (5, 62), (10, 50), (15, 42), (20, 36), (23, 33),
        (19, 23), (21, 20), (22, 5)]),
    "gerudoGoddess": dict(src="gerudoGoddess_bg.jpg", box=(140, 50, 680, 500), shape=[
        (40, 10), (44, 5), (49, 3), (54, 5), (57, 10), (58, 14), (56, 20), (58, 24), (62, 21), (66, 22), (70, 27), (69, 33), (66, 38), (62, 42), (66, 45),
        (70, 50), (78, 53), (88, 53), (94, 55), (92, 58), (84, 58), (80, 60), (86, 63), (92, 66), (92, 74), (88, 78), (78, 79), (62, 79), (55, 80), (45, 84),
        (35, 88), (28, 92), (22, 96), (17, 100), (12, 100), (16, 94), (22, 88), (28, 83), (20, 80), (10, 78), (6, 73), (7, 66), (14, 62), (20, 60), (14, 58),
        (4, 56), (6, 53), (14, 52), (22, 52), (30, 48), (32, 42), (30, 36), (32, 30), (36, 27), (41, 26), (42, 22), (40, 16)]),
}


def cut(r: dict) -> Image.Image:
    im = Image.open(SRC / r["src"]).convert("RGB").crop(r["box"])
    a = np.array(im).astype(np.int32)
    h, w, _ = a.shape
    inside = poly((h, w), [r["shape"]]) & ~poly((h, w), r.get("gaps", []))
    if r.get("bg"):
        # Backdrop pixels connected to the outside of the silhouette (within a few pixels of its edge) are dropped.
        depth = r.get("depth", 0)
        keep = np.array(Image.fromarray((inside * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(depth))) > 127 if depth else np.zeros_like(inside)
        keep |= poly((h, w), r.get("core", [])) & inside  # the dark bodies: always kept
        cand = (r["bg"](a) & ~keep) | ~inside
        seeds = [(int(y), int(x)) for y, x in zip(*np.nonzero(~inside))][::7]
        inside &= ~flood(cand, seeds)
    m = Image.fromarray((inside * 255).astype(np.uint8), "L")
    m = m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.4))
    return trim(Image.merge("RGBA", (*im.split(), m)))


def horned() -> Image.Image:
    im = Image.open(SRC / "hornedDemon.png").convert("RGBA")
    r, g, b, al = im.split()
    im = Image.merge("RGBA", (r, g, b, al.point(lambda v: 0 if v < 12 else v)))
    im = trim(im)
    if im.height > 1100:
        k = 1100 / im.height
        im = im.resize((round(im.width * k), 1100), Image.LANCZOS)
    return im


def main() -> None:
    OUT.mkdir(exist_ok=True)
    only = set(sys.argv[1:])
    preview = os.environ.get("PREVIEW")
    jobs = [(cid, lambda rr=r: cut(rr)) for cid, r in RECIPES.items()] + [("hornedDemon", horned)]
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
