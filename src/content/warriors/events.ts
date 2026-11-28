import type { EventDef } from '../../engine/types';
import { HW_ROUTE } from './regions';

const ALL = HW_ROUTE;

// Encounters on the march, one or two from each game (ordinary event effects: no new campaign systems).
export const EVENTS: EventDef[] = [
  { id: 'gateOfSoulsHW', title: 'A Gate of Souls', art: 'cia', regions: ['valleyOfSeersHW', 'ganonsCastleHW'],
    text: 'A rift hangs in the air above the road, ringed in violet runes. Through it you can hear another age\'s battle.',
    choices: [
      { label: 'Step through and fight', outcome: { text: 'You come back bruised, with a souvenir from another era.', effects: [{ kind: 'xp', amount: 30 }, { kind: 'hp', pct: -0.1 }, { kind: 'loot', ids: ['redPotion', 'bluePotion'] }] } },
      { label: 'Seal it', outcome: { text: 'The runes fade. Somewhere, a sorceress frowns.', effects: [{ kind: 'support', amount: 2 }] } },
    ] },
  { id: 'linklesDetour', title: "Linkle's Detour", art: 'linkle', regions: ALL,
    text: 'A girl with two crossbows and a compass marches past in exactly the wrong direction. "Hyrule Castle is THIS way!" It isn\'t.',
    choices: [
      { label: 'Follow her anyway', outcome: { text: 'You end up somewhere you never meant to go — with a chest in it.', effects: [{ kind: 'rupees', amount: 120 }, { kind: 'xp', amount: 10 }] } },
      { label: 'Ask her to join', outcome: { text: '"A real army? Of course I\'m in!"', effects: [{ kind: 'recruit', pool: ['linkle'] }] } },
    ] },
  { id: 'futureGuardian', title: 'A Little Guardian', art: 'terrako', regions: ['hyruleFieldAoC', 'ancientHyruleAoI'],
    text: 'A tiny white Guardian is beeping urgently at a crack in the ground. It keeps pointing at you, then at the sky.',
    choices: [
      { label: 'Listen to it', outcome: { text: 'It shows you what is coming. You prepare.', effects: [{ kind: 'xp', amount: 20 }, { kind: 'support', amount: 1 }] } },
      { label: 'Take it with you', outcome: { text: 'It hops into line behind your commander.', effects: [{ kind: 'recruit', pool: ['terrako'] }] } },
    ] },
  { id: 'yigaAmbushHW', title: 'Red Masks in the Grass', art: 'sooga', regions: ['hyruleFieldAoC'],
    text: 'Too many travellers on this road are carrying bananas. A Yiga ambush is waiting to be sprung.',
    choices: [
      { label: 'Spring it on them first', outcome: { text: 'They scatter, leaving their pay behind.', effects: [{ kind: 'rupees', amount: 150 }, { kind: 'hp', pct: -0.08 }] } },
      { label: 'Go around', outcome: { text: 'A long walk, but no blades in the back.', effects: [{ kind: 'xp', amount: 10 }] } },
    ] },
  { id: 'zonaiRuinsHW', title: 'Zonai Ruins', art: 'knightConstruct', regions: ['ancientHyruleAoI'],
    text: 'Among floating stones a dormant construct kneels, its sword planted. A panel on its chest glows faintly.',
    choices: [
      { label: 'Wake it', outcome: { text: 'It stands, salutes, and falls in beside you.', effects: [{ kind: 'recruit', pool: ['soldierConstruct1', 'soldierConstruct2', 'knightConstruct'] }] } },
      { label: 'Search the ruins', outcome: { text: 'Zonai charge and old weapons.', effects: [{ kind: 'loot', ids: ['travelersSword', 'fireFruit', 'iceFruit', 'shockFruit'] }, { kind: 'xp', amount: 10 }] } },
    ] },
  { id: 'koroksFruit', title: "A Korok's Satchel", art: 'calamo', regions: ['ancientHyruleAoI', 'hyruleCoH'],
    text: 'A Korok in a leaf hat has spilled a satchel of fruit across the path. "Yahaha! Help me pick them up?"',
    choices: [
      { label: 'Help him', outcome: { text: 'He shares the best of them.', effects: [{ kind: 'loot', ids: ['fireFruit', 'iceFruit', 'shockFruit', 'dazzlefruit'] }, { kind: 'support', amount: 1 }] } },
      { label: 'Keep walking', outcome: { text: '"…Yahaha." It sounds hurt.', effects: [] } },
    ] },
  { id: 'fredericksShop', title: "Frederick's Shop", art: 'frederick', regions: ['hyruleCoH', 'ganonsCastleHW'],
    text: 'A big man in purple stands behind a counter in the middle of nowhere, singing a deep, wordless song about his prices.',
    choices: [
      { label: 'Buy a potion bundle (₹150)', cost: 150, outcome: { text: '"Thank you for your patronage~"', effects: [{ kind: 'loot', ids: ['redPotion'] }, { kind: 'loot', ids: ['bluePotion'] }] } },
      { label: 'Sing along', outcome: { text: 'He is delighted. Everyone else is moved.', effects: [{ kind: 'support', amount: 2 }, { kind: 'xp', amount: 10 }] } },
    ] },
  { id: 'onTheBeat', title: 'On the Beat', art: 'cadence', regions: ['hyruleCoH'],
    text: 'The monsters on the next hill move in time — step, step, strike — to music only they can hear.',
    choices: [
      { label: 'Learn the rhythm', outcome: { text: 'Your soldiers start tapping their feet. It helps.', effects: [{ kind: 'xp', amount: 25 }] } },
      { label: 'Charge off the beat', outcome: { text: 'Chaos, but it works.', effects: [{ kind: 'rupees', amount: 80 }, { kind: 'hp', pct: -0.06 }] } },
    ] },
];
