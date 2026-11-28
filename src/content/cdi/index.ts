import { ART_ALIASES, ART_IDS, ART_VARIANTS } from './art';
import { ABILITIES } from './abilities';
import { CLASSES } from './classes';
import { COMMANDERS } from './commanders';
import { BOSSES, ENEMIES, REGION_BOSSES, ROSTERS } from './enemies';
import { EVENTS } from './events';
import { GEAR } from './gear';
import { ITEMS } from './items';
import { REGIONS } from './regions';
import { SKILLS } from './skills';
import { RACES, TEMPLATES } from './units';
import { WEAPONS } from './weapons';
import type { ContentPack } from '../types';

export { CDI_AIM, CDI_ENEMY_CASTS, CDI_SACRED, CDI_SUMMONS, CDI_SWORD_BEAMS } from './abilities';
export type { CdAim } from './abilities';
export { ESCORTS as CDI_ESCORTS, ROUTE_BOSSES as CDI_ROUTE_BOSSES } from './enemies';
export { QUEST_ITEMS } from './items';
export { CDI_GAME, CDI_ROUTE, TOLEMAC } from './regions';
export { CDI_IDS, FACES_OF_EVIL } from './units';

// The Legend of Zelda CD-i mini pack (docs/cdi-pack.md): Link: The Faces of Evil, Zelda: The Wand of Gamelon and
// Zelda's Adventure. Character kits in engine/cdi.ts; the campaign is a nine-region route with Morshu's Shop as a camp
// facility (engine/cdiRun.ts).
export const CDI: ContentPack = {
  id: 'cdi',
  name: 'The Legend of Zelda CD-i',
  races: RACES,
  classes: CLASSES,
  weapons: WEAPONS,
  gear: GEAR,
  items: ITEMS,
  abilities: ABILITIES,
  factions: [],
  supportPairs: [],
  monsterChance: { koridaiCDI: 85, goronuCDI: 90, glutkoCDI: 85, militronCDI: 90, gamelonCDI: 80, dodomaiCDI: 80, tolemacCDI: 90, shrineOfStrengthCDI: 90, ganonsLairCDI: 90 },
  permanentItems: [],
  skills: SKILLS,
  regions: REGIONS,
  templates: TEMPLATES,
  enemies: ENEMIES,
  rosters: ROSTERS,
  bosses: BOSSES,
  regionBosses: REGION_BOSSES,
  commanders: COMMANDERS,
  artIds: ART_IDS,
  artAliases: ART_ALIASES,
  artVariants: ART_VARIANTS,
  // The size-1 villains' boss forms recruit as their entries.
  bossAsTemplate: { goronuBoss: 'goronu', hectanBoss: 'hectan', onkledBoss: 'dukeOnkled' },
  events: EVENTS,
};
