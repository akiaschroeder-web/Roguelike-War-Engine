#!/usr/bin/env python3
"""Bundle the terrain textures into public/textures/textures.json.

Sources: art_sources/textures/<Pack>/<Terrain_Name>.png (512 px, packed at 192 px; seamless, top-down).
The file name is the terrain's display name (spaces as underscores); Basic_Terrain holds
the seven base types. Output: {"uri": {id: data-URI}, "avg": {id: "#rrggbb"}}.

Usage: python3 scripts/pack_textures.py
"""
import base64, io, json, re
from pathlib import Path
from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
rules = (ROOT / 'src' / 'engine' / 'rules.ts').read_text()
seg = rules[rules.index('export const SPECIAL_TERRAIN'):]
seg = seg[:seg.index('\n};')]
by_name: dict[str, list[str]] = {}
for tid, name in re.findall(r"(\w+): \{ name: '((?:[^'\\]|\\.)*)'", seg):
    by_name.setdefault(name.replace("\\'", "'"), []).append(tid)
BASE = {n: n.lower() for n in ['Plain', 'Forest', 'Mountain', 'Water', 'Wall', 'Fort', 'Lava']}

# Textures of paths that run top to bottom; a rotated copy is used where the path runs sideways.
ROTATE = {'bridge', 'microBridge', 'spinnerRail', 'ancientRail', 'magneticRail', 'tightrope', 'railTrack', 'brokenTrack', 'spiritTrack', 'narrowPassage'}
uri, avg, missing = {}, {}, []
for f in sorted((ROOT / 'art_sources' / 'textures').glob('*/*.png')):
    name = f.stem.replace('_', ' ')
    if f.parent.name == 'Basic_Terrain':
        ids = [BASE[name]]
    else:
        ids = by_name.get(name, [])
    if len(ids) != 1:
        missing.append(f'{f.parent.name}/{f.name} -> {ids}'); continue
    im = Image.open(f).convert('RGB').resize((192, 192), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, 'WEBP', quality=82, method=6)
    uri[ids[0]] = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()
    if ids[0] in ROTATE:
        buf = io.BytesIO(); im.transpose(Image.ROTATE_90).save(buf, 'WEBP', quality=82, method=6)
        uri[ids[0] + '@r'] = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()
    r, g, b = np.asarray(im).reshape(-1, 3).mean(0)
    avg[ids[0]] = '#%02x%02x%02x' % (int(r), int(g), int(b))
# Object sprites: art_sources/objects/<Pack>/<Name>.png, mapped to ids by index.tsv. Drawn over the ground.
obj = {}
odir = ROOT / 'art_sources' / 'objects'
if (odir / 'index.tsv').exists():
    for line in (odir / 'index.tsv').read_text().splitlines():
        rel, tid = line.split('\t')
        f = odir / rel
        if not f.exists():
            missing.append(f'object {rel} (not made yet)'); continue
        im = Image.open(f).convert('RGBA')
        bbox = im.getchannel('A').getbbox()
        if bbox: im = im.crop(bbox)
        im.thumbnail((128, 128), Image.LANCZOS)
        sq = Image.new('RGBA', (128, 128)); sq.paste(im, ((128 - im.width) // 2, (128 - im.height) // 2), im)
        buf = io.BytesIO(); sq.save(buf, 'WEBP', quality=85, method=6)
        obj[tid] = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()
out = ROOT / 'public' / 'textures'
out.mkdir(parents=True, exist_ok=True)
(out / 'textures.json').write_text(json.dumps({'uri': uri, 'avg': avg, 'obj': obj}))
print(len(avg), 'textures,', len(obj), 'objects;', (sum(map(len, uri.values())) + sum(map(len, obj.values()))) // 1024, 'KB')
for m in missing: print('UNMATCHED', m)
