import { ART_ALIASES, ART_IDS, ART_VARIANTS } from './art';
import { ABILITIES, SKILLS } from './abilities';
import { COMMANDERS } from './commanders';
import { EVENTS } from './events';
import { BLESSINGS, GEAR } from './gear';
import { CLASSES, RACES, TEMPLATES } from './units';
import { WEAPONS } from './weapons';
import type { ContentPack } from '../types';
import type { UnitTemplate } from '../../engine/types';

export { GODS_AIM, GODS_ENEMY_CASTS, TEMPORAL } from './abilities';
export type { GdAim } from './abilities';
export { ENCOUNTERS } from './events';
export { GODS_IDS, GOLDEN, ORACLE_OF } from './units';

// The Gods and Goddesses micro pack (docs/gods-pack.md): six deities (Din, Nayru, Farore, the Goddess of Time, the
// Horned Demon and the Goddess of the Sand), their divine equipment and Blessings, the divine encounters and the
// Golden Realm. No campaign of its own: the encounters turn up in the existing campaigns (engine/godsRun.ts). Kits in
// engine/gods.ts; the divine unit rules (shared with Hylia and later packs) in engine/divine.ts. No monsters or bosses
// of their own: the deities fight as their recruitable entries in their trials.
export const GODS: ContentPack = {
  id: 'gods',
  name: 'The Legend of Zelda: Gods and Goddesses',
  races: RACES,
  classes: CLASSES,
  weapons: WEAPONS,
  gear: GEAR,
  items: [],
  abilities: ABILITIES,
  factions: [],
  supportPairs: [],
  monsterChance: {},
  permanentItems: BLESSINGS,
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

/** Hylia keeps her Skyward Sword entry; the divine unit rules apply to her too. */
export function applyGodsReuse(templates: Record<string, UnitTemplate>) {
  if (templates.hylia) templates.hylia.deity = true;
}
