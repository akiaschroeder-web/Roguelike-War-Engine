import type { EventDef } from '../../engine/types';

// The special encounters. They turn up rarely in the existing campaigns (engine/tingleRun.ts tingleEventAllowed: once
// per run each, and only some event nodes offer one); the pack has no campaign and no system of its own.

/** Towns, fields and roads: where Uncle Rupee's Tower, the Balloon Trip and Pinkle turn up. */
const ROADS = ['hyruleField', 'kokiriForest', 'lostWoods', 'kakarikoGraveyard', 'hyruleCastle', 'clockTown', 'terminaField', 'woodfall', 'ordonProvince', 'faronWoods', 'hyruleFieldTP',
  'skyloft', 'faronWoodsSS', 'greatPlateau', 'centralHyrule', 'hateno', 'kakarikoWild', 'necluda', 'faronWild', 'hyruleCastleLttP', 'mabeVillage', 'mysteriousForest', 'animalVillage',
  'horonVillage', 'lynnaCity', 'mercayIsland', 'abodaVillage', 'forestRealm', 'hyruleTownMC', 'minishWoods', 'nearTheFields', 'kakarikoLB', 'suthornForest', 'woodlandsTF', 'riversideTF',
  'valleyOfSeersHW', 'hyruleCoH', 'koridaiCDI', 'z2Towns', 'easternHyrule'];
/** Woods, wilds and ruins to dig in: Barkle's Treasure Hunt. */
const DIGS = ['kokiriForest', 'lostWoods', 'kakarikoGraveyard', 'terminaField', 'woodfall', 'ikana', 'faronWoods', 'lanayruDesert', 'faronWoodsSS', 'hateno', 'faronWild',
  'greatHyruleForest', 'mysteriousForest', 'talTalHeights', 'tarmRuins', 'isleOfRuins', 'forestRealm', 'minishWoods', 'castorWilds', 'seaOfTrees', 'skullWoodsLB', 'eternalForest',
  'ancientRuins', 'ruinsTF', 'dunesTF', 'hyruleFieldAoC', 'koridaiCDI', 'outsetIsland', 'forestHaven'];
/** The Great Sea (and the other ocean campaign's islands): Tingle Island. */
const SEA = ['greatSea', 'outsetIsland', 'dragonRoost', 'forestHaven', 'forsakenFortress', 'windTemple', 'earthTemple', 'mercayIsland', 'molidaIsland', 'cannonIsland', 'isleOfGust',
  'isleOfFrost', 'goronIsland', 'zauzsIsland', 'crescentIsland'];
/** Lakes (Lake Hylia's scarecrows, and Pierre's Termina haunts). */
const LAKES = ['zorasDomain', 'hyruleField', 'lakeHyliaMC', 'lanayruProvince', 'clockTown', 'terminaField', 'greatBay', 'zoraSeas', 'jabulWaters', 'riversideTF'];

const tg = (op: string, id?: string, amount?: number) => ({ kind: 'tingle' as const, op, ...(id ? { id } : {}), ...(amount ? { amount } : {}) });

/** The encounters (event ids) and the units each can bring. */
export const ENCOUNTERS: Record<string, string[]> = {
  uncleRupeesTower: ['uncleRupee'], balloonTripOfLove: ['kakashi', 'buriki', 'lion'], barklesTreasureHunt: ['barkle'], pinklesAssistance: ['pinkle'],
  tingleIsland: ['ankle', 'knuckle', 'davidJr'], lakesideScarecrows: ['pierre', 'bonooru'],
};

