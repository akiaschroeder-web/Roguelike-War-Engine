#!/usr/bin/env python3
"""Prepare the CD-i mini pack (art_sources/cdi/) and DiC micro pack (art_sources/dic/) source art: copy to art-src/ under
game ids as trimmed RGBA PNGs. Pillow and NumPy only (no rembg).

CD-i art (art_sources/cdi): already cut out. Near-invisible alpha (< 12) is cleared, small renders (shortest side
< 420px) get a 2x premultiplied LANCZOS upscale with a light unsharp mask, then everything is trimmed.

DiC art (art_sources/dic): TV screen captures with painted backgrounds. Each is cut out with a per-image recipe:
  1. a colour predicate marks background-like pixels (the backdrop's hues and values);
  2. hand-tuned polygons force regions to background (scenery the predicate can't tell apart) or to the character
     (pieces of the character that look like the backdrop: claws, the sword, wings);
  3. the background is flood-filled from the image border (and from any extra seed points inside enclosed gaps)
     through background-like pixels, so dark outlines inside the character stop it;
  4. the character mask is closed (to recover thin interior lines), small specks are dropped, it is grown by a pixel
     to keep the outer outline, and the edge is feathered;
  5. the result is trimmed and, if small, upscaled 2x.
  The frames cut the characters off at the bottom (and sometimes the sides): those edges stay hard, as in the source.
  harkinianDiC_alt.webp -> harkinianDiC (the animated look of the CD-i kingHarkinian entry).

Usage: python3 scripts/prep_cdi_art.py [ids...]   (then ONLY=... python3 scripts/process_art.py)
       PREVIEW=<dir> also writes <dir>/<id>_preview.png (on magenta), for checking a cut.
"""
import os
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
CDI = ROOT / "art_sources" / "cdi"
DIC = ROOT / "art_sources" / "dic"
OUT = ROOT / "art-src"
SMALL = 420


def trim(im: Image.Image) -> Image.Image:
    box = im.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox()
    return im.crop(box) if box else im


def clean_halo(im: Image.Image, cut: int = 12) -> Image.Image:
    r, g, b, a = im.split()
    return Image.merge("RGBA", (r, g, b, a.point(lambda v: 0 if v < cut else v)))


def resize_premul(im: Image.Image, k: int) -> Image.Image:
    """Upscale RGBA by k with premultiplied alpha (no dark or coloured fringes from transparent pixels)."""
    a = np.array(im.convert("RGBA")).astype(np.float64) / 255.0
    pre = a.copy()
    pre[..., :3] *= pre[..., 3:4]
    w, h = im.size
    chans = [Image.fromarray((pre[..., i] * 255).round().astype(np.uint8), "L").resize((w * k, h * k), Image.LANCZOS) for i in range(4)]
    up = np.dstack([np.array(c).astype(np.float64) / 255.0 for c in chans])
    al = up[..., 3:4]
    rgb = np.where(al > 1e-3, up[..., :3] / np.maximum(al, 1e-3), 0)
    out = np.dstack([np.clip(rgb, 0, 1), al]) * 255
    return Image.fromarray(out.round().astype(np.uint8), "RGBA")


def sharpen(im: Image.Image) -> Image.Image:
    r, g, b, a = im.split()
    rgb = Image.merge("RGB", (r, g, b)).filter(ImageFilter.UnsharpMask(radius=1.4, percent=50, threshold=2))
    return Image.merge("RGBA", (*rgb.split(), a))


def flood(mask: np.ndarray, seeds: list[tuple[int, int]]) -> np.ndarray:
    """Pixels of `mask` 4-connected to any seed (y, x)."""
    h, w = mask.shape
    out = np.zeros_like(mask, dtype=bool)
    q = deque()
    for y, x in seeds:
        if 0 <= y < h and 0 <= x < w and mask[y, x] and not out[y, x]:
            out[y, x] = True
            q.append((y, x))
    while q:
        y, x = q.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not out[ny, nx]:
                out[ny, nx] = True
                q.append((ny, nx))
    return out


