import type { EventDef } from '../../engine/types';
import { CDI_ROUTE } from '../cdi/regions';

// The DiC series' encounters, placed in the CD-i campaign's regions (the doc: no campaign of its own).
export const EVENTS: EventDef[] = [
  { id: 'excuseMePrincess', title: '"Excuse Me, Princess!"', art: 'linkDiC', regions: ['gamelonCDI', 'dodomaiCDI', 'tolemacCDI'],
    text: 'A young swordsman and a red-haired archer are arguing in the middle of the road about which of them saved whom. "Well, excuuuse me, princess!"',
    choices: [
      { label: 'Settle it: take them both along', outcome: { text: 'They keep arguing. They also keep winning.', effects: [{ kind: 'recruit', pool: ['linkDiC', 'zeldaDiC'] }] } },
      { label: 'Leave them to it', outcome: { text: 'Your soldiers found it very entertaining.', effects: [{ kind: 'support', amount: 2 }] } },
    ] },
  { id: 'sprytesHeart', title: 'A Fairy in Love', art: 'spryte', regions: ['koridaiCDI', 'tolemacCDI', 'shrineOfStrengthCDI'],
    text: 'A tiny fairy with a wand flits around your army looking for "him". She seems to mean any of your swordsmen in green.',
    choices: [
      { label: 'Let her ride along', outcome: { text: 'She picks a shoulder and settles in.', effects: [{ kind: 'recruit', pool: ['spryte'] }] } },
      { label: 'Ask her to heal the wounded', outcome: { text: 'Fairy dust everywhere.', effects: [{ kind: 'hp', pct: 0.2 }] } },
    ] },
  { id: 'singsSong', title: "A Princess's Song", art: 'sing', regions: ['gamelonCDI', 'dodomaiCDI', 'tolemacCDI'],
    text: 'At a crossroads, a black-haired princess with a lute is playing for a crowd of very nervous Moblins. They are, somehow, dancing.',
    choices: [
      { label: 'Ask her to play for your army', outcome: { text: 'She shrugs, and joins the march.', effects: [{ kind: 'recruit', pool: ['sing'] }] } },
      { label: 'Listen', outcome: { text: 'Your soldiers march lighter afterwards.', effects: [{ kind: 'xp', amount: 20 }, { kind: 'support', amount: 1 }] } },
    ] },
  { id: 'evilJarCellar', title: 'The Evil Jar', art: 'ganonDiC', regions: [...CDI_ROUTE],
    text: 'In a cellar sits a great jar, sealed with wax and humming. Something inside is knocking. Many somethings.',
    choices: [
      { label: 'Smash it', outcome: { text: 'Monsters pour out and scatter — and one of them stays to fight for you.', effects: [{ kind: 'recruit', pool: ['moblin', 'goriya', 'stalfos', 'octorok'] }, { kind: 'hp', pct: -0.06 }] } },
      { label: 'Take the jar', outcome: { text: 'It is heavy, and it hums. It might be useful.', effects: [{ kind: 'loot', ids: ['evilJar'] }, { kind: 'hp', pct: -0.1 }] } },
    ] },
];
