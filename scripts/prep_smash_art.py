#!/usr/bin/env python3
"""Prepare the Super Smash Bros. pack source art (art_sources/smash/): copy to art-src/ under game ids as trimmed RGBA
PNGs. Pillow and NumPy only (no rembg).

Almost every source is already a transparent render: its faint halo is cleared, it is trimmed and scaled down.
The exceptions:

  devilKazuya.png, megaCharizardX.jpg  white backdrops: near-white pixels connected to the border are keyed out
                                       (flood fill), the edge is feathered, the largest region kept.
  iceClimbers_popoNana.png  -> popo (blue, lower left), nana (pink, upper right)
  duckHunt_dogDuck.webp     -> duckHuntDog (lower), duckHuntDuck (upper)
  banjoKazooie.webp         -> banjo (the bear), kazooie (the bird)
  rosalina.png              -> rosalina (without her Luma), luma (the Luma, upper right)
      Two characters in one render. Each is split by a geodesic flood: seed pixels are labelled by colour (Popo's
      blue parka, Nana's pink one; the dog's brown, the duck's white and purple; the bird's red and gold feathers,
      the bear's brown fur and blue backpack) and by hand-placed boxes (fractions of the image) where colour can't
      tell them apart (the hammers, the duck's feet, the backpack Kazooie rides in). Every other opaque pixel takes
      the label of the nearest seed through the figure (not across empty space), so fur, faces and hands follow
      the body they are joined to. Each figure keeps its largest region and a feathered edge.
  pokemonTrainer_altF.webp  -> pokemonTrainerF (alt art for pokemonTrainer)
  masterCoreHeart.webp      -> masterCoreHeart (Master Core's exposed heart: its final phase and alt art)
  redPikmin.webp            -> redPikmin, and recoloured: bluePikmin (the red body hue-shifted to blue),
                               purplePikmin (to violet, and a little stouter)
  yellowPikmin.png          -> yellowPikmin, and recoloured: whitePikmin (the yellow body desaturated to white)
  hero.png                  -> dqHero (`hero` is an existing class id)
  pyra.webp                 -> pyra (a caption printed beside her is dropped: only the largest region is kept)

Master Shadow has no art of its own: it shows the unit it copies, darkened (engine/smash.ts, ui).

Usage: python3 scripts/prep_smash_art.py [ids...]   (then ONLY=... python3 scripts/process_art.py)
       PREVIEW=<dir> also writes <dir>/<id>_preview.png (on magenta), for checking a cut.
"""
import os
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "art_sources" / "smash"
OUT = ROOT / "art-src"
MAX_H = 1100

