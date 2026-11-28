import type { EventDef } from '../../engine/types';

// Section 11: the divine encounters. They are rare (engine/godsRun.ts godsEventAllowed: once per run each, and only
// some event nodes offer one) and appear in the existing campaigns' regions that suit them (the pack has no campaign
// of its own). Accepting a trial makes the army's next battle a divine trial against that deity's manifestation;
// victory recruits the deity. The Golden Realm opens after three divine encounters.

/** Regions for each encounter, across the campaigns. */
const VOLCANO = ['deathMountain', 'eldinProvince', 'eldinVolcano', 'fireSanctuary', 'eldinWild', 'deathMountainLttP', 'isleOfEmber', 'fireRealm', 'mountCrenel', 'caveOfFlames',
  'deathMountainFS', 'deathMountainFSA', 'eldinVolcanoEoW', 'volcanoTF', 'dragonRoost', 'z2DeathMountain', 'goronIsland'];
const WISDOM = ['zorasDomain', 'lanayruProvince', 'lanayruDesert', 'lanayruWild', 'greatBay', 'lakeHyliaMC', 'templeOfDroplets', 'zoraSeas', 'jabulWaters', 'hebraMountain',
  'ancientCistern', 'oceanRealm', 'towerOfTheGods', 'snowpeak'];
const GROVE = ['kokiriForest', 'lostWoods', 'faronWoods', 'faronWoodsSS', 'faronWild', 'greatHyruleForest', 'forestHaven', 'woodfall', 'minishWoods', 'deepwoodShrine',
  'mysteriousForest', 'seaOfTrees', 'suthornForest', 'faronWetlands', 'eternalForest', 'woodlandsTF', 'forestRealm', 'skullWoodsLB'];
const TIME = ['clockTown', 'terminaField', 'ikana', 'moon', 'sealedGrounds', 'sacredGrove', 'lynnaVillage', 'lanayruSandSea', 'ancientHyruleAoI', 'hyruleFieldAoC', 'templeOfSeasons'];
const BARGAIN = ['kakarikoGraveyard', 'kakarikoWild', 'depthsMines', 'gloomsOrigin', 'centralHyrule', 'ikana', 'darkWorld', 'demonsRealm', 'isleOfTheDead', 'thievesTown', 'darkRealm'];
const COLOSSUS = ['gerudoDesert', 'gerudoDesertTP', 'gerudoWild', 'spiritTemple', 'desertPalace', 'desertPalaceLB', 'sandRealm', 'desertOfDoubt', 'gerudoDesertEoW', 'dunesTF'];
const HYLIA = ['skyloft', 'theSky', 'sealedGrounds', 'skyKeep', 'greatSkyIsland', 'hyruleCastle', 'sanctuaryLB', 'cityInTheSky', 'realmOfTheHeavens', 'skyRealmTF'];

const trial = (id: string) => ({ kind: 'gods' as const, op: 'trial', id });
const bless = (id: string) => ({ kind: 'gods' as const, op: 'bless', id });

/** The divine encounters (section 11) and the deity each one recruits. */
export const ENCOUNTERS: Record<string, string> = {
  sacredVolcano: 'goddessDin', sanctuaryOfWisdom: 'goddessNayru', sacredGroveOfCreation: 'goddessFarore', templeBeyondTime: 'goddessOfTime',
  forbiddenBargain: 'hornedDemon', spiritOfTheColossus: 'gerudoGoddess', sanctuaryOfHylia: 'hylia',
};

