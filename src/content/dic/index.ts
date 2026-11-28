import { ART_ALIASES, ART_IDS, ART_VARIANTS } from './art';
import { ABILITIES, SKILLS } from './abilities';
import { COMMANDERS } from './commanders';
import { BOSSES, ENEMIES } from './enemies';
import { EVENTS } from './events';
import { GEAR } from './gear';
import { CLASSES, RACES, TEMPLATES } from './units';
import { WEAPONS } from './weapons';
import type { ContentPack } from '../types';

export { DIC_AIM, DIC_ENEMY_CASTS, DIC_FAIRY, DIC_MUSIC, DIC_SUMMONS, DIC_SWORD_BEAMS } from './abilities';
export { DIC_IDS, LINKS } from './units';

// The Legend of Zelda DiC animated series micro pack (docs/dic-pack.md). No campaign of its own: its units, the DiC Ganon
// boss and its events live in the CD-i campaign's regions; King Harkinian is the CD-i entry with an animated alt look.
// Character kits in engine/cdi.ts.
export const DIC: ContentPack = {
  id: 'dic',
  name: 'The Legend of Zelda (DiC animated series)',
  races: RACES,
  classes: CLASSES,
  weapons: WEAPONS,
  gear: GEAR,
  items: [],
  abilities: ABILITIES,
  factions: [],
  supportPairs: [],
  monsterChance: {},
  permanentItems: [],
  skills: SKILLS,
  regions: [],
  templates: TEMPLATES,
  enemies: ENEMIES,
  rosters: {},
  bosses: BOSSES,
  regionBosses: {},
  commanders: COMMANDERS,
  artIds: ART_IDS,
  artAliases: ART_ALIASES,
  artVariants: ART_VARIANTS,
  events: EVENTS,
};
