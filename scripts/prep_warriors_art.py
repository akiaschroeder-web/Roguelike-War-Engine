#!/usr/bin/env python3
"""Prepare Hyrule Warriors & Cadence of Hyrule source art (art_sources/warriors/): copy to art-src/ under game ids as
trimmed RGBA PNGs. Pillow and NumPy only.

Special cases:
  dragonVolga.webp               a tiny RGB render on an off-white backdrop. Upscaled 3x first (LANCZOS, then a light
                                 unsharp mask), then the backdrop is keyed out from the border with a soft edge. Its
                                 left wing is a flat, see-through grey: it is tinted part of the way toward the dark
                                 right wing's colour (and made opaque) so the two wings match.
  calamityGanonManifested.webp   a tiny transparent render: upscaled 3x (premultiplied LANCZOS, so the red glow keeps
                                 no dark fringe) with a light unsharp mask.
  other small renders            (shortest side < 420px) a 2x premultiplied LANCZOS upscale.
  everything else                already transparent: near-invisible alpha (< 12) is cleared, then trimmed.
  *_alt files                    -> their game ids: soogaAoC (the existing Sooga), ganondorfHW (the OoT Ganondorf),
                                 ganonCoH (the A Link to the Past / Era of Legend Ganon). sooga.webp is Sooga's
                                 Age of Calamity alt art too (soogaAoC). necrodancer.png is the NecroDancer Ganon unit.

Usage: python3 scripts/prep_warriors_art.py   (then ONLY=... python3 scripts/process_art.py)
"""
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "art_sources" / "warriors"
OUT = ROOT / "art-src"

RENAME = {"sooga": "soogaAoC", "ganondorfHW_alt": "ganondorfHW", "ganonCoH_alt": "ganonCoH"}
SMALL = 420
TINY = {"dragonVolga": 3, "calamityGanonManifested": 3}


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
    rgb = Image.merge("RGB", (r, g, b)).filter(ImageFilter.UnsharpMask(radius=1.6, percent=60, threshold=2))
    return Image.merge("RGBA", (*rgb.split(), a))


def flood(mask: np.ndarray, seeds: list[tuple[int, int]]) -> np.ndarray:
    """Pixels of `mask` 4-connected to any seed (y, x)."""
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


def border_seeds(h: int, w: int) -> list[tuple[int, int]]:
    return [(0, x) for x in range(w)] + [(h - 1, x) for x in range(w)] + [(y, 0) for y in range(h)] + [(y, w - 1) for y in range(h)]


def dragon_volga(im: Image.Image) -> Image.Image:
    k = TINY["dragonVolga"]
    w, h = im.size
    rgb = im.convert("RGB").resize((w * k, h * k), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.6, percent=60, threshold=2))
    a = np.array(rgb).astype(np.int32)
    H, W, _ = a.shape
    mn = a.min(axis=2)
    sat = a.max(axis=2) - mn
    # The backdrop: bright, unsaturated, connected to the border. Soft edge between 228 and 244.
    bg = flood((mn > 228) & (sat < 22), border_seeds(H, W))
    alpha = np.full((H, W), 255, dtype=np.int32)
    soft = np.clip((244 - mn) * 255 // 16, 0, 255)
    alpha[bg] = soft[bg]
    alpha = np.array(Image.fromarray(alpha.astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(0.6))).astype(np.int32)
    # Unmix the backdrop from the soft edge (no white fringe): colour = (c - (1 - a) * backdrop) / a.
    paper = np.median(a[bg], axis=0) if bg.any() else np.array([249, 249, 249])
    fa = np.clip(alpha / 255.0, 1e-3, 1)[..., None]
    edge = (alpha > 0) & (alpha < 255)
    a = np.where(edge[..., None], np.clip((a - (1 - fa) * paper) / fa, 0, 255), a).astype(np.int32)
    # The see-through grey left wing: unsaturated mid-grey pixels in the left 45% of the image, connected together.
    ys, xs = np.mgrid[0:H, 0:W]
    grey = (sat < 18) & (mn > 120) & (mn < 228) & (xs < W * 0.45) & (alpha > 0)
    seed_y, seed_x = np.argwhere(grey)[len(np.argwhere(grey)) // 2]
    wing = flood(grey, [(int(seed_y), int(seed_x))])
    dark = (xs > W * 0.55) & (a.max(axis=2) < 90) & (alpha > 200)
    target = a[dark].mean(axis=0) if dark.any() else np.array([50, 40, 45])
    out = a.astype(np.float64)
    t = 0.45
    out[wing] = out[wing] * (1 - t) + target * t
    alpha[wing] = 255
    return Image.fromarray(np.dstack([np.clip(out, 0, 255), alpha]).astype(np.uint8), "RGBA")


def main() -> None:
    OUT.mkdir(exist_ok=True)
    for path in sorted(SRC.iterdir()):
        if path.suffix.lower() not in (".png", ".webp", ".jpg", ".jpeg"):
            continue
        stem = path.stem
        cid = RENAME.get(stem, stem)
        im = Image.open(path)
        if stem == "dragonVolga":
            im = dragon_volga(im)
        else:
            im = clean_halo(im.convert("RGBA"))
            if stem in TINY:
                im = sharpen(resize_premul(im, TINY[stem]))
            elif min(im.size) < SMALL:
                im = resize_premul(im, 2)
        im = trim(im)
        im.save(OUT / f"{cid}.png", optimize=True)
        print(f"{path.name} -> art-src/{cid}.png {im.size}")


if __name__ == "__main__":
    main()
