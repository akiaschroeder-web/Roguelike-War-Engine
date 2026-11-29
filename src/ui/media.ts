// Image URLs. Newer art ships in a few JSON packs of data URIs (public/packs) to keep
// the published artifact's file count down; everything else is a plain PNG.

const PACKED: Record<'art' | 'portraits', Record<string, string>> = { art: {}, portraits: {} };

/** Load the art packs (call once before the first render; missing packs are fine). */
export async function loadArtPacks(): Promise<void> {
  try {
    const names: string[] = await (await fetch('packs/index.json')).json();
    await Promise.all(names.map(async (n) => {
      const data: Record<string, string> = await (await fetch(`packs/${n}.json`)).json();
      Object.assign(n.startsWith('portraits') ? PACKED.portraits : PACKED.art, data);
    }));
  } catch { /* no packs: fall back to PNG files */ }
}

export function imgUrl(kind: 'art' | 'portraits', id: string): string {
  return PACKED[kind][id] ?? `${kind}/${id}.png`;
}

// Terrain textures (public/textures/textures.json, built by scripts/pack_textures.py).
// One stylesheet rule per terrain type, so tiles only carry a class.
const TEXTURE_AVG: Record<string, string> = {};

export async function loadTextures(): Promise<void> {
  try {
    const data: { uri: Record<string, string>; avg: Record<string, string>; obj?: Record<string, string> } = await (await fetch('textures/textures.json')).json();
    for (const id of Object.keys(data.obj ?? {})) OBJECTS.add(id);
    Object.assign(TEXTURE_AVG, data.avg);
    for (const id of Object.keys(data.uri)) if (id.endsWith('@r')) ROTATABLE.add(id.slice(0, -2));
    const style = document.createElement('style');
    style.textContent = Object.entries(data.uri).map(([id, u]) => id.endsWith('@r')
      ? `.tile.tx.rot.t-${id.slice(0, -2)}{background-image:url("${u}")}`
      : `.tile.tx.t-${id}{background-image:url("${u}")}`).join('\n')
      + (data.uri.plain ? `\n:root{--tx-plain:url("${data.uri.plain}")}` : '')
      + Object.entries(data.obj ?? {}).map(([id, u]) => `\n.tile.ob.t-${id}{background-image:url("${u}"),var(--tx-plain,none)}`).join('');
    document.head.appendChild(style);
  } catch { /* no textures: flat colours */ }
}

const ROTATABLE = new Set<string>();
const OBJECTS = new Set<string>();

/** Object spaces with a sprite (drawn over the region's plain ground). */
export function hasObjectSprite(t: string): boolean {
  return OBJECTS.has(t);
}

/** Paths (rails, bridges, tightropes) whose texture runs top to bottom have a sideways copy. */
export function canRotateTexture(t: string): boolean {
  return ROTATABLE.has(t);
}

export function hasTexture(t: string): boolean {
  return t in TEXTURE_AVG;
}

function hsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

/**
 * Base terrain has one texture but every region its own colour (a desert's "plain" is sand).
 * When the region's colour is far from the texture's, the tile keeps the texture's detail
 * but takes the region's colour (luminosity blend).
 */
export function textureNeedsTint(t: string, regionColor: string): boolean {
  const avg = TEXTURE_AVG[t];
  if (!avg || !/^#[0-9a-f]{6}$/i.test(regionColor)) return false;
  const [h1, s1, l1] = hsl(avg), [h2, s2, l2] = hsl(regionColor);
  const dh = Math.min(Math.abs(h1 - h2), 360 - Math.abs(h1 - h2));
  const chroma = Math.min(s1, s2) > 0.15;
  return (chroma && dh > 35) || Math.abs(s1 - s2) > 0.45 || Math.abs(l1 - l2) > 0.3;
}
