import type { WorldDef } from '../../engine/types';
import { REGIONS as OCARINA_REGIONS } from '../ocarina/regions';
import { REGIONS as WILD_REGIONS } from '../wild/regions';
import { REGIONS as LEGEND_REGIONS } from '../legend/regions';

// No new battlefield spaces or tile styles: each region borrows an existing region's terrain names, colours and map
// generation (the doc: the four games use the existing campaign generation).
const BASES = [...OCARINA_REGIONS, ...WILD_REGIONS, ...LEGEND_REGIONS];
const like = (base: string, id: string, name: string, genre: string, blurb: string): WorldDef => {
  const s = BASES.find((r) => r.id === base);
  if (!s) throw new Error(`warriors region base ${base} missing`);
  return { id, name, genre, blurb, color: s.color, terrainNames: { ...s.terrainNames }, terrainColors: { ...s.terrainColors }, map: { ...s.map }, campaign: 'warriors' };
};

/** The route, one region from each game and the finale (in order). */
export const HW_ROUTE = ['valleyOfSeersHW', 'hyruleFieldAoC', 'ancientHyruleAoI', 'hyruleCoH', 'ganonsCastleHW'];
/** Which game each region comes from. */
export const HW_GAME: Record<string, string> = {
  valleyOfSeersHW: 'Hyrule Warriors', hyruleFieldAoC: 'Age of Calamity', ancientHyruleAoI: 'Age of Imprisonment', hyruleCoH: 'Cadence of Hyrule', ganonsCastleHW: 'Hyrule Warriors',
};

export const REGIONS: WorldDef[] = [
  like('deathMountain', 'valleyOfSeersHW', 'Valley of Seers', 'Cia · Wizzro · Volga',
    'The rocky valley under the Temple of the Seers, where the Gates of Souls hang open and the villains of every age march out of them.'),
  like('centralHyrule', 'hyruleFieldAoC', 'Hyrule Field of the Calamity', 'Astor · Harbinger Ganon · the Blights',
    'Hyrule Field a hundred years ago, the day the Calamity rose: Guardians burning, Champions riding out, a hooded prophet watching it all.'),
  like('greatSkyIsland', 'ancientHyruleAoI', 'Ancient Hyrule', 'Zonai Constructs · the Ancient Sages · the Forbidden Construct',
    'The kingdom of the first king and queen during the Imprisoning War, where Zonai knights of light and darkness cross blades among the floating ruins.'),
  like('hyruleField', 'hyruleCoH', 'Hyrule of Cadence', 'Octavo · the NecroDancer',
    'A Hyrule where everything moves to the beat: monsters on the downbeat, heroes on the up, and a dark conductor keeping time.'),
  like('ganonsTowerLttP', 'ganonsCastleHW', "Ganon's Castle", 'every villain · Warriors Ganon',
    'The fortress where the four pieces of the Demon King\'s soul come back together — and every villain of the four wars waits on the stairs.'),
];
