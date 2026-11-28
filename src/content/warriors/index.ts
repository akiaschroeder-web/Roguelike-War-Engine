import { ART_ALIASES, ART_IDS, ART_VARIANTS } from './art';
import { ABILITIES } from './abilities';
import { CLASSES } from './classes';
import { COMMANDERS } from './commanders';
import { BOSSES, ENEMIES, REGION_BOSSES, ROSTERS } from './enemies';
import { EVENTS } from './events';
import { GEAR } from './gear';
import { REGIONS } from './regions';
import { SKILLS } from './skills';
import { RACES, TEMPLATES } from './units';
import { WEAPONS } from './weapons';
import type { ContentPack } from '../types';
import type { BossDef, UnitTemplate } from '../../engine/types';

export { HW_AIM, HW_ENEMY_CASTS, HW_FRUIT, HW_MUSIC, HW_SPECIAL, HW_TEMPORAL, HW_ZONAI } from './abilities';
export { ESCORTS as HW_ESCORTS, ROUTE_BOSSES as HW_ROUTE_BOSSES, SUMMONS as HW_SUMMONS } from './enemies';
export { HW_GAME, HW_ROUTE } from './regions';
export { ANCIENT_SAGES, WARRIORS_IDS } from './units';

/** Quest items: none (the doc adds no campaign-wide systems). */
export const QUEST_ITEMS: { id: string; name: string; desc: string }[] = [];

// Hyrule Warriors: Definitive Edition, Age of Calamity, Age of Imprisonment and Cadence of Hyrule (docs/warriors-cadence-pack.md).
// Character kits only (engine/warriors.ts); the campaign is a short route through one region of each game and the
// finale (engine/warriorsRun.ts).
export const HYRULE_WARRIORS: ContentPack = {
  id: 'warriors',
  name: 'Hyrule Warriors & Cadence of Hyrule',
  races: RACES,
  classes: CLASSES,
  weapons: WEAPONS,
  gear: GEAR,
  items: [],
  abilities: ABILITIES,
  factions: [],
  supportPairs: [],
  monsterChance: { valleyOfSeersHW: 85, hyruleFieldAoC: 85, ancientHyruleAoI: 90, hyruleCoH: 95, ganonsCastleHW: 90 },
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
  bossAsTemplate: { ciaBoss: 'cia', volgaBoss: 'volga', wizzroBoss: 'wizzro', astorBoss: 'astor', harbingerGanonBoss: 'harbingerGanon', octavoBoss: 'octavo' },
  // Dragon Volga is Volga's other shape: one of the two per army.
  exclusivePairs: [['volga', 'dragonVolga']],
  events: EVENTS,
};

/** Sooga keeps his Era of the Wild entry (stats and role): this doc's kit is added as extras. */
export function applyWarriorsReuse(templates: Record<string, UnitTemplate>, bosses: Record<string, BossDef>) {
  const kit = ['twinBladeAssault', 'unseeingCounter', 'yigaTeleport', 'crossSlash', 'swordsOfValianceTech'];
  const t = templates.sooga;
  if (t) {
    if (!t.extraSkills?.includes('unseeingEye')) t.extraSkills = [...(t.extraSkills ?? []), 'unseeingEye'];
    t.abilities = [...new Set([...(t.abilities ?? []), ...kit])];
  }
  const sb = bosses.soogaBoss;
  if (sb) sb.abilities = [...new Set([...(sb.abilities ?? []), ...kit.slice(0, 4)])];
}
