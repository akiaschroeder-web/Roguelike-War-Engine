import { it } from 'vitest';
import { TEMPLATE_LIST, BOSSES, ENEMIES, WEAPONS, GEAR, BOSS_AS_TEMPLATE, ART_VARIANTS } from '../src/data/registry';
it('ids', () => {
  const pats = /hero|wild|legend|spirit|twilight|ganonLegend/i;
  for (const t of TEMPLATE_LIST) if (pats.test(t.id)) console.log('T', t.id, '|', t.name, '|', t.title, '|', t.home, t.generic ? 'gen' : '', t.formOf ?? '');
  for (const b of Object.values(BOSSES)) if (pats.test(b.id)) console.log('B', b.id, '|', b.name, '|', b.home, BOSS_AS_TEMPLATE[b.id] ?? '');
  console.log(JSON.stringify(ART_VARIANTS));
});