# id -> source file (plain copies: already transparent).
COPIES = {
    "mario": "mario.png", "luigi": "luigi.png", "peach": "peach.png", "daisy": "daisy.png", "bowser": "bowser.png", "drMario": "drMario.webp",
    "bowserJr": "bowserJr.png", "piranhaPlant": "piranhaPlant.png", "yoshi": "yoshi.png", "wario": "wario.png", "donkeyKong": "donkeyKong.webp",
    "diddyKong": "diddyKong.webp", "kingKRool": "kingKRool.webp",
    "samus": "samus.png", "darkSamus": "darkSamus.webp", "zeroSuitSamus": "zeroSuitSamus.webp", "ridley": "ridley.webp",
    "kirby": "kirby.png", "metaKnight": "metaKnight.png", "kingDedede": "kingDedede.png",
    "fox": "fox.webp", "falco": "falco.webp", "wolf": "wolf.webp",
    "pikachu": "pikachu.png", "jigglypuff": "jigglypuff.png", "pichu": "pichu.png", "mewtwo": "mewtwo.png", "pokemonTrainer": "pokemonTrainer.webp",
    "pokemonTrainerF": "pokemonTrainer_altF.webp", "squirtle": "squirtle.png", "ivysaur": "ivysaur.png", "charizard": "charizard.png",
    "lucario": "lucario.png", "greninja": "greninja.png", "incineroar": "incineroar.png",
    "marth": "marth.png", "lucina": "lucina.webp", "roy": "roy.png", "chrom": "chrom.webp", "ike": "ike.webp", "robin": "robin.webp",
    "corrin": "corrin.webp", "byleth": "byleth.webp",
    "pit": "pit.webp", "darkPit": "darkPit.webp", "palutena": "palutena.webp", "ness": "ness.webp", "lucas": "lucas.png",
    "villager": "villager.webp", "isabelle": "isabelle.png", "shulk": "shulk.png", "mythra": "mythra.png",
    "captainFalcon": "captainFalcon.webp", "mrGameAndWatch": "mrGameAndWatch.webp", "olimar": "olimar.png", "rob": "rob.png",
    "wiiFitTrainer": "wiiFitTrainer.webp", "littleMac": "littleMac.png", "inkling": "inkling.png", "minMin": "minMin.png",
    "snake": "snake.webp", "sonic": "sonic.webp", "megaMan": "megaMan.png", "pacMan": "pacMan.webp", "ryu": "ryu.png", "ken": "ken.png",
    "cloud": "cloud.webp", "bayonetta": "bayonetta.webp", "simon": "simon.png", "richter": "richter.png", "joker": "joker.webp",
    "dqHero": "hero.png", "terry": "terry.png", "steve": "steve.webp", "sephiroth": "sephiroth.webp", "kazuya": "kazuya.png", "sora": "sora.png",
    "miiBrawler": "miiBrawler.webp", "miiSwordfighter": "miiSwordfighter.webp", "miiGunner": "miiGunner.webp",
    "redPikmin": "redPikmin.webp", "yellowPikmin": "yellowPikmin.png", "arsene": "arsene.webp", "superSonic": "superSonic.webp",
    "oneWingedSephiroth": "oneWingedSephiroth.png", "megaLucario": "megaLucario.webp", "megaMewtwoY": "megaMewtwoY.png",
    "superPacMan": "superPacMan.webp", "giganticKirby": "giganticKirby.webp",
    "masterHand": "masterHand.png", "crazyHand": "crazyHand.png", "gigaBowser": "gigaBowser.png", "tabuu": "tabuu.webp",
    "masterCore": "masterCore.png", "masterCoreHeart": "masterCoreHeart.webp", "masterGiant": "masterGiant.webp", "masterBeast": "masterBeast.webp",
    "masterEdges": "masterEdges.webp", "masterFortress": "masterFortress.webp", "galeem": "galeem.webp", "dharkon": "dharkon.webp",
}
# id -> source file with stray marks around the figure.
SOLO = {"pyra": "pyra.webp"}
# id -> source file with a white backdrop.
WHITE = {"devilKazuya": "devilKazuya.png", "megaCharizardX": "megaCharizardX.jpg"}


def trim(im: Image.Image) -> Image.Image:
    box = im.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox()
    return im.crop(box) if box else im


def fit(im: Image.Image) -> Image.Image:
    if im.height > MAX_H:
        k = MAX_H / im.height
        im = im.resize((max(1, round(im.width * k)), MAX_H), Image.LANCZOS)
    return im


def load(name: str) -> Image.Image:
    im = Image.open(SRC / name).convert("RGBA")
    r, g, b, al = im.split()
    return Image.merge("RGBA", (r, g, b, al.point(lambda v: 0 if v < 12 else v)))


def copy(name: str) -> Image.Image:
    return fit(trim(load(name)))