export const EVENTS: EventDef[] = [
  { id: 'uncleRupeesTower', title: "Uncle Rupee's Tower", art: 'uncleRupee', regions: ROADS,
    text: 'A tower of gold appears where no tower was. On a cloud at its top sits a glowing old man. "Rupees, rupees! Offer me Rupees, and paradise is yours. The more you give, the more you get. Five thousand, and I\'ll come down and fight you myself."',
    choices: [
      { label: 'Offer ₹250 (random consumables)', cost: 250, outcome: { text: '"A small offering. A small reward." Bottles rain from the cloud.', effects: [tg('donate', undefined, 1)] } },
      { label: 'Offer ₹750 (rare equipment)', cost: 750, outcome: { text: '"Better! Much better!"', effects: [tg('donate', undefined, 2)] } },
      { label: 'Offer ₹1,500 (epic equipment)', cost: 1500, outcome: { text: '"Now you understand Rupeeland!"', effects: [tg('donate', undefined, 3)] } },
      { label: 'Offer ₹3,000 (legendary equipment)', cost: 3000, outcome: { text: '"A true believer!" The tower glows.', effects: [tg('donate', undefined, 4)] } },
      { label: 'Offer ₹5,000 and challenge him (your next battle: Uncle Rupee; win, and he joins you)', cost: 5000, outcome: { text: '"Hoh! Paradise must be earned." He floats down from his cloud.', effects: [tg('boss', 'uncleRupee')] } },
      { label: 'Keep your Rupees', outcome: { text: '"You\'ll be back," says Uncle Rupee. "Everyone comes back to money."', effects: [] } },
    ] },
  { id: 'balloonTripOfLove', title: 'The Balloon Trip of Love', art: 'tingleBalloon', regions: ROADS,
    text: 'A scarecrow, a tin robot and a cowardly lion are lost on the road, chased by monsters and looking for someone called Tingle. "Please," says the scarecrow, "just get us through."',
    choices: [
      { label: 'Protect them (your next battle: keep Kakashi, Buriki and Lion standing; win, and all three join)', outcome: { text: 'The three fall in behind your army, trembling.', effects: [tg('escort')] } },
      { label: 'Point them the right way', outcome: { text: 'They thank you and wander off in the wrong direction.', effects: [{ kind: 'xp', amount: 15 }] } },
    ] },
  { id: 'barklesTreasureHunt', title: "Barkle's Treasure Hunt", art: 'barkle', regions: DIGS,
    text: 'A little dog in a green hood is digging furiously, tail going round and round. Every few seconds he stops, barks at you, and digs again.',
    choices: [
      { label: 'Help him dig', gamble: { chance: 55,
        win: { text: 'Treasure! And the dog decides he likes you: Barkle joins your army.', effects: [tg('treasure'), tg('join', 'barkle')] },
        lose: { text: 'Treasure! The dog runs off with a bone, happy.', effects: [tg('treasure')] } } },
      { label: 'Let Tingle sniff it out with him', requires: { unit: ['tingle'] }, outcome: { text: '"Kooloo-Limpah! Good dog!" Barkle won\'t leave Tingle\'s side now.', effects: [tg('treasure'), tg('join', 'barkle')] } },
      { label: 'Leave him to it', outcome: { text: 'He barks after you for a while.', effects: [] } },
    ] },
  { id: 'pinklesAssistance', title: "Pinkle's Assistance", art: 'pinkle', regions: ROADS,
    text: 'A cheerful girl in pink waves from a little stall. "Hiii! Pinkle\'s Assistance, at your service! Discount potions, helpful tips, all for a few Rupees. Rupees make the world go round!"',
    choices: [
      { label: 'Buy her discount consumables (₹120: three of them)', cost: 120, outcome: { text: '"Thank you, come again!"', effects: [tg('stock')] } },
      { label: 'Pay for a tip about what lies ahead (₹80)', cost: 80, outcome: { text: 'She leans in and whispers. You know where to look now.', effects: [tg('tip')] } },
      { label: 'Ask her to come along', gamble: { chance: 45,
        win: { text: '"An adventure? With Rupees in it? Yes!" Pinkle joins your army.', effects: [tg('join', 'pinkle')] },
        lose: { text: '"Sorry! The stall won\'t run itself." She gives you a tonic for the road.', effects: [{ kind: 'loot', ids: ['rupeeTonic'] }] } } },
      { label: 'Let Tingle ask her', requires: { unit: ['tingle'] }, outcome: { text: '"Mister Tingle! Of course I\'ll come!" Pinkle joins your army.', effects: [tg('join', 'pinkle')] } },
    ] },
  { id: 'tingleIsland', title: 'Tingle Island', art: 'tingleBalloonFight', regions: SEA,
    text: 'A little island with a tall tower, a crank, a lot of pink, and three men in bodysuits. "Welcome to Tingle Island! Charts deciphered, balloons sold, statues bought, ships repaired, tips — all for Rupees, of course."',
    choices: [
      { label: 'Hire one of the workers', gamble: { chance: 50,
        win: { text: 'One of the workers puts down his crank and follows you.', effects: [tg('worker')] },
        lose: { text: '"No time! The tower needs us." They give you a Rupee Tonic instead.', effects: [{ kind: 'loot', ids: ['rupeeTonic'] }] } } },
      { label: 'Bring Tingle home (one of the workers is sure to come)', requires: { unit: ['tingle'] }, outcome: { text: '"Brother! Kooloo-Limpah!" One of the workers comes along.', effects: [tg('worker')] } },
      { label: 'Have a treasure chart deciphered (₹200)', cost: 200, outcome: { text: 'The crank turns. The chart makes sense now.', effects: [tg('chart')] } },
      { label: 'Buy a Love Balloon (₹700)', cost: 700, outcome: { text: 'A big pink balloon, all yours.', effects: [{ kind: 'loot', ids: ['loveBalloon'] }] } },
      { label: 'Buy Twin Balloons (₹400)', cost: 400, outcome: { text: 'Two balloons are better than one.', effects: [{ kind: 'loot', ids: ['twinBalloons'] }] } },
      { label: 'Sell them your Tingle Statues (₹400 each)', outcome: { text: 'The brothers line the statues up on the tower.', effects: [tg('sellStatues')] } },
      { label: 'Have your equipment and ships repaired (₹150)', cost: 150, outcome: { text: 'Ankle\'s hammer rings for an hour.', effects: [tg('repair')] } },
      { label: 'Buy a tip about the next treasure (₹100)', cost: 100, outcome: { text: '"The next chest you open — look under the lid!"', effects: [tg('tip')] } },
    ] },
  { id: 'lakesideScarecrows', title: 'The Lakeside Scarecrows', art: 'pierre', regions: LAKES,
    text: 'Two scarecrows stand by the lake, swaying to a tune nobody is playing. "Music! Do you have music?" says one. "Teach us a song," says the other, "and we\'ll never forget it."',
    choices: [
      { label: 'Perform a song for them (needs someone with an instrument)', outcome: { text: 'The musical scarecrow claps his straw hands.', effects: [tg('perform')] } },
      { label: "Learn the Scarecrow's Song", outcome: { text: 'You teach the wandering scarecrow a song of your own. "I\'ll come whenever you play it!"', effects: [tg('learnSong')] } },
      { label: "Play the Scarecrow's Song for them", requires: { quest: ['scarecrowsSong'] }, outcome: { text: 'Both scarecrows remember it at once, and come along.', effects: [tg('join', 'pierre'), tg('join', 'bonooru')] } },
      { label: 'Walk on', outcome: { text: 'The scarecrows keep swaying.', effects: [] } },
    ] },
];