def components(mask: np.ndarray) -> list[np.ndarray]:
    """Connected components (4-connected) of a boolean mask, largest first."""
    seen = np.zeros_like(mask, dtype=bool)
    out = []
    ys, xs = np.nonzero(mask)
    for y, x in zip(ys, xs):
        if seen[y, x]:
            continue
        c = flood(mask & ~seen, [(int(y), int(x))])
        seen |= c
        out.append(c)
    return sorted(out, key=lambda c: -int(c.sum()))


def morph(mask: np.ndarray, op: str, size: int) -> np.ndarray:
    im = Image.fromarray((mask * 255).astype(np.uint8), "L")
    f = ImageFilter.MaxFilter(size) if op == "dilate" else ImageFilter.MinFilter(size)
    return np.array(im.filter(f)) > 127


def poly_mask(shape: tuple[int, int], polys: list[list[tuple[float, float]]]) -> np.ndarray:
    """Polygons in fractions of the image (x, y), filled."""
    h, w = shape
    im = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(im)
    for p in polys:
        d.polygon([(x * w, y * h) for x, y in p], fill=255)
    return np.array(im) > 127


def border_seeds(h: int, w: int, sides: str = "tblr") -> list[tuple[int, int]]:
    s = []
    if "t" in sides: s += [(0, x) for x in range(w)]
    if "b" in sides: s += [(h - 1, x) for x in range(w)]
    if "l" in sides: s += [(y, 0) for y in range(h)]
    if "r" in sides: s += [(y, w - 1) for y in range(h)]
    return s


def hsv(a: np.ndarray):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a.max(axis=2)
    mn = a.min(axis=2)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    return r, g, b, mx, mn, sat


# ── The DiC recipes ──
# bg(r, g, b, max, min, sat) -> background-like; polygons are (x, y) fractions; seeds are extra (x, y) fraction points
# inside enclosed background gaps; sides: which image borders are backdrop (the frame cuts the character at the others).
def link_bg(r, g, b, mx, mn, sat):
    # Blue speed-streak backdrop: blue-dominant, or pale blue-white streaks.
    return ((b > r + 25) & (b > g + 5)) | ((mn > 170) & (b >= r) & (b >= g - 5) & (b - r > 8))


def zelda_bg(r, g, b, mx, mn, sat):
    # Green stone and sky, and the near-black archway (the bow is navy: blue-dominant, so it stays).
    green = (g >= r - 4) & (b - g < 30) & ~((r > 150) & (g > 120))
    dark = (mx < 48) & ~(b > g + 14)
    return green | dark


def spryte_bg(r, g, b, mx, mn, sat):
    # The night forest: dark blues, greens and red-brown trunks. Her skin, dress, hair and wings are all bright.
    return (mx < 118) | ((b > r + 30) & (mx < 170))


def ganon_bg(r, g, b, mx, mn, sat):
    # The mauve flagstones and their joints: light, and only a little bluer than red (his robe is far bluer and
    # darker; his skin is redder than blue).
    tiles = (mn > 78) & (b - r < 45) & (b >= r - 6)
    joints = (mn > 20) & (b - r < 40) & (b >= r - 6) & (sat < 0.5)
    return tiles | joints


def sing_bg(r, g, b, mx, mn, sat):
    # Violet-blue crystals: blue-dominant, brighter than her black hair.
    return (b > r + 18) & (b > g + 22) & (mx > 70)


def harkinian_bg(r, g, b, mx, mn, sat):
    # Blue tower bricks and the starry sky.
    return (b > r + 12) & (b > g + 5) & (mn < 120)


