import type { WorldDef } from '../../engine/types';
import { REGIONS as OCARINA_REGIONS } from '../ocarina/regions';
import { REGIONS as LEGEND_REGIONS } from '../legend/regions';

// No new battlefield spaces or tile styles: each region borrows an existing region's terrain names, colours and map
// generation (the doc: no new permanent systems or battlefield spaces).
const BASES = [...OCARINA_REGIONS, ...LEGEND_REGIONS];
const like = (base: string, id: string, name: string, genre: string, blurb: string): WorldDef => {
  const s = BASES.find((r) => r.id === base);
  if (!s) throw new Error(`cdi region base ${base} missing`);
  return { id, name, genre, blurb, color: s.color, terrainNames: { ...s.terrainNames }, terrainColors: { ...s.terrainColors }, map: { ...s.map }, campaign: 'cdi' };
};

/** The route (section 5): the Faces of Evil, the Wand of Gamelon, Zelda's Adventure and the combined finale, in order. */
export const CDI_ROUTE = ['koridaiCDI', 'goronuCDI', 'glutkoCDI', 'militronCDI', 'gamelonCDI', 'dodomaiCDI', 'tolemacCDI', 'shrineOfStrengthCDI', 'ganonsLairCDI'];
/** Which game each region comes from. */
export const CDI_GAME: Record<string, string> = {
  koridaiCDI: 'Link: The Faces of Evil', goronuCDI: 'Link: The Faces of Evil', glutkoCDI: 'Link: The Faces of Evil', militronCDI: 'Link: The Faces of Evil',
  gamelonCDI: 'Zelda: The Wand of Gamelon', dodomaiCDI: 'Zelda: The Wand of Gamelon', tolemacCDI: "Zelda's Adventure", shrineOfStrengthCDI: "Zelda's Adventure",
  ganonsLairCDI: 'all three',
};
/** Tolemac's shrine regions (Celestial Signs; Omfak's Shrine's Power). */
export const TOLEMAC = ['tolemacCDI', 'shrineOfStrengthCDI'];

export const REGIONS: WorldDef[] = [
  like('hyruleField', 'koridaiCDI', 'Koridai', 'Gwonam · Moblins · Goriya',
    'The island Ganon took for his own, where a sorcerer on a magic carpet waits for a hero who is bored enough to come.'),
  like('kakarikoGraveyard', 'goronuCDI', "Goronu's Domain", 'Goronu · Stalfos · Gibdos',
    'The necromancer\'s crypts and bone-fields on Koridai, where nothing that dies stays down for long.'),
  like('mysteriousForest', 'glutkoCDI', "Glutko's Lair", 'Glutko · Octoroks · Ropes',
    'A damp, overgrown hollow where everything smells faintly of dinner — and something enormous is always hungry.'),
  like('deathMountain', 'militronCDI', "Militron's Fortress", 'Militron · Darknuts · Iron Knuckles',
    'A fortress of iron on the mountain, drilled by the armoured warlord of the Faces of Evil.'),
  like('mabeVillage', 'gamelonCDI', 'Gamelon', "Morshu's Shop · the DiC Ganon's raiders",
    'The island of Duke Onkled, its villages full of merchants and lamp oil — and, lately, of monsters that come out of a jar.'),
  like('hyruleCastle', 'dodomaiCDI', 'Dodomai Palace', 'Duke Onkled · Darknuts',
    'The Duke\'s palace on Gamelon, where the King of Hyrule was last seen at dinner.'),
  like('talTalHeights', 'tolemacCDI', 'Tolemac', 'the shrines · the Celestial Signs',
    'The land of Zelda\'s Adventure: seven shrines, seven Celestial Signs, and a great many things that want them back.'),
  like('easternPalace', 'shrineOfStrengthCDI', 'Shrine of Strength', 'Omfak · Darknuts · Wizzrobes',
    'Tolemac\'s shrine of strength, held by a wolf-headed guardian whom the shrine\'s old magic still obeys.'),
  like('ganonsTowerLttP', 'ganonsLairCDI', "Ganon's Lair", 'Ganon · Hectan · every Face of Evil',
    'The Prince of Darkness\'s stronghold, where the three games end: a pit, a throne, and a dark magician at his side.'),
];
