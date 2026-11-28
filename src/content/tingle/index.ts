import { ART_ALIASES, ART_IDS, ART_VARIANTS } from './art';
import { ABILITIES, SKILLS } from './abilities';
import { COMMANDERS } from './commanders';
import { EVENTS } from './events';
import { GEAR, ITEMS } from './gear';
import { CLASSES, RACES, TEMPLATES } from './units';
import { WEAPONS } from './weapons';
import type { ContentPack } from '../types';

export { NON_COMBAT, SCARECROW_MUSIC, TINGLE_AIM, TINGLE_LEARNABLE, TINGLE_RUPEES } from './abilities';
export type { TgAim } from './abilities';
export { TINGLE_DEFAULT_ART, TINGLE_LOADOUTS } from './commanders';
export type { TingleLoadout } from './commanders';
export { ENCOUNTERS } from './events';
export { TINGLE_STATUES } from './gear';
export { BALLOON_TRIO, ISLAND_WORKERS, SCARECROWS, TINGLE_IDS } from './units';

/** Quest items: the Scarecrow's Song, once learned (the Lakeside Scarecrows). */
export const QUEST_ITEMS: { id: string; name: string; desc: string }[] = [
  { id: 'scarecrowsSong', name: "Scarecrow's Song", desc: 'A song of your own, taught to Pierre by the lake. Instrument players can call him with it in battle.' },
];

// The Tingle micro pack (+ the Tingle Island add-on) and the Ocarina of Time scarecrow add-on (docs/tingle-pack.md):
// nine units from Rosy Rupeeland, the Balloon Trip of Love and The Wind Waker, Pierre and Bonooru, their equipment and
// items, Tingle's learnable abilities and loadouts, and six special encounters in the existing campaigns (no campaign
// of its own: engine/tingleRun.ts). Kits in engine/tingle.ts. Tingle himself keeps his Majora's Mask entry.
export const TINGLE: ContentPack = {
  id: 'tingle',
  name: 'The Legend of Zelda: Tingle',
  races: RACES,
  classes: CLASSES,
  weapons: WEAPONS,
  gear: GEAR,
  items: ITEMS,
  abilities: ABILITIES,
  factions: [],
  supportPairs: [],
  monsterChance: {},
  permanentItems: [],
  skills: SKILLS,
  regions: [],
  templates: TEMPLATES,
  enemies: [],
  rosters: {},
  bosses: [],
  regionBosses: {},
  commanders: COMMANDERS,
  artIds: ART_IDS,
  artAliases: ART_ALIASES,
  artVariants: ART_VARIANTS,
  events: EVENTS,
};