export const EVENTS: EventDef[] = [
  { id: 'sacredVolcano', title: 'The Sacred Volcano', art: 'goddessDin', regions: VOLCANO, requires: { minAct: 2 },
    text: 'The mountain splits open and a woman of fire and gold steps out of the lava. "Show me your strength," says Din, Goddess of Power. "Then you may have mine."',
    choices: [
      { label: 'Accept the trial (your next battle: Din, on a changing volcanic field)', outcome: { text: 'The ground shifts under your army. She will be waiting.', effects: [trial('goddessDin')] } },
      { label: 'Ask only for her blessing', outcome: { text: 'She laughs, and the mountain laughs with her.', effects: [bless('dinsBlessing')] } },
      { label: 'Kneel, and leave', outcome: { text: 'The fire closes over her. The mountain is warm for days.', effects: [{ kind: 'hp', pct: 0.15 }] } },
    ] },
  { id: 'sanctuaryOfWisdom', title: 'The Sanctuary of Wisdom', art: 'goddessNayru', regions: WISDOM, requires: { minAct: 2 },
    text: 'The water goes still as glass, and the rules of the world go quiet with it. "A battle under my laws," says Nayru, Goddess of Wisdom. "If you understand them, you may keep me."',
    choices: [
      { label: 'Accept the trial (your next battle: Nayru, under unusual magical laws)', outcome: { text: 'The air hums with laws you do not yet know.', effects: [trial('goddessNayru')] } },
      { label: 'Ask only for her blessing', outcome: { text: 'You understand something you did not before.', effects: [bless('nayrusBlessing')] } },
      { label: 'Bow, and leave', outcome: { text: 'Your army walks on, wiser.', effects: [{ kind: 'xp', amount: 30 }] } },
    ] },
  { id: 'sacredGroveOfCreation', title: 'The Sacred Grove of Creation', art: 'goddessFarore', regions: GROVE, requires: { minAct: 2 },
    text: 'The forest here is dying: grey leaves, black roots, frightened creatures. A green goddess kneels among them. "Protect what lives," says Farore, Goddess of Courage, "and help me make it whole."',
    choices: [
      { label: 'Accept the trial (your next battle: Farore, in a corrupted forest)', outcome: { text: 'Somewhere ahead, the grove is waiting to be restored.', effects: [trial('goddessFarore')] } },
      { label: 'Ask only for her blessing', outcome: { text: 'Your feet feel lighter.', effects: [bless('faroresBlessing')] } },
      { label: 'Tend the grove, and leave', outcome: { text: 'The trees are greener when you go.', effects: [{ kind: 'hp', pct: 0.25 }] } },
    ] },
  { id: 'templeBeyondTime', title: 'The Temple Beyond Time', art: 'goddessOfTime', regions: TIME, requires: { minAct: 2 },
    text: 'The same bell rings three times. Then three times again. A masked goddess with a sword and a harp watches you from a doorway that wasn\'t there a moment ago. "You have been here before," she says. "You will be again."',
    choices: [
      { label: 'Accept the trial (your next battle: the Goddess of Time, among temporal rifts)', outcome: { text: 'You remember the battle before it happens. Almost.', effects: [trial('goddessOfTime')] } },
      { label: 'Ask only for her blessing', outcome: { text: 'Time runs a little kinder for you.', effects: [bless('blessingOfTime')] } },
      { label: 'Play the Song of Time, and leave', outcome: { text: 'The bell stops. Your army is rested.', effects: [{ kind: 'supplies', amount: 20 }] } },
    ] },
  { id: 'forbiddenBargain', title: 'The Forbidden Bargain', art: 'hornedDemon', regions: BARGAIN, requires: { minAct: 2 },
    text: 'The horned statue opens its eyes. "Ah, a customer. Everything has a price, you know. Pay mine — or try to take me by force. I enjoy both."',
    choices: [
      { label: 'Pay his price (₹1500): he joins your army', cost: 1500, outcome: { text: '"A pleasure doing business." The statue stands up.', effects: [{ kind: 'gods', op: 'join', id: 'hornedDemon' }] } },
      { label: 'Defeat his manifestation (your next battle: the Horned Demon)', outcome: { text: '"Oh, splendid. I do love a fight."', effects: [trial('hornedDemon')] } },
      { label: 'Trade a little of your strength for his favour', outcome: { text: 'Something leaves you. Something else arrives.', effects: [{ kind: 'hp', pct: -0.15 }, bless('forbiddenBlessing')] } },
      { label: 'Walk away', outcome: { text: '"You\'ll be back," the statue says. "They always come back."', effects: [] } },
    ] },
  { id: 'spiritOfTheColossus', title: 'The Spirit of the Colossus', art: 'gerudoGoddess', regions: COLOSSUS, requires: { minAct: 2 },
    text: 'At the heart of the desert the great statue of the Goddess of the Sand sits coiled with her serpent. Her eyes open. "A series of trials," she says, "of spirit, and of arms."',
    choices: [
      { label: 'Accept the trials (your next battle: the Goddess of the Sand, on Sacred Sand)', outcome: { text: 'The sand begins to sing.', effects: [trial('gerudoGoddess')] } },
      { label: 'Ask only for her blessing', outcome: { text: 'The desert wind is at your back.', effects: [bless('blessingOfTheDesert')] } },
      { label: 'Leave an offering, and go', outcome: { text: 'Your army drinks deep at the oasis.', effects: [{ kind: 'supplies', amount: 15 }, { kind: 'hp', pct: 0.1 }] } },
    ] },
  { id: 'sanctuaryOfHylia', title: 'The Sanctuary of Hylia', art: 'hylia', regions: HYLIA, requires: { minAct: 2 },
    text: 'A goddess statue glows, and the light takes the shape of Hylia. "Protect this sanctuary with me," she says, "and I will walk with you."',
    choices: [
      { label: 'Accept the trial (your next battle: Hylia\'s sacred protection trial)', outcome: { text: 'The statue\'s light follows you.', effects: [trial('hylia')] } },
      { label: 'Ask only for her blessing', outcome: { text: 'Her light settles on your army.', effects: [bless('hyliasBlessing')] } },
    ] },
  { id: 'goldenRealm', title: 'The Golden Realm', art: 'goddessNayru',
    text: 'After so many divine encounters, the sky opens. A golden stair leads up to a realm of light where three goddesses wait together. "Only one of us will walk with you from here," they say. "Choose — and then defeat us all."',
    choices: [
      { label: 'Seek Din, Goddess of Power (your next battle: all three goddesses)', outcome: { text: 'The stair turns red-gold beneath your feet.', effects: [{ kind: 'gods', op: 'golden', id: 'goddessDin' }] } },
      { label: 'Seek Nayru, Goddess of Wisdom (your next battle: all three goddesses)', outcome: { text: 'The stair turns blue-gold beneath your feet.', effects: [{ kind: 'gods', op: 'golden', id: 'goddessNayru' }] } },
      { label: 'Seek Farore, Goddess of Courage (your next battle: all three goddesses)', outcome: { text: 'The stair turns green-gold beneath your feet.', effects: [{ kind: 'gods', op: 'golden', id: 'goddessFarore' }] } },
      { label: 'Not yet', outcome: { text: 'The stair fades. It will not come again in this campaign.', effects: [] } },
    ] },
];