DIC_RECIPES = {
    "linkDiC": dict(src="linkDiC.jpg", bg=link_bg, sides="tblr",
                    # Keep the sword's pale blade (it is as light as the streaks); drop a dark streak top left.
                    include=[[(0.075, 0.335), (0.115, 0.305), (0.200, 0.380), (0.300, 0.560), (0.300, 0.640), (0.250, 0.650)]],
                    include_if=lambda r, g, b, mx, mn, sat: b - r < 45,
                    exclude=[[(0.0, 0.0), (1.0, 0.0), (1.0, 0.045), (0.0, 0.045)], [(0.0, 0.100), (0.320, 0.100), (0.320, 0.250), (0.0, 0.250)]]),
    "zeldaDiC": dict(src="zeldaDiC.png", bg=zelda_bg, sides="tlr",
                     # The stones behind her are teal-green like parts of the bow's shading, and the roof tiles are her
                     # hair's colour: her silhouette (bow and arrow included, the thin bowstring left out) is hand-traced.
                     shape=[(0.290, 0.290), (0.330, 0.270), (0.380, 0.280), (0.440, 0.330), (0.470, 0.380), (0.600, 0.300), (0.680, 0.250), (0.630, 0.170),
                            (0.570, 0.090), (0.560, 0.060), (0.630, 0.050), (0.700, 0.100), (0.720, 0.170), (0.740, 0.200), (0.860, 0.160), (0.800, 0.250),
                            (0.780, 0.300), (0.790, 0.380), (0.770, 0.440), (0.800, 0.550), (0.790, 0.700), (0.750, 0.820), (0.710, 0.910), (0.690, 0.870),
                            (0.730, 0.700), (0.740, 0.550), (0.720, 0.470), (0.660, 0.480), (0.580, 0.550), (0.560, 0.620), (0.560, 0.780), (0.580, 0.900),
                            (0.600, 1.000), (0.300, 1.000), (0.280, 0.930), (0.260, 0.780), (0.200, 0.740), (0.130, 0.750), (0.120, 0.700), (0.150, 0.660),
                            (0.210, 0.620), (0.210, 0.530), (0.250, 0.500), (0.260, 0.440), (0.250, 0.360), (0.270, 0.310)],
                     enclosed=400),
    "spryte": dict(src="spryte.webp", bg=spryte_bg, sides="tblr",
                   seeds=[(0.300, 0.560), (0.520, 0.920)],
                   include_if=lambda r, g, b, mx, mn, sat: mx > 125,
                   include=[[(0.130, 0.000), (0.370, 0.000), (0.420, 0.420), (0.330, 0.470)],
                            [(0.560, 0.000), (0.720, 0.000), (0.700, 0.260), (0.540, 0.300)]]),
    "ganonDiC": dict(src="ganonDiC.jpg", bg=ganon_bg, sides="tblr", crop=3, open=3,
                     seeds=[(0.815, 0.660), (0.800, 0.560), (0.805, 0.720)],
                     exclude=[[(0.000, 0.800), (0.215, 0.800), (0.215, 1.000), (0.000, 1.000)]]),
    "sing": dict(src="sing.webp", bg=sing_bg, sides="tlr",
                 # Her black hair and dark green tunic are the same colours as the cave's shadows: her silhouette is
                 # hand-traced (the crystals inside it are still keyed out by colour).
                 enclosed=400,
                 shape=[(0.400, 0.060), (0.470, 0.045), (0.550, 0.045), (0.630, 0.070), (0.700, 0.130), (0.740, 0.220), (0.760, 0.320), (0.770, 0.410),
                        (0.850, 0.415), (0.940, 0.420), (0.920, 0.450), (0.820, 0.490), (0.790, 0.520), (0.820, 0.600), (0.850, 0.700), (0.860, 0.800),
                        (0.800, 0.870), (0.700, 0.880), (0.690, 0.950), (0.640, 1.000), (0.000, 1.000), (0.000, 0.720), (0.100, 0.740), (0.160, 0.700),
                        (0.180, 0.620), (0.220, 0.550), (0.270, 0.450), (0.250, 0.420), (0.330, 0.420), (0.330, 0.300), (0.340, 0.180), (0.370, 0.100)],
                 # Her claws are crystal-coloured: keep them.
                 include=[[(0.000, 0.700), (0.160, 0.700), (0.170, 0.960), (0.000, 0.960)],
                          [(0.270, 0.760), (0.520, 0.740), (0.520, 0.980), (0.280, 0.960)]]),
    "harkinianDiC": dict(src="harkinianDiC_alt.webp", bg=harkinian_bg, sides="tlr"),
}


