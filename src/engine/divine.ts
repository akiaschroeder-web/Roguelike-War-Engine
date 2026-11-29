// Divine unit rules (docs/gods-pack.md section 15), shared by every pack with deities: the Gods and Goddesses pack's
// six, the existing Hylia, and later the Smash pack's Palutena, Galeem and Dharkon. A deity is a template with
// `deity: true`.
//   · Deployment: a deity takes one slot like anyone else (deployment costs were removed).
//   · Presence: immune to ordinary instant death (the Pit, being swallowed), possession and forced transformation.
//   · Manifestation: deities can still be defeated in normal combat; normal permadeath applies.
//   · Resistance: harmful statuses last half as long (rounded up).
//   · No copying: Echoes, ordinary summoning and cloning never produce a deity.
//   · Ultimates (`ultimate: true` abilities): once per battle, and nothing refreshes them — cooldown resets, time
//     manipulation and extra actions leave a used ultimate used. An ultimate may also cost stamina (`extraSta`).
//   · Progression: normal levelling (the deities' own growth rates are low).

import { TEMPLATES } from '../data/registry';
import type { AbilityDef, StatusKind, Unit } from './types';

const tidOf = (u: { templateId?: string; bossId?: string; artId?: string }) => u.templateId ?? u.bossId ?? u.artId ?? '';

/** Is this unit (or template id) a deity? */
export function isDeity(u: { templateId?: string; bossId?: string; artId?: string; originalForm?: unknown } | string | undefined): boolean {
  if (!u) return false;
  if (typeof u === 'string') return !!TEMPLATES[u]?.deity;
  return !!TEMPLATES[tidOf(u)]?.deity || !!(u.bossId && TEMPLATES[u.bossId]?.deity);
}

/** Deities used to take 3 deployment slots; the user removed deployment costs, so every unit takes 1. */
export const DEITY_DEPLOY_SLOTS = 1;
/** Deployment slots a unit takes. */
export const deploySlots = (u: Unit): number => (isDeity(u) ? DEITY_DEPLOY_SLOTS : 1);
/** Deployment slots a group of units takes. */
export const slotsOf = (units: Unit[]): number => units.reduce((n, u) => n + deploySlots(u), 0);
/** The longest prefix of `units` that fits in `cap` deployment slots (a unit that doesn't fit is skipped, later ones may still fit). */
export function fitSlots<T extends Unit>(units: T[], cap: number): T[] {
  const out: T[] = [];
  let used = 0;
  for (const u of units) {
    const s = deploySlots(u);
    if (used + s > cap && !u.isCommander) continue;
    used += s;
    out.push(u);
  }
  return out;
}

/** Harmful statuses last half as long on a deity. */
export function divineStatusTurns(u: Unit, kind: StatusKind, turns: number, good: boolean): number {
  if (good || !isDeity(u) || turns <= 1) return turns;
  void kind;
  return Math.ceil(turns / 2);
}

/** Presence: ordinary instant death, possession and forced transformation don't work on deities. */
export const divinePresence = (u: Unit | undefined): boolean => !!u && isDeity(u);

/** No copying: Echoes, ordinary summons and clones of this template id are refused. */
export const uncopyable = (id: string): boolean => isDeity(id);

/** Why an ultimate can't be used (null: it can). */
export function ultimateUnusable(u: Unit, def: AbilityDef): string | null {
  if (!def.ultimate) return null;
  if (u.usedAbilities?.includes(def.id)) return 'Ultimate already used this battle';
  if (def.extraSta && (u.sta ?? 0) < def.extraSta) return `Needs ${def.extraSta} STA as well`;
  return null;
}

/** Pay an ultimate's extra stamina and mark it used (castAbility marks once-per-battle abilities too). */
export function payUltimate(u: Unit, def: AbilityDef): void {
  if (!def.ultimate) return;
  if (def.extraSta) u.sta = Math.max(0, (u.sta ?? 0) - def.extraSta);
  if (!u.usedAbilities?.includes(def.id)) (u.usedAbilities ??= []).push(def.id);
}

