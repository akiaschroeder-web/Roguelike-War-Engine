import { it } from 'vitest';
import { TEMPLATE_LIST, BOSSES, ENEMIES, WEAPONS, GEAR, BOSS_AS_TEMPLATE, ART_VARIANTS } from '../src/data/registry';
it('ids', () => {
  const pats = /x/;
  for (const t of TEMPLATE_LIST) if (pats.test(t.id)) console.log('T', t.id, '|', t.name, '|', t.title, '|', t.home, t.generic ? 'gen' : '', t.formOf ?? '');
  for (const b of Object.values(BOSSES)) if (pats.test(b.id)) console.log('B', b.id, '|', b.name, '|', b.home, BOSS_AS_TEMPLATE[b.id] ?? '');
  console.log(JSON.stringify(ART_VARIANTS));
});
import { RACES, ITEMS as IT, WORLDS as WO } from '../src/data/registry';
it('races', () => { console.log('RACES', Object.keys(RACES).join(' ')); console.log('WORLDS', Object.keys(WO).join(' ')); console.log('FRUIT', Object.values(IT).filter(i=>/fruit|apple|melon|berr|nut/i.test(i.id)).map(i=>i.id+':'+i.kind).join(' ')); });
import { ROSTERS as RO, REGION_BOSSES as RB } from '../src/data/registry';
it('rosters', () => { for (const r of ['hyruleField','centralHyrule','hyruleCastleWild','greatSkyIsland','spiritTemple','deathMountain','ganonsTowerLttP','hyruleCastleLttP','lostWoods','akkala']) console.log('RO', r, RO[r]?.join(','), '| B', RB[r]?.join(',')); });
it('race2', () => { for (const r of ['hylian','demon','guardian','maliceEntity','korok','zonaiConstruct','rito','goron','zora','gerudo','deku','undead','fireDragon','construct']) console.log('RA', r, JSON.stringify(RACES[r])); });
