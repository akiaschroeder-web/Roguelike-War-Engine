import type { EventDef } from '../../engine/types';
import { CDI_ROUTE } from './regions';

const ALL = CDI_ROUTE;
const KORIDAI = ['koridaiCDI', 'goronuCDI', 'glutkoCDI', 'militronCDI'];
const GAMELON = ['gamelonCDI', 'dodomaiCDI'];
const TOLEMAC = ['tolemacCDI', 'shrineOfStrengthCDI'];

// Encounters on the march, a few from each game (ordinary event effects: no new campaign systems). The DiC pack adds
// its own to these regions (content/dic/events.ts).
export const EVENTS: EventDef[] = [
  { id: 'boredAtTheCastle', title: 'Boring Around Here', art: 'linkCDI', regions: KORIDAI,
    text: 'A young swordsman is sitting on a rock, sighing. "Gee, it sure is boring around here." Then he sees your army, and brightens.',
    choices: [
      { label: 'Give him something to do', outcome: { text: '"Great! Adventure!" He falls in at once.', effects: [{ kind: 'recruit', pool: ['linkCDI'] }] } },
      { label: 'Share your dinner', outcome: { text: 'He eats an astonishing amount, then gives you a map of a treasure he found.', effects: [{ kind: 'rupees', amount: 100 }, { kind: 'xp', amount: 10 }] } },
    ] },
  { id: 'gwonamsCarpet', title: 'A Carpet in the Sky', art: 'gwonam', regions: KORIDAI,
    text: 'A purple-robed sorcerer swoops down on a magic carpet, rhyming furiously. "Jump on my magic carpet, the hero we need — fly to Koridai, with all due speed!"',
    choices: [
      { label: 'Climb aboard', outcome: { text: 'He laughs and keeps on rhyming. He will be coming along.', effects: [{ kind: 'recruit', pool: ['gwonam'] }] } },
      { label: 'Ask for a vision', outcome: { text: 'He shows you the land ahead. Your scouts know the way now.', effects: [{ kind: 'xp', amount: 20 }, { kind: 'support', amount: 1 }] } },
    ] },
  { id: 'lampOilRopeBombs', title: 'Lamp Oil, Rope, Bombs', art: 'morshu', regions: ALL,
    text: 'A round man in a green hat stands behind a stall at the side of the road. "Lamp oil? Rope? Bombs? You want it? It\'s yours, my friend — as long as you have enough Rupees."',
    choices: [
      { label: 'Buy the lot (₹120)', cost: 120, outcome: { text: '"Mmmmm… thank you."', effects: [{ kind: 'loot', ids: ['lanternOil'] }, { kind: 'loot', ids: ['climbingRope'] }, { kind: 'loot', ids: ['bomb'] }] } },
      { label: 'Hire him (₹250)', cost: 250, outcome: { text: 'He packs up the stall. "Sorry, Link. I can\'t give credit. Come back when you\'re a little — mmmmm — richer." You were. He comes.',
        effects: [{ kind: 'recruit', pool: ['morshu'] }] } },
      { label: 'Ask for credit', outcome: { text: '"Sorry. I can\'t give credit." He doesn\'t move.', effects: [] } },
    ] },
  { id: 'dinnerWithTheKing', title: 'Dinner!', art: 'kingHarkinian', regions: [...GAMELON, 'ganonsLairCDI'],
    text: 'A bearded man in a crown and a great many rings is laying out a feast on a cloth in the grass. "Hah! Just in time. Dinner!"',
    choices: [
      { label: 'Eat with the King', outcome: { text: 'Everybody eats far too much. Nobody minds.', effects: [{ kind: 'hp', pct: 0.2 }, { kind: 'loot', ids: ['royalDinner'] }] } },
      { label: '"Your Majesty, come with us"', outcome: { text: '"Squadala! We\'re off!"', effects: [{ kind: 'recruit', pool: ['kingHarkinian'] }] } },
    ] },
  { id: 'impasProphecy', title: 'The Pyramid Speaks', art: 'impaCDI', regions: [...GAMELON, ...TOLEMAC],
    text: 'An old woman holding a glowing pyramid is waiting in the road as if she knew you would come this way. She did.',
    choices: [
      { label: 'Listen to the prophecy', outcome: { text: 'Everyone learns something they will need.', effects: [{ kind: 'xp', amount: 25 }] } },
      { label: 'Ask her to advise you', outcome: { text: 'She tucks the pyramid under one arm and walks beside your commander.', effects: [{ kind: 'recruit', pool: ['impaCDI'] }] } },
    ] },
  { id: 'onkledsApology', title: 'A Grovelling Duke', art: 'dukeOnkled', regions: GAMELON,
    text: 'A duke in orange robes throws himself at your feet. "Mercy! I\'m sorry I failed you, my lord! I was — forced! It was Ganon! Please!"',
    choices: [
      { label: 'Take him along, closely watched', outcome: { text: 'He swears undying loyalty. Again.', effects: [{ kind: 'recruit', pool: ['dukeOnkled'] }] } },
      { label: 'Make him pay for his crimes', outcome: { text: 'He pays. Handsomely, and in tears.', effects: [{ kind: 'rupees', amount: 180 }] } },
    ] },
  { id: 'tolemacShrine', title: 'A Shrine of Tolemac', art: 'zeldaCDI', regions: TOLEMAC,
    text: 'A sealed shrine door, carved with the stars. A princess with a wand is studying it. "One of the Celestial Signs is in here. Help me?"',
    choices: [
      { label: 'Open the shrine with her', outcome: { text: 'Inside, a holy sign and a princess who has decided to stay.', effects: [{ kind: 'loot', ids: ['sacredSignOfKoridai'] }, { kind: 'recruit', pool: ['zeldaCDI'] }] } },
      { label: 'Search the antechamber', outcome: { text: 'Old offerings, still good.', effects: [{ kind: 'loot', ids: ['magicLantern', 'bellCDI', 'magicCloak', 'waterOfLife'] }, { kind: 'xp', amount: 10 }] } },
    ] },
  { id: 'facesInTheDark', title: 'Faces in the Dark', art: 'ganonCDI', regions: [...KORIDAI, 'ganonsLairCDI'],
    text: 'In the cave wall, faces: a crowned skull, a gaping mouth, a horned helm. They are watching you. One of them laughs.',
    choices: [
      { label: 'Strike the faces', outcome: { text: 'Stone cracks, something screams, and treasure spills out.', effects: [{ kind: 'loot', ids: ['magicLantern', 'bomb', 'climbingRope'] }, { kind: 'hp', pct: -0.08 }] } },
      { label: 'Walk on', outcome: { text: 'The laughter follows you a long way.', effects: [{ kind: 'xp', amount: 10 }] } },
    ] },
];