def cut_dic(cid: str, r: dict) -> Image.Image:
    im = Image.open(DIC / r["src"]).convert("RGB")
    if r.get("crop"):  # a black frame around the capture
        c = r["crop"]
        im = im.crop((c, c, im.width - c, im.height - c))
    a = np.array(im).astype(np.int32)
    h, w, _ = a.shape
    cand = r["bg"](*hsv(a))
    inc = poly_mask((h, w), r.get("include", []))
    if r.get("include_if"):  # only the pixels in the include polygons that pass this test
        inc &= r["include_if"](*hsv(a))
    exc = poly_mask((h, w), r.get("exclude", []))
    if r.get("shape"):  # a hand-traced silhouette: everything outside it is backdrop
        exc |= ~poly_mask((h, w), [r["shape"]])
    cand = (cand | exc) & ~inc
    seeds = border_seeds(h, w, r.get("sides", "tblr")) + [(int(y * h), int(x * w)) for x, y in r.get("seeds", [])]
    seeds += [(int(y), int(x)) for y, x in zip(*np.nonzero(exc))][::50]
    bg = flood(cand, seeds) | exc
    if r.get("enclosed"):  # backdrop showing through enclosed gaps (between an arm and the body…): big leftover patches
        for c in components(cand & ~bg):
            if c.sum() >= r["enclosed"]:
                bg |= c
    fg = ~bg
    if r.get("open"):  # drop thin lines of scenery (tile joints) before closing
        fg = morph(morph(fg, "erode", r["open"]), "dilate", r["open"])
    fg = morph(morph(fg, "dilate", 5), "erode", 5)
    comps = components(fg)
    keep = np.zeros_like(fg)
    for c in comps:
        if c.sum() >= 0.02 * comps[0].sum():
            keep |= c
    keep = morph(keep, "dilate", 3) & ~exc | (inc & keep)
    alpha = Image.fromarray((keep * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(0.9))
    # Hard edges where the frame cuts the character.
    al = np.array(alpha)
    for side in "tblr":
        if side not in r.get("sides", "tblr"):
            if side == "b": al[-2:, :] = np.where(keep[-2:, :], 255, al[-2:, :])
            if side == "t": al[:2, :] = np.where(keep[:2, :], 255, al[:2, :])
            if side == "l": al[:, :2] = np.where(keep[:, :2], 255, al[:, :2])
            if side == "r": al[:, -2:] = np.where(keep[:, -2:], 255, al[:, -2:])
    out = Image.merge("RGBA", (*im.split(), Image.fromarray(al, "L")))
    out = trim(out)
    if min(out.size) < SMALL:
        out = sharpen(resize_premul(out, 2))
    return out


def prep_cdi(path: Path) -> Image.Image:
    im = clean_halo(Image.open(path).convert("RGBA"))
    if min(im.size) < SMALL:
        im = sharpen(resize_premul(im, 2))
    return trim(im)


def main() -> None:
    OUT.mkdir(exist_ok=True)
    only = set(sys.argv[1:])
    preview = os.environ.get("PREVIEW")
    jobs: list[tuple[str, callable]] = []
    for path in sorted(CDI.iterdir()):
        if path.suffix.lower() in (".png", ".webp", ".jpg", ".jpeg"):
            jobs.append((path.stem, lambda p=path: prep_cdi(p)))
    for cid, r in DIC_RECIPES.items():
        jobs.append((cid, lambda c=cid, rr=r: cut_dic(c, rr)))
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