def solo(name: str) -> Image.Image:
    """A render with stray marks (Pyra's file carries a block of Japanese caption text): keep the largest region."""
    im = fit(trim(load(name)))
    a = np.array(im)
    # Opened first, so hairline marks don't join the figure.
    core = np.array(Image.fromarray(((a[..., 3] >= 24) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5))) > 0
    keep = largest(core)
    keep = np.array(Image.fromarray((keep * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 0
    a[..., 3] = np.where(keep, a[..., 3], 0)
    return trim(Image.fromarray(a, "RGBA"))


def largest(mask: np.ndarray) -> np.ndarray:
    """The largest 4-connected region of a boolean mask."""
    h, w = mask.shape
    seen = np.zeros_like(mask, dtype=bool)
    best, best_n = None, 0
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


def feather(keep: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    m = Image.fromarray((keep * 255).astype(np.uint8), "L")
    m = m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    return np.minimum(np.array(m).astype(np.int32), alpha).astype(np.uint8)


def white_key(name: str) -> Image.Image:
    """Key out a white backdrop: near-white pixels reachable from the border."""
    im = Image.open(SRC / name).convert("RGBA")
    if im.height > MAX_H * 1.5:
        k = MAX_H * 1.5 / im.height
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    a = np.array(im).astype(np.int32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    near = (r > 232) & (g > 232) & (b > 232)
    h, w = near.shape
    bg = np.zeros_like(near)
    q = deque()
    for y in range(h):
        for x in (0, w - 1):
            if near[y, x] and not bg[y, x]:
                bg[y, x] = True
                q.append((y, x))
    for x in range(w):
        for y in (0, h - 1):
            if near[y, x] and not bg[y, x]:
                bg[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and near[ny, nx] and not bg[ny, nx]:
                bg[ny, nx] = True
                q.append((ny, nx))
    keep = largest(~bg)
    # Soft edge: pixels close to white at the boundary become partly transparent.
    whiteness = np.clip((np.minimum(np.minimum(r, g), b) - 200) / 55.0, 0, 1)
    al = np.where(keep, 255, 0).astype(np.int32)
    edge = keep & ~np.array(Image.fromarray((keep * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5))).astype(bool)
    al = np.where(edge, (255 * (1 - whiteness * 0.85)).astype(np.int32), al)
    mm = feather(keep, al)
    out = Image.merge("RGBA", (*im.convert("RGB").split(), Image.fromarray(mm, "L")))
    return fit(trim(out))


# ───────── splitting a render of two characters ─────────

def hsv(a: np.ndarray):
    rgb = a[..., :3].astype(np.float32) / 255
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = mx - mn + 1e-6
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = np.where(mx > 0, (mx - mn) / (mx + 1e-6), 0)
    return h, s, mx


def boxes(shape, bs) -> np.ndarray:
    h, w = shape
    m = np.zeros(shape, dtype=bool)
    for x0, y0, x1, y1 in bs:
        m[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)] = True
    return m


def geodesic(opaque: np.ndarray, seeds: list) -> np.ndarray:
    """Label every opaque pixel with the nearest seed label through opaque pixels (multi-source BFS). 0 = unlabelled."""
    h, w = opaque.shape
    lab = np.zeros((h, w), dtype=np.int8)
    q = deque()
    for i, s in enumerate(seeds, 1):
        ys, xs = np.nonzero(s & opaque & (lab == 0))
        lab[ys, xs] = i
        q.extend(zip(ys.tolist(), xs.tolist()))
    while q:
        y, x = q.popleft()
        l = lab[y, x]
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and opaque[ny, nx] and lab[ny, nx] == 0:
                lab[ny, nx] = l
                q.append((ny, nx))
    return lab


def split(name: str, seeders, max_h: int = 900) -> list:
    """Split a two-character render. `seeders`: one function per figure (a, hue, sat, val, yy, xx) -> seed mask."""
    im = load(name)
    if im.height > max_h:
        k = max_h / im.height
        im = im.resize((round(im.width * k), max_h), Image.LANCZOS)
    a = np.array(im).astype(np.int32)
    al = a[..., 3]
    opaque = al >= 24
    hh, ss, vv = hsv(a)
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]].astype(np.float32)
    yy /= a.shape[0]
    xx /= a.shape[1]
    seeds = [f(a, hh, ss, vv, yy, xx) for f in seeders]
    lab = geodesic(opaque, seeds)
    outs = []
    for i in range(1, len(seeders) + 1):
        keep = largest(lab == i)
        mm = feather(keep, al)
        outs.append(fit(trim(Image.merge("RGBA", (*im.convert("RGB").split(), Image.fromarray(mm, "L"))))))
    return outs


def ice_climbers():
    def popo(a, h, s, v, y, x):
        blue = (h > 200) & (h < 285) & (s > 0.25) & (v > 0.25)
        return blue | boxes(h.shape, [(0.30, 0.66, 0.95, 1.0), (0.0, 0.90, 0.30, 1.0), (0.05, 0.40, 0.47, 0.72)])
    def nana(a, h, s, v, y, x):
        pink = ((h > 300) | (h < 12)) & (s > 0.18) & (v > 0.45) & (y < 0.75)
        return (pink & (y < 0.66)) | boxes(h.shape, [(0.45, 0.0, 0.80, 0.12), (0.78, 0.38, 1.0, 0.56)])
    return split("iceClimbers_popoNana.png", [popo, nana])


def duck_hunt():
    def dog(a, h, s, v, y, x):
        brown = (h > 8) & (h < 40) & (s > 0.45) & (v > 0.25) & (v < 0.95)
        return (brown & ~boxes(h.shape, [(0.55, 0.38, 0.70, 0.51)])) | boxes(h.shape, [(0.0, 0.62, 1.0, 1.0)])
    def duck(a, h, s, v, y, x):
        return boxes(h.shape, [(0.30, 0.0, 0.85, 0.36), (0.35, 0.36, 0.56, 0.40), (0.57, 0.40, 0.69, 0.50)])
    return split("duckHunt_dogDuck.webp", [dog, duck])


def banjo_kazooie():
    def banjo(a, h, s, v, y, x):
        brown = (h > 10) & (h < 40) & (s > 0.35) & (v < 0.70) & (y > 0.30)
        blue = (h > 195) & (h < 250) & (s > 0.4)
        return brown | blue | boxes(h.shape, [(0.0, 0.62, 1.0, 1.0)])
    def kazooie(a, h, s, v, y, x):
        feathers = (((h < 12) | (h > 340)) | ((h > 30) & (h < 60))) & (s > 0.5) & (v > 0.5) & (y < 0.42)
        return feathers | boxes(h.shape, [(0.15, 0.0, 0.98, 0.22)])
    return split("banjoKazooie.webp", [banjo, kazooie])


def rosalina_luma():
    def rosa(a, h, s, v, y, x):
        return boxes(h.shape, [(0.0, 0.0, 0.55, 1.0), (0.55, 0.40, 1.0, 1.0)])
    def luma(a, h, s, v, y, x):
        return boxes(h.shape, [(0.60, 0.08, 0.80, 0.26)])
    rosa_im, luma_im = split("rosalina.png", [rosa, luma], max_h=10000)
    return rosa_im, luma_im


# ───────── Pikmin recolours ─────────

def recolour(im: Image.Image, sel, hue: float | None, sat_k: float = 1.0, val_add: float = 0.0) -> Image.Image:
    a = np.array(im).astype(np.float32)
    h, s, v = hsv(a.astype(np.int32))
    m = sel(h, s, v)
    rgb = a[..., :3] / 255
    # Rebuild the selected pixels from (new hue, scaled saturation, value).
    nh = np.where(m, hue if hue is not None else h, h)
    ns = np.where(m, np.clip(s * sat_k, 0, 1), s)
    nv = np.where(m, np.clip(v + val_add, 0, 1), v)
    c = nv * ns
    hp = (nh / 60) % 6
    xq = c * (1 - np.abs(hp % 2 - 1))
    z = np.zeros_like(c)
    r1 = np.select([hp < 1, hp < 2, hp < 3, hp < 4, hp < 5, hp >= 5], [c, xq, z, z, xq, c])
    g1 = np.select([hp < 1, hp < 2, hp < 3, hp < 4, hp < 5, hp >= 5], [xq, c, c, xq, z, z])
    b1 = np.select([hp < 1, hp < 2, hp < 3, hp < 4, hp < 5, hp >= 5], [z, z, xq, c, c, xq])
    mm = (nv - c)
    new = np.stack([r1 + mm, g1 + mm, b1 + mm], -1)
    rgb = np.where(m[..., None], new, rgb)
    out = np.concatenate([rgb * 255, a[..., 3:4]], -1).clip(0, 255).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def red_body(h, s, v):
    return ((h < 22) | (h > 335)) & (s > 0.35)


def yellow_body(h, s, v):
    return (h > 32) & (h < 68) & (s > 0.35)


def blue_pikmin():
    return recolour(copy("redPikmin.webp"), red_body, 218, 1.0, 0.0)


def purple_pikmin():
    im = recolour(copy("redPikmin.webp"), red_body, 278, 0.9, -0.08)
    # Purple Pikmin are stouter.
    return im.resize((round(im.width * 1.25), im.height), Image.LANCZOS)


def white_pikmin():
    return recolour(copy("yellowPikmin.png"), yellow_body, 50, 0.08, 0.10)


def main() -> None:
    OUT.mkdir(exist_ok=True)
    only = set(sys.argv[1:])
    preview = os.environ.get("PREVIEW")
    jobs = [(cid, lambda n=name: copy(n)) for cid, name in COPIES.items()]
    jobs += [(cid, lambda n=name: white_key(n)) for cid, name in WHITE.items()]
    jobs += [(cid, lambda n=name: solo(n)) for cid, name in SOLO.items()]
    pairs = [(("popo", "nana"), ice_climbers), (("duckHuntDog", "duckHuntDuck"), duck_hunt), (("banjo", "kazooie"), banjo_kazooie),
             (("rosalina", "luma"), rosalina_luma)]
    jobs += [("bluePikmin", blue_pikmin), ("purplePikmin", purple_pikmin), ("whitePikmin", white_pikmin)]
    results = []
    for cid, fn in jobs:
        if only and cid not in only:
            continue
        results.append((cid, fn()))
    for ids, fn in pairs:
        if only and not (set(ids) & only):
            continue
        results.extend(zip(ids, fn()))
    for cid, im in results:
        im.save(OUT / f"{cid}.png", optimize=True)
        print(f"-> art-src/{cid}.png {im.size}")
        if preview:
            bg = Image.new("RGBA", im.size, (255, 0, 255, 255))
            bg.alpha_composite(im)
            bg.convert("RGB").save(Path(preview) / f"{cid}_preview.png")


if __name__ == "__main__":
    main()
