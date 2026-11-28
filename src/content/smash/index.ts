import { ART_ALIASES, ART_IDS, ART_VARIANTS } from './art';
import { ABILITIES } from './abilities';
import { COMMANDERS } from './commanders';
import { BOSS_AS_TEMPLATE, BOSSES, ENEMIES, FACTIONS, REGION_BOSSES, ROSTERS } from './enemies';
import { EVENTS } from './events';
import { GEAR, ITEMS } from './gear';
import { REGIONS } from './regions';
import { CLASSES, RACES, SKILLS, TEMPLATES } from './units';
import { WEAPONS } from './weapons';
import type { ContentPack } from '../types';

export { BOSS_ULTIMATES, FINAL_SMASHES, MONADO_ARTS, SMASH_AIM, SMASH_TRANSFORMS, say } from './abilities';
export type { SmAim } from './abilities';
export { SMASH_HOME, SMASH_LOCKED } from './commanders';
export { ESCORTS as SMASH_ESCORTS, MASTER_CORE_PHASES, REGION_BOSS as SMASH_REGION_BOSS } from './enemies';
export { CHAIN_NAMES, SMASH_CHAINS, SMASH_REGIONS, SMASH_STAGES } from './regions';
export { FRANCHISE, MASTER_CORE_FORMS, PIKMIN, POKEMON, SMASH_BOSSES, SMASH_FORMS, SMASH_IDS } from './units';

// Super Smash Bros. — The Final Crossover Pack (docs/smash-pack-spec.md): the whole Ultimate roster that isn't already
// a Zelda character (Link, Young Link, Toon Link, Zelda, Sheik and Ganondorf keep their entries), the companions and
// transformations, and the Smash bosses and Master Core's forms: 114 recruitable units. Its stages and three boss
// campaigns are a hidden region set reached only through Wormholes in the existing campaigns (engine/smashRun.ts).
// Kits, the Final Smash gauge and the battlefield spaces are in engine/smash.ts.
export const SMASH: ContentPack = {
  id: 'smash',
  name: 'Super Smash Bros. — The Final Crossover Pack',
  races: RACES,
  classes: CLASSES,
  weapons: WEAPONS,
  gear: GEAR,
  items: ITEMS,
  abilities: ABILITIES,
  factions: FACTIONS,
  supportPairs: [],
  monsterChance: Object.fromEntries(REGIONS.map((r) => [r.id, 35])),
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
  bossAsTemplate: BOSS_AS_TEMPLATE,
  events: EVENTS,
};
