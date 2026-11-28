import { it } from 'vitest';
import * as R from '../src/data/registry';
import { HYRULE_WARRIORS as P } from '../src/content/warriors';
it('collide', () => {
  const chk = (name: string, list: { id: string }[], reg: Record<string, unknown>) => { for (const x of list) if (reg[x.id]) console.log('COLLIDE', name, x.id); };
  chk('class', P.classes, R.CLASSES); chk('weapon', P.weapons, R.WEAPONS); chk('gear', P.gear, R.GEAR); chk('ability', P.abilities, R.ABILITIES);
  chk('skill', P.skills, R.SKILLS); chk('region', P.regions, R.WORLDS); chk('tmpl', P.templates, R.TEMPLATES); chk('boss', P.bosses, R.BOSSES);
  for (const x of P.templates) { if (R.ITEMS[x.id] || R.WEAPONS[x.id] || R.GEAR[x.id]) console.log('XCOLLIDE', x.id); }
  for (const x of P.weapons) if (R.GEAR[x.id] || R.ITEMS[x.id]) console.log('WG', x.id);
  for (const x of P.gear) if (R.WEAPONS[x.id] || R.ITEMS[x.id]) console.log('GW', x.id);
  for (const [r, ids] of Object.entries(P.rosters)) for (const id of ids) if (!R.ENEMIES[id]) console.log('MISSING ENEMY', r, id);
  for (const [r, ids] of Object.entries(P.regionBosses)) for (const id of ids) if (!R.BOSSES[id] && !P.bosses.some((b) => b.id === id)) console.log('MISSING BOSS', r, id);
  for (const t of [...P.templates, ...P.bosses]) for (const w of t.weapons) if (!R.WEAPONS[w] && !P.weapons.some((x) => x.id === w)) console.log('MISSING W', t.id, w);
  for (const t of [...P.templates, ...P.bosses]) for (const a of t.abilities ?? []) if (!R.ABILITIES[a] && !P.abilities.some((x) => x.id === a)) console.log('MISSING A', t.id, a);
  for (const c of P.commanders) { for (const u of c.units) if (!R.TEMPLATES[u] && !P.templates.some((t) => t.id === u)) console.log('MISSING CU', u); for (const i of c.startingItems ?? []) if (!R.ITEMS[i] && !R.WEAPONS[i] && !R.GEAR[i] && !P.gear.some((g) => g.id === i)) console.log('MISSING SI', i); }
  for (const e of P.events ?? []) for (const ch of e.choices) for (const ef of [...(ch.outcome?.effects ?? [])]) if (ef.kind === 'loot') for (const i of ef.ids) if (!R.ITEMS[i] && !R.WEAPONS[i] && !R.GEAR[i]) console.log('MISSING LOOT', i);
  console.log('DONE');
});
