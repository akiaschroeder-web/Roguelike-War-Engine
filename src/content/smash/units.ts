import type { ClassDef, Growths, MoveType, RaceDef, SkillDef, Stats, UnitTemplate, WeaponType } from '../../engine/types';
import { st } from '../cdi/units';

// The Super Smash Bros. pack's roster (docs/smash-pack-spec.md sections 1-16): 114 recruitable units. Stats are the
// spec's sheet (HP STR MAG SKL SPD DEF RES LCK CON MOV STA MP); classes are one per spec class name (shared where the
// spec shares one), with growth presets by role (my proposal). Signature abilities, Final Smashes and personal skills
// live in abilities.ts; their effects in engine/smash.ts.

/** Races: who counts as what for effectiveness and the kits. */
export const RACES: RaceDef[] = [
  { id: 'smashHuman', name: 'Smash Fighter', desc: 'A fighter from another world, pulled into this one through a Wormhole.', tags: ['smash'] },
  { id: 'smashKoopa', name: 'Koopa', desc: 'A horned, shelled reptile of the Mushroom Kingdom: tough, fiery and proud.', tags: ['smash', 'beast', 'reptile'] },
  { id: 'smashBeast', name: 'Smash Beast', desc: 'An animal fighter: an ape, a fox, a bear, a hedgehog, a dinosaur.', tags: ['smash', 'beast'] },
  { id: 'pokemon', name: 'Pokémon', desc: 'A pocket monster with an elemental type and a trainer\'s bond.', tags: ['smash', 'pokemon', 'beast'] },
  { id: 'dreamLander', name: 'Dream Lander', desc: 'A round, resilient inhabitant of Dream Land and Pop Star.', tags: ['smash', 'beast'] },
  { id: 'smashRobot', name: 'Robot', desc: 'A machine fighter that runs on energy.', tags: ['smash', 'mechanical', 'robot'] },
  { id: 'smashAngel', name: 'Angel', desc: 'An angel of Skyworld, servant of a goddess of light.', tags: ['smash', 'divine'] },
  { id: 'smashGoddess', name: 'Goddess of Light', desc: 'A goddess in a physical manifestation (the divine unit rules apply).', tags: ['smash', 'divine', 'deity', 'light'], flies: true },
  { id: 'smashDemon', name: 'Smash Demon', desc: 'A creature of darkness, Phazon or a pact with hell.', tags: ['smash', 'demon'] },
  { id: 'smashDragon', name: 'Smash Dragon', desc: 'A dragon, a dragon-blooded noble or a space-pirate wyvern.', tags: ['smash', 'dragon', 'beast'] },
  { id: 'smashPlant', name: 'Smash Plant', desc: 'A plant creature: a carnivorous Piranha Plant, a Pikmin.', tags: ['smash', 'plant'] },
  { id: 'smashStar', name: 'Star Child', desc: 'A Luma: a living star, bound to its mother.', tags: ['smash', 'star', 'light'] },
  { id: 'smashFlat', name: 'Flatlander', desc: 'A two-dimensional being from the Superflat World.', tags: ['smash'] },
  { id: 'smashAvian', name: 'Smash Bird', desc: 'A bird fighter: a breegull, a hunting duck, a falcon.', tags: ['smash', 'bird', 'beast'] },
  { id: 'smashCanine', name: 'Smash Canine', desc: 'A dog fighter: loyal, quick and good at finding things.', tags: ['smash', 'canine', 'beast'] },
  { id: 'smashInkling', name: 'Inkling', desc: 'A squid that can take human form, armed with ink.', tags: ['smash', 'aquatic'] },
  { id: 'smashMaster', name: 'Master of Smash', desc: 'A hand of creation or destruction, or the Subspace lord: the powers behind the battlefield.', tags: ['smash', 'divine', 'master'], flies: true },
  { id: 'smashSwarm', name: 'Swarm', desc: 'Master Core\'s living swarm: it takes whatever shape it needs.', tags: ['smash', 'swarm', 'master'] },
  { id: 'smashLight', name: 'Lord of Light', desc: 'Galeem, the embodiment of light (the divine unit rules apply).', tags: ['smash', 'divine', 'deity', 'light'], flies: true },
  { id: 'smashDarkness', name: 'Embodiment of Darkness', desc: 'Dharkon, the embodiment of darkness (the divine unit rules apply).', tags: ['smash', 'divine', 'deity', 'demon', 'dark'], flies: true },
];

const g = (hp: number, str: number, mag: number, skl: number, spd: number, def: number, res: number, lck: number): Growths => ({ hp, str, mag, skl, spd, def, res, lck });
/** Growth presets by role. Smash fighters start far above the old packs' units, so their growths are modest. */
const GROW: Record<string, Growths> = {
  B: g(50, 40, 10, 35, 35, 25, 15, 30), // brawler
  S: g(45, 40, 10, 45, 40, 20, 15, 30), // swordsman
  M: g(35, 10, 45, 35, 30, 10, 35, 30), // mage
  H: g(60, 45, 5, 25, 15, 35, 15, 15), // heavy
  Q: g(40, 30, 10, 40, 50, 15, 15, 35), // speedster
  R: g(40, 30, 20, 45, 35, 20, 15, 25), // marksman
  P: g(40, 15, 40, 35, 30, 15, 35, 45), // support
  X: g(30, 20, 20, 15, 10, 20, 20, 5), // boss
  U: g(25, 20, 15, 25, 35, 10, 15, 30), // micro companion
};

type Move = 'f' | 'F' | 'a' | 'c' | 'x';
const MOVES: Record<Move, MoveType> = { f: 'foot', F: 'flying', a: 'armor', c: 'cavalry', x: 'fixed' };
const camel = (s: string) => s.replace(/[^A-Za-z0-9 ]/g, '').split(' ').filter(Boolean).map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w[0].toUpperCase() + w.slice(1))).join('');

export const CLASSES: ClassDef[] = [];
export const SKILLS: SkillDef[] = [];
export const TEMPLATES: UnitTemplate[] = [];
const classIcon: Record<string, string> = {};

interface Row {
  id: string; name: string; cls: string; size: number; race: string; move: Move; wt: WeaponType[]; grow: keyof typeof GROW; icon: string;
  stats: Stats; weapons: string[]; skill: [string, string, string]; abilities: string[]; home: string; bio: string; rarity: 'c' | 'u' | 'r' | 'e' | 'l' | 'm';
  extra?: Partial<UnitTemplate>;
}
/** One roster entry: its class (created the first time its name appears), its personal skill and its template. */
function F(r: Row) {
  const classId = `sm${camel(r.cls)}`;
  if (!CLASSES.some((c) => c.id === classId)) {
    classIcon[classId] = r.icon;
    CLASSES.push({ id: classId, name: r.cls, icon: r.icon, weapons: r.wt, moveType: MOVES[r.move], growths: GROW[r.grow], tags: ['smash'],
      base: { ...r.stats, hp: Math.round(r.stats.hp * 0.8), str: Math.round(r.stats.str * 0.8), mag: Math.round(r.stats.mag * 0.8) } });
  }
  const [sid, sname, sdesc] = r.skill;
  if (!SKILLS.some((s) => s.id === sid)) SKILLS.push({ id: sid, name: sname, desc: sdesc, implemented: true });
  TEMPLATES.push({
    id: r.id, name: r.name, title: r.cls, race: r.race, classId, size: r.size, stats: r.stats, weapons: r.weapons, skill: sid, abilities: r.abilities,
    glyph: r.name.replace(/[^A-Z]/g, '').slice(0, 2) || r.name.slice(0, 2).toUpperCase(), home: r.home, bio: r.bio,
    ...(r.rarity === 'm' ? { rare: true } : {}), ...(r.rarity === 'c' || r.rarity === 'u' ? { generic: true } : {}), ...(r.extra ?? {}),
  });
}

// ───────── 1. Mario Universe ─────────
F({ id: 'mario', name: 'Mario', cls: 'All-Rounder', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['gauntlet', 'magic', 'hammer'], grow: 'B', icon: '🍄',
  stats: st(38, 20, 14, 20, 19, 16, 12, 22, 10, 7, 50, 35), weapons: ['smashFists', 'smFireFlower'], home: 'mushroomKingdom',
  skill: ['smSuperJump', 'Super Jump', '+1 MOV: he jumps the small obstacles.'],
  abilities: ['smFireball', 'smCape', 'smSuperJumpPunch', 'smFludd', 'smMarioFinale'],
  bio: 'The plumber from Brooklyn who became the Mushroom Kingdom\'s hero. He has jumped on more Koopas than anyone alive, and he never stops smiling.' });
F({ id: 'luigi', name: 'Luigi', cls: 'Unpredictable Brawler', size: 1, rarity: 'e', race: 'smashHuman', move: 'f', wt: ['gauntlet', 'magic'], grow: 'B', icon: '👻',
  stats: st(34, 18, 15, 15, 21, 12, 14, 25, 9, 7, 45, 40), weapons: ['smashFists'], home: 'mushroomKingdom',
  skill: ['smMisfire', 'Misfire', 'His abilities have a 10% chance to deal triple damage.'],
  abilities: ['smGreenFireball', 'smGreenMissile', 'smSuperJumpPunch', 'smLuigiCyclone', 'smPoltergust'],
  bio: 'Mario\'s younger, taller, braver-than-he-thinks brother. Ghosts terrify him; he hunts them anyway.' });
F({ id: 'peach', name: 'Peach', cls: 'Royal Support', size: 1, rarity: 'l', race: 'smashHuman', move: 'F', wt: ['magic', 'staff', 'hammer'], grow: 'P', icon: '👑',
  stats: st(28, 10, 25, 20, 18, 9, 23, 28, 6, 7, 30, 65), weapons: ['smPeachsParasol', 'smHealingStaff'], home: 'mushroomKingdom',
  skill: ['smFloatingPrincess', 'Floating Princess', 'She floats over water, lava and gaps (she moves as a flier).'],
  abilities: ['smToadGuard', 'smPeachBomber', 'smParasol', 'smVegetable', 'smPeachBlossom'],
  bio: 'The princess of the Mushroom Kingdom: kidnapped more often than anyone, and lately much less patient about it.', extra: { } });
F({ id: 'daisy', name: 'Daisy', cls: 'Athletic Princess', size: 1, rarity: 'e', race: 'smashHuman', move: 'f', wt: ['magic', 'hammer', 'gauntlet'], grow: 'B', icon: '🌼',
  stats: st(32, 19, 12, 20, 23, 12, 12, 23, 8, 7, 45, 30), weapons: ['smPeachsParasol'], home: 'mushroomKingdom',
  skill: ['smFlowerPower', 'Flower Power', 'Each physical attack she makes gives her +2 STR for the rest of the battle (up to +10).'],
  abilities: ['smToadGuard', 'smDaisyBomber', 'smParasol', 'smVegetable', 'smDaisyBlossom'],
  bio: 'The princess of Sarasaland, sporty and loud, who would rather win the tennis tournament than be rescued from anything.' });
F({ id: 'bowser', name: 'Bowser', cls: 'Koopa Warlord', size: 2, rarity: 'l', race: 'smashKoopa', move: 'f', wt: ['natural', 'gauntlet'], grow: 'H', icon: '🐢',
  stats: st(75, 35, 18, 15, 10, 32, 15, 8, 35, 5, 75, 40), weapons: ['smKoopaClaws', 'smFireBreathW'], home: 'mushroomKingdom',
  skill: ['smToughGuy', 'Tough Guy', 'Takes 25% less damage from attacks that would deal 12 or less, and can\'t be pushed or pulled.'],
  abilities: ['smFireBreath', 'smFlyingSlam', 'smWhirlingFortress', 'smBowserBomb', 'smGigaBowserPunch'],
  bio: 'The King of the Koopas: fire-breathing, spike-shelled, endlessly scheming, and a surprisingly devoted father.' });
F({ id: 'drMario', name: 'Dr. Mario', cls: 'Combat Physician', size: 1, rarity: 'e', race: 'smashHuman', move: 'f', wt: ['gauntlet', 'magic', 'staff'], grow: 'B', icon: '💊',
  stats: st(36, 22, 8, 23, 13, 16, 17, 18, 10, 5, 45, 30), weapons: ['smashFists', 'smHealingStaff'], home: 'mushroomKingdom',
  skill: ['smMedicalExpertise', 'Medical Expertise', 'His healing abilities restore 50% more.'],
  abilities: ['smMegavitamin', 'smSuperSheet', 'smSuperJumpPunch', 'smDrTornado', 'smDoctorFinale'],
  bio: 'Mario in a white coat, with a bottle of Megavitamins and a medical licence nobody has ever checked.' });
F({ id: 'rosalina', name: 'Rosalina', cls: 'Cosmic Sorceress', size: 1, rarity: 'l', race: 'smashHuman', move: 'F', wt: ['magic', 'staff'], grow: 'M', icon: '⭐',
  stats: st(30, 5, 35, 25, 17, 8, 30, 24, 7, 7, 25, 90), weapons: ['smRosalinasWand'], home: 'mushroomKingdom',
  skill: ['smStarGuardian', 'Star Guardian', 'Commands a companion Luma: Call Luma brings one to her side, and a Luma next to her makes her +4 DEF and RES.'],
  abilities: ['smLumaShot', 'smStarBits', 'smLaunchStar', 'smGravitationalPull', 'smCallLuma', 'smGrandStar'],
  bio: 'The mother of the Lumas, who watches over the cosmos from the Comet Observatory and comes down for the important fights.' });
F({ id: 'luma', name: 'Luma', cls: 'Cosmic Companion', size: 0, rarity: 'r', race: 'smashStar', move: 'F', wt: ['natural', 'magic'], grow: 'U', icon: '✨',
  stats: st(16, 8, 14, 14, 20, 5, 12, 20, 1, 8, 20, 30), weapons: ['smLumaStar'], home: 'mushroomKingdom',
  skill: ['smStarBond', 'Star Bond', 'A Micro unit. Allies it shares a space with, or stands next to, take 15% less damage.'],
  abilities: ['smStarShot', 'smOrbit', 'smStarShield', 'mcHitchRide'],
  bio: 'A little living star, one of Rosalina\'s children. It squeaks, it spins, and it throws itself in front of anything that threatens its mother.' });
F({ id: 'bowserJr', name: 'Bowser Jr.', cls: 'Clown Car Pilot', size: 2, rarity: 'e', race: 'smashKoopa', move: 'F', wt: ['siege', 'natural'], grow: 'R', icon: '🤡',
  stats: st(48, 22, 8, 20, 17, 22, 10, 15, 20, 7, 50, 20), weapons: ['smClownCannonW'], home: 'mushroomKingdom',
  skill: ['smMechanicalArsenal', 'Mechanical Arsenal', 'Can set Mechakoopa traps, and his machines (Clown Car hits) deal +10% to armour and constructs.'],
  abilities: ['smClownCannon', 'smClownKartDash', 'smAbandonShip', 'smMechakoopa', 'smShadowMarioPaint'],
  bio: 'Bowser\'s son, in a flying Koopa Clown Car armed to the teeth, with the seven Koopalings as his crew in the costume trunk.' });
F({ id: 'piranhaPlant', name: 'Piranha Plant', cls: 'Carnivorous Plant', size: 1, rarity: 'r', race: 'smashPlant', move: 'f', wt: ['natural'], grow: 'H', icon: '🌱',
  stats: st(35, 22, 10, 13, 8, 16, 8, 12, 12, 4, 40, 25), weapons: ['smPiranhaBite'], home: 'mushroomKingdom',
  skill: ['smAmbushPredator', 'Ambush Predator', '+20% damage if it hasn\'t moved this turn.'],
  abilities: ['smPtooie', 'smPoisonBreath', 'smPiranhacopter', 'smLongStemStrike', 'smPeteyPiranha'],
  bio: 'A biting plant in a pipe that somehow pulled up its roots and walked into the tournament. Nobody has asked it to leave.' });
F({ id: 'yoshi', name: 'Yoshi', cls: 'Mobile Brawler', size: 1, rarity: 'l', race: 'smashBeast', move: 'f', wt: ['natural', 'gauntlet'], grow: 'Q', icon: '🦖',
  stats: st(38, 20, 5, 18, 25, 13, 10, 23, 12, 8, 55, 15), weapons: ['smYoshiTongue'], home: 'mushroomKingdom',
  skill: ['smFlutterJump', 'Flutter Jump', '+1 MOV: he flutters over gaps and rough ground.'],
  abilities: ['smEggLay', 'smEggRoll', 'smEggThrow', 'smYoshiBomb', 'smStampede'],
  bio: 'A cheerful green dinosaur from Yoshi\'s Island who eats almost anything, turns it into an egg and throws it at you.' });
F({ id: 'wario', name: 'Wario', cls: 'Heavy Brawler', size: 1, rarity: 'e', race: 'smashHuman', move: 'f', wt: ['gauntlet', 'natural'], grow: 'H', icon: '💰',
  stats: st(50, 28, 3, 14, 15, 22, 10, 17, 20, 6, 65, 10), weapons: ['smashFists'], home: 'mushroomKingdom',
  skill: ['smGluttony', 'Gluttony', 'Eating Smash food (a Maxim Tomato, a Golden Apple) charges his Waft: Wario Waft deals 35% more per meal this battle (up to three).'],
  abilities: ['smChomp', 'smWarioBike', 'smCorkscrew', 'smWarioWaft', 'smWarioMan'],
  bio: 'Mario\'s greedy, garlic-loving rival, who runs a game company, rides a motorbike and fights dirty.' });
F({ id: 'donkeyKong', name: 'Donkey Kong', cls: 'Heavy Grappler', size: 2, rarity: 'l', race: 'smashBeast', move: 'f', wt: ['gauntlet', 'natural'], grow: 'H', icon: '🦍',
  stats: st(70, 36, 0, 17, 16, 25, 10, 15, 35, 6, 80, 0), weapons: ['smKongFists'], home: 'kongoJungle',
  skill: ['smKongStrength', 'Kong Strength', 'His physical hits throw smaller foes back a space.'],
  abilities: ['smGiantPunch', 'smHeadbutt', 'smSpinningKong', 'smHandSlap', 'smJungleRush'],
  bio: 'The king of Kongo Jungle, defender of the banana hoard. He wears a tie. He punches very hard.' });
F({ id: 'diddyKong', name: 'Diddy Kong', cls: 'Agile Skirmisher', size: 1, rarity: 'e', race: 'smashBeast', move: 'f', wt: ['sling', 'natural'], grow: 'Q', icon: '🐒',
  stats: st(30, 13, 3, 23, 28, 8, 9, 22, 6, 8, 45, 10), weapons: ['smPeanutPopgunW'], home: 'kongoJungle',
  skill: ['smBananaTricks', 'Banana Tricks', 'Banana Peel turns ground slippery; his hits leave foes −10 Avoid for a turn.'],
  abilities: ['smPeanutPopgun', 'smMonkeyFlip', 'smRocketbarrelBoost', 'smBananaPeel', 'smHyperRocketbarrel'],
  bio: 'DK\'s little buddy: a quick, cap-wearing monkey with a jetpack and two peanut-firing popguns.' });
F({ id: 'kingKRool', name: 'King K. Rool', cls: 'Armored Pirate', size: 2, rarity: 'l', race: 'smashKoopa', move: 'a', wt: ['siege', 'natural'], grow: 'H', icon: '🐊',
  stats: st(78, 32, 5, 18, 8, 34, 14, 9, 38, 5, 70, 15), weapons: ['smBlunderbussW', 'smKoopaClaws'], home: 'kongoJungle',
  skill: ['smBellyArmor', 'Belly Armor', 'His golden belly absorbs the first 30 points of physical damage each battle.'],
  abilities: ['smBlunderbuss', 'smCrownerang', 'smPropellerpack', 'smGutCheck', 'smBlastOMatic'],
  bio: 'The Kremling king: a crocodile pirate captain with a crown, a cape, a blunderbuss and an enormous golden belly.' });

// ───────── 2. Metroid ─────────
F({ id: 'samus', name: 'Samus', cls: 'Armored Bounty Hunter', size: 1, rarity: 'l', race: 'smashHuman', move: 'a', wt: ['siege', 'magic'], grow: 'R', icon: '🚀',
  stats: st(45, 23, 22, 28, 16, 28, 22, 15, 18, 6, 55, 65), weapons: ['smPowerBeam'], home: 'brinstar',
  skill: ['smChozoTechnology', 'Chozo Technology', 'Her beam weapons (Power, Charge and Phazon beams) gain +10 Hit; she can shed her suit to fight as Zero Suit Samus.'],
  abilities: ['smChargeShot', 'smMissile', 'smScrewAttack', 'smMorphBallBomb', 'smShedSuit', 'smZeroLaser'], extra: { gear: { body: 'powerSuit' } },
  bio: 'The galaxy\'s greatest bounty hunter, raised by the Chozo, who has destroyed the Space Pirates more times than they can count.' });
F({ id: 'darkSamus', name: 'Dark Samus', cls: 'Phazon Entity', size: 1, rarity: 'l', race: 'smashDemon', move: 'F', wt: ['siege', 'magic'], grow: 'M', icon: '🌌',
  stats: st(48, 20, 32, 25, 20, 25, 28, 5, 15, 7, 50, 85), weapons: ['smPhazonCannon'], home: 'brinstar',
  skill: ['smPhazonCorruption', 'Phazon Corruption', 'Her abilities leave Phazon Pools on the ground; she heals 10% a turn standing on Phazon.'],
  abilities: ['smPhazonShot', 'smPhazonMissile', 'smPhazonSpiral', 'smPhazonBomb', 'smPhazonLaser'],
  bio: 'A Phazon-born shadow of Samus, made from her stolen suit: it hovers, it heals in Phazon, and it wants the whole universe corrupted.' });
F({ id: 'zeroSuitSamus', name: 'Zero Suit Samus', cls: 'Agile Bounty Hunter', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['siege', 'lance', 'gauntlet'], grow: 'Q', icon: '🔫',
  stats: st(30, 16, 10, 29, 32, 8, 12, 17, 7, 9, 55, 30), weapons: ['smParalyzerW', 'smPlasmaWhipW'], home: 'brinstar',
  skill: ['smAcrobaticCombat', 'Acrobatic Combat', 'After attacking she may move again with her leftover movement.'],
  abilities: ['smParalyzer', 'smPlasmaWhip', 'smBoostKick', 'smFlipJump', 'smSuitUp', 'smZeroLaser'],
  bio: 'Samus without her Power Suit: quick, acrobatic and armed with a paralyser pistol that doubles as a whip.' });
F({ id: 'ridley', name: 'Ridley', cls: 'Space Pirate Dragon', size: 3, rarity: 'l', race: 'smashDragon', move: 'F', wt: ['natural'], grow: 'H', icon: '🐉',
  stats: st(85, 36, 18, 23, 22, 25, 15, 5, 35, 9, 75, 45), weapons: ['smRidleyClaws', 'smPlasmaBreathW'], home: 'brinstar',
  skill: ['smPredatoryFlight', 'Predatory Flight', '+25% damage against foes with no ally beside them.'],
  abilities: ['smPlasmaBreath', 'smSpacePirateRush', 'smWingBlitz', 'smSkewer', 'smPlasmaScream'],
  bio: 'The cunning, savage leader of the Space Pirates: a winged dragon who keeps coming back, however many times Samus kills him.' });

// ───────── 3. Kirby ─────────
F({ id: 'kirby', name: 'Kirby', cls: 'Copy Warrior', size: 1, rarity: 'l', race: 'dreamLander', move: 'f', wt: ['gauntlet', 'magic', 'hammer', 'sword'], grow: 'P', icon: '🌟',
  stats: st(35, 15, 22, 18, 20, 12, 18, 35, 5, 8, 45, 65), weapons: ['smashFists', 'smStarRod'], home: 'dreamLand',
  skill: ['smCopyAbility', 'Copy Ability', 'Inhale copies one of the target\'s abilities for the rest of the battle (one at a time; never an ultimate or a deity\'s).'],
  abilities: ['smInhale', 'smHammerFlip', 'smFinalCutter', 'smStone', 'smSuperInflate', 'smUltraSword'],
  bio: 'A small pink puffball from Pop Star who saves Dream Land by eating its enemies and borrowing whatever they were good at.' });
F({ id: 'metaKnight', name: 'Meta Knight', cls: 'Flying Swordmaster', size: 1, rarity: 'l', race: 'dreamLander', move: 'F', wt: ['sword'], grow: 'S', icon: '🦇',
  stats: st(34, 24, 15, 32, 30, 16, 17, 18, 8, 9, 55, 35), weapons: ['smGalaxia'], home: 'halberd',
  skill: ['smGalaxiaMastery', 'Galaxia Mastery', 'Each sword attack he makes gives +5 Crit for the rest of the battle (up to +25).'],
  abilities: ['smMachTornado', 'smDrillRush', 'smShuttleLoop', 'smDimensionalCape', 'smDarknessIllusion'],
  bio: 'The masked knight of the battleship Halberd: Kirby\'s rival, Dream Land\'s defender when he chooses to be, and a duellist without equal.' });
F({ id: 'kingDedede', name: 'King Dedede', cls: 'Hammer King', size: 2, rarity: 'l', race: 'dreamLander', move: 'f', wt: ['hammer'], grow: 'H', icon: '🔨',
  stats: st(65, 34, 5, 15, 10, 28, 12, 15, 32, 5, 75, 15), weapons: ['smDededesHammer'], home: 'dreamLand',
  skill: ['smRoyalEndurance', 'Royal Endurance', 'Can\'t be pushed or pulled; takes 20% less from hits that deal more than a quarter of his max HP.'],
  abilities: ['smDededeInhale', 'smGordoThrow', 'smSuperDededeJump', 'smJetHammer', 'smDedeRush'],
  bio: 'The self-proclaimed king of Dream Land, a big penguin with a bigger hammer, who is usually wrong and occasionally heroic.' });

// ───────── 4. Star Fox ─────────
F({ id: 'fox', name: 'Fox', cls: 'Space Commando', size: 1, rarity: 'e', race: 'smashBeast', move: 'f', wt: ['siege', 'gauntlet'], grow: 'Q', icon: '🦊',
  stats: st(32, 17, 5, 30, 32, 10, 10, 18, 8, 9, 55, 15), weapons: ['smFoxsBlaster'], home: 'corneria',
  skill: ['smQuickReflexes', 'Quick Reflexes', '+20 Hit when he counterattacks.'],
  abilities: ['smBlaster', 'smFoxIllusion', 'smFireFox', 'smReflector', 'smTeamStarFox'],
  bio: 'The leader of Star Fox, the mercenary flight team that keeps the Lylat System safe. Do a barrel roll.' });
F({ id: 'falco', name: 'Falco', cls: 'Aerial Marksman', size: 1, rarity: 'e', race: 'smashAvian', move: 'f', wt: ['siege', 'gauntlet'], grow: 'R', icon: '🦅',
  stats: st(32, 18, 5, 29, 25, 10, 11, 15, 8, 8, 50, 15), weapons: ['smFalcosBlaster'], home: 'corneria',
  skill: ['smAerialSpecialist', 'Aerial Specialist', '+15% damage attacking from a mountain, a fort or a Smash Platform.'],
  abilities: ['smBlaster', 'smFalcoPhantasm', 'smFireBird', 'smReflector', 'smTeamStarFox'],
  bio: 'Star Fox\'s ace pilot: brash, sharp-tongued and better in an Arwing than anyone, as he will tell you.' });
F({ id: 'wolf', name: 'Wolf', cls: 'Mercenary Commander', size: 1, rarity: 'l', race: 'smashBeast', move: 'f', wt: ['siege', 'natural'], grow: 'B', icon: '🐺',
  stats: st(40, 24, 5, 27, 23, 17, 12, 10, 12, 7, 60, 15), weapons: ['smWolfsBlaster', 'smWolfClaws'], home: 'corneria',
  skill: ['smPredatoryAssault', 'Predatory Assault', '+25% damage against foes below half HP.'],
  abilities: ['smBlaster', 'smWolfFlash', 'smFireWolf', 'smReflector', 'smTeamStarWolf'],
  bio: 'The leader of Star Wolf, Fox\'s rival in the Lylat System, who fights for money and for the pleasure of beating Fox McCloud.' });

// ───────── 5. Pokémon ─────────
F({ id: 'pikachu', name: 'Pikachu', cls: 'Electric Skirmisher', size: 1, rarity: 'l', race: 'pokemon', move: 'f', wt: ['natural', 'magic'], grow: 'M', icon: '⚡',
  stats: st(26, 10, 26, 23, 32, 7, 12, 25, 4, 9, 35, 65), weapons: ['smElectricCharge'], home: 'pokemonStadium',
  skill: ['smStatic', 'Static', 'Foes that hit it in melee are Shocked 30% of the time.'],
  abilities: ['smThunderJolt', 'smSkullBash', 'smQuickAttack', 'smThunder', 'smVoltTackle'],
  bio: 'The Electric-type mouse Pokémon, quick, fearless and very fond of ketchup.' });
F({ id: 'jigglypuff', name: 'Jigglypuff', cls: 'Sleep Specialist', size: 1, rarity: 'e', race: 'pokemon', move: 'F', wt: ['natural', 'magic'], grow: 'P', icon: '🎤',
  stats: st(32, 8, 24, 15, 17, 5, 20, 24, 4, 7, 30, 65), weapons: ['smPound'], home: 'pokemonStadium',
  skill: ['smSingSkill', 'Lullaby', 'Sleeping foes within 2 of it take 25% more damage.'],
  abilities: ['smRollout', 'smPoundAbility', 'smSing', 'smRest', 'smPuffUp'],
  bio: 'A round, pink Balloon Pokémon who sings everyone to sleep and draws on their faces when they do.' });
F({ id: 'pichu', name: 'Pichu', cls: 'Electric Glass Cannon', size: 1, rarity: 'r', race: 'pokemon', move: 'f', wt: ['natural', 'magic'], grow: 'M', icon: '🔋',
  stats: st(18, 6, 28, 20, 35, 3, 7, 20, 2, 9, 25, 50), weapons: ['smElectricCharge'], home: 'pokemonStadium',
  skill: ['smUnstableElectricity', 'Unstable Electricity', 'Its electric attacks deal +20% but hurt it for 5% of its max HP.'],
  abilities: ['smThunderJolt', 'smSkullBash', 'smAgility', 'smThunder', 'smVoltTackle'],
  bio: 'Pikachu\'s baby form, which can\'t store electricity yet and zaps itself every time it attacks.' });
F({ id: 'mewtwo', name: 'Mewtwo', cls: 'Psychic Master', size: 1, rarity: 'm', race: 'pokemon', move: 'F', wt: ['magic', 'natural'], grow: 'M', icon: '🧬',
  stats: st(48, 15, 45, 30, 29, 15, 35, 12, 12, 8, 40, 120), weapons: ['smPsychicBlast'], home: 'pokemonStadium',
  skill: ['smPressure', 'Pressure', 'Foes within 3 pay 25% more MP for their abilities.'],
  abilities: ['smShadowBall', 'smConfusion', 'smTeleport', 'smDisable', 'smPsystrike'],
  bio: 'A Pokémon made by men from Mew\'s genes, the most powerful psychic of all, who asks what it was made for.' });
F({ id: 'pokemonTrainer', name: 'Pokémon Trainer', cls: 'Creature Commander', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['staff', 'gauntlet'], grow: 'P', icon: '🎒',
  stats: st(26, 5, 5, 22, 14, 7, 10, 25, 6, 6, 35, 20), weapons: ['smHealingStaff'], home: 'pokemonStadium',
  skill: ['smPokemonCommandSkill', 'Pokémon Command', 'Allied Pokémon within 3 get +3 STR, MAG, SKL and SPD.'],
  abilities: ['smPokemonSwitch', 'smPokemonCommand', 'smPotionAdministration', 'smTripleFinish'], extra: { artByGear: [] },
  bio: 'A young trainer from Pallet Town (or Leaf, with the same cap and the same Poké Balls) whose Squirtle, Ivysaur and Charizard fight at a word.' });
F({ id: 'squirtle', name: 'Squirtle', cls: 'Aquatic Skirmisher', size: 1, rarity: 'r', race: 'pokemon', move: 'f', wt: ['natural'], grow: 'Q', icon: '🐢',
  stats: st(28, 12, 15, 18, 23, 18, 12, 18, 5, 7, 35, 35), weapons: ['smWaterPulse'], home: 'pokemonStadium',
  skill: ['smTorrent', 'Torrent', 'Its water attacks deal +30% below half HP. It swims.'],
  abilities: ['smWaterGun', 'smWithdraw', 'smWaterfall'],
  bio: 'The Tiny Turtle Pokémon, who hides in its shell and sprays water at anything that comes close.' });
F({ id: 'ivysaur', name: 'Ivysaur', cls: 'Plant Artillery', size: 1, rarity: 'e', race: 'pokemon', move: 'f', wt: ['natural'], grow: 'H', icon: '🌿',
  stats: st(42, 18, 24, 20, 12, 18, 18, 15, 14, 5, 45, 60), weapons: ['smVineLash'], home: 'pokemonStadium',
  skill: ['smOvergrow', 'Overgrow', 'Its nature attacks deal +30% below half HP.'],
  abilities: ['smBulletSeed', 'smRazorLeaf', 'smVineWhip'],
  bio: 'The Seed Pokémon, with a bud on its back that blooms when it is ready to evolve and razor leaves in the meantime.' });
F({ id: 'charizard', name: 'Charizard', cls: 'Flying Fire Beast', size: 2, rarity: 'l', race: 'pokemon', move: 'F', wt: ['natural'], grow: 'H', icon: '🔥',
  stats: st(68, 30, 28, 20, 22, 24, 18, 12, 28, 8, 65, 65), weapons: ['smFireBreathW', 'smKoopaClaws'], home: 'pokemonStadium',
  skill: ['smBlaze', 'Blaze', 'Its fire attacks deal +30% below half HP.'],
  abilities: ['smFlamethrower', 'smFlareBlitz', 'smFly', 'smMegaEvolveX'],
  bio: 'The Flame Pokémon, a proud orange dragon whose tail flame burns hotter the angrier it gets.' });
F({ id: 'lucario', name: 'Lucario', cls: 'Aura Warrior', size: 1, rarity: 'l', race: 'pokemon', move: 'f', wt: ['gauntlet', 'magic'], grow: 'B', icon: '🔵',
  stats: st(40, 25, 28, 26, 24, 17, 20, 15, 12, 8, 60, 70), weapons: ['smAuraPalmW'], home: 'pokemonStadium',
  skill: ['smAura', 'Aura', 'Deals up to +40% damage as its HP drops (in proportion to the HP it has lost).'],
  abilities: ['smAuraSphere', 'smForcePalm', 'smExtremeSpeed', 'smDoubleTeam', 'smAuraStorm'],
  bio: 'The Aura Pokémon, who reads the aura of everything around it and fights harder the closer it is to falling.' });
F({ id: 'greninja', name: 'Greninja', cls: 'Water Ninja', size: 1, rarity: 'l', race: 'pokemon', move: 'f', wt: ['dagger', 'natural'], grow: 'Q', icon: '🐸',
  stats: st(34, 20, 25, 30, 35, 10, 15, 20, 8, 10, 50, 60), weapons: ['smWaterShurikenW'], home: 'pokemonStadium',
  skill: ['smProtean', 'Protean', 'After it uses an elemental ability it resists that element (half damage) until its next turn.'],
  abilities: ['smWaterShuriken', 'smShadowSneak', 'smHydroPump', 'smSubstitute', 'smSecretNinjaAttack'],
  bio: 'The Ninja Pokémon, who throws shuriken of compressed water and vanishes before you can see where it went.' });
F({ id: 'incineroar', name: 'Incineroar', cls: 'Wrestling Bruiser', size: 2, rarity: 'l', race: 'pokemon', move: 'f', wt: ['gauntlet', 'natural'], grow: 'H', icon: '🐯',
  stats: st(62, 35, 16, 18, 10, 26, 15, 10, 30, 5, 75, 35), weapons: ['smWrestlerFists'], home: 'pokemonStadium',
  skill: ['smRevengeSkill', 'Revenge', 'Damage it takes charges its next physical attack: +50% of the damage taken since its last attack (up to +20).'],
  abilities: ['smDarkestLariat', 'smAlolanWhip', 'smCrossChop', 'smRevenge', 'smMaxMaliciousMoonsault'],
  bio: 'The Heel Pokémon, a fiery wrestler who plays the villain to the crowd and never, ever leaves the ring.' });

// ───────── 6. Fire Emblem ─────────
F({ id: 'marth', name: 'Marth', cls: 'Hero-King', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['sword'], grow: 'S', icon: '👑',
  stats: st(38, 24, 5, 32, 26, 15, 12, 24, 10, 7, 55, 15), weapons: ['smFalchion'], home: 'castleSiege',
  skill: ['smTipper', 'Tipper', 'When he moves before striking with a sword he lands the blade\'s tip: +15% damage and +10 Crit.'],
  abilities: ['smShieldBreaker', 'smDancingBlade', 'smDolphinSlash', 'smCounter', 'smCriticalHit'],
  bio: 'The Hero-King of Altea, who reclaimed his kingdom with the Falchion and a coalition of every people on the continent.' });
F({ id: 'lucina', name: 'Lucina', cls: 'Future Exalt', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['sword'], grow: 'S', icon: '🗡',
  stats: st(36, 23, 5, 29, 27, 15, 12, 22, 9, 7, 55, 15), weapons: ['smParallelFalchion'], home: 'arenaFerox',
  skill: ['smReliableBlade', 'Reliable Blade', 'Her sword hits never roll low: +8 Hit, and her Crit chance can\'t be cut by the foe\'s luck.'],
  abilities: ['smShieldBreaker', 'smDancingBlade', 'smDolphinSlash', 'smCounter', 'smCriticalHit'],
  bio: 'Chrom\'s daughter from a doomed future, who came back in time under a mask and the name of Marth to stop it happening.' });
F({ id: 'roy', name: 'Roy', cls: 'Blazing Lord', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['sword'], grow: 'S', icon: '🔥',
  stats: st(40, 28, 10, 24, 25, 17, 10, 20, 11, 7, 60, 25), weapons: ['smBindingBlade'], home: 'castleSiege',
  skill: ['smBindingBladeSkill', 'Binding Blade', 'His sword hits on an adjacent foe deal +4 fire damage (and may burn).'],
  abilities: ['smFlareBlade', 'smDoubleEdgeDance', 'smBlazer', 'smCounter', 'smRoyCriticalHit'],
  bio: 'The young lord of Pherae, who led the Lycian League against Bern and woke the Binding Blade.' });
F({ id: 'chrom', name: 'Chrom', cls: 'Exalted Lord', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['sword'], grow: 'S', icon: '⚔',
  stats: st(42, 29, 3, 26, 22, 20, 10, 18, 13, 7, 65, 10), weapons: ['smExaltedFalchion'], home: 'arenaFerox',
  skill: ['smAwakeningSkill', 'Awakening', '+5 STR next to an ally he has a support with.'],
  abilities: ['smFlareBlade', 'smDoubleEdgeDance', 'smSoaringSlash', 'smCounter', 'smAwakeningAether'],
  bio: 'The prince of Ylisse and captain of the Shepherds, who believes the future can be changed and has never once been wrong about it.' });
F({ id: 'ike', name: 'Ike', cls: 'Vanguard', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['sword', 'axe'], grow: 'H', icon: '🗡',
  stats: st(52, 35, 3, 24, 16, 25, 10, 15, 20, 6, 75, 10), weapons: ['smRagnell'], home: 'castleSiege',
  skill: ['smHeavyBlade', 'Heavy Blade', 'Weapons of Might 25 or more deal 15% more in his hands.'],
  abilities: ['smEruption', 'smQuickDraw', 'smAether', 'smCounter', 'smGreatAether'],
  bio: 'The commander of the Greil Mercenaries, a common-born swordsman who swings a goddess\'s sword like a lumber axe.' });
F({ id: 'robin', name: 'Robin', cls: 'Grandmaster', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['magic', 'sword'], grow: 'M', icon: '📖',
  stats: st(34, 15, 34, 28, 14, 12, 25, 20, 8, 5, 35, 95), weapons: ['smThunderTome', 'smLevinSword'], home: 'arenaFerox',
  skill: ['smTacticalGenius', 'Tactical Genius', 'Allies within 2 get +3 SKL and +10 Hit with magic.'],
  abilities: ['smRobinThunder', 'smArcfire', 'smElwind', 'smNosferatu', 'smPairUp'],
  bio: 'The Shepherds\' tactician, found in a field with no memory and a talent for winning battles that frightens even them.' });
F({ id: 'corrin', name: 'Corrin', cls: 'Dragon Noble', size: 1, rarity: 'l', race: 'smashDragon', move: 'f', wt: ['sword', 'natural'], grow: 'S', icon: '🐲',
  stats: st(42, 25, 24, 25, 22, 22, 20, 17, 13, 7, 60, 60), weapons: ['smYato'], home: 'castleSiege',
  skill: ['smDragonFang', 'Dragon Fang', 'Partial transformation: her attacks on a foe 2 away reach out with a dragon\'s fangs (+3 Might at range 2).'],
  abilities: ['smDragonFangShot', 'smDragonLunge', 'smDragonAscent', 'smCounterSurge', 'smTorrentialRoar'],
  bio: 'A prince or princess of two kingdoms, Hoshido and Nohr, with dragon\'s blood and the Yato, who chose a side or refused to.' });
F({ id: 'byleth', name: 'Byleth', cls: 'Enlightened One', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['sword', 'lance', 'axe', 'bow'], grow: 'S', icon: '📚',
  stats: st(45, 29, 22, 30, 18, 22, 20, 18, 14, 6, 65, 55), weapons: ['smSwordOfTheCreator', 'smFailnaught'], home: 'castleSiege',
  skill: ['smProfessor', 'Professor', 'Allies within 3 earn 30% more experience.'],
  abilities: ['smFailnaughtShot', 'smAreadbhar', 'smSwordOfTheCreatorWhip', 'smAymr', 'smRupturedHeaven'],
  bio: 'The Ashen Demon turned professor at Garreg Mach, with a goddess in their head and the Sword of the Creator in their hand.' });

// ───────── 7. Kid Icarus ─────────
F({ id: 'pit', name: 'Pit', cls: 'Divine Archer', size: 1, rarity: 'l', race: 'smashAngel', move: 'f', wt: ['bow', 'gauntlet'], grow: 'R', icon: '🏹',
  stats: st(36, 20, 20, 27, 24, 14, 18, 22, 9, 8, 50, 50), weapons: ['smPalutenaBow'], home: 'skyworld',
  skill: ['smPowerOfFlightSkill', 'Power of Flight', 'Power of Flight lets him fly for 2 turns (+2 MOV and +15 Avoid); his own wings can\'t carry him otherwise.'],
  abilities: ['smPalutenaBowShot', 'smUpperdashArm', 'smPowerOfFlight', 'smGuardianOrbitars', 'smLightningChariot'],
  bio: 'The captain of Palutena\'s guard: an angel who can\'t fly on his own, and talks a great deal while he shoots.' });
F({ id: 'darkPit', name: 'Dark Pit', cls: 'Fallen Angel', size: 1, rarity: 'l', race: 'smashAngel', move: 'f', wt: ['bow', 'gauntlet', 'staff'], grow: 'R', icon: '🖤',
  stats: st(38, 25, 18, 27, 23, 15, 16, 12, 10, 8, 55, 45), weapons: ['smSilverBow'], home: 'skyworld',
  skill: ['smIndependentWill', 'Independent Will', '+5 STR with no ally within 2.'],
  abilities: ['smSilverBowShot', 'smElectroshockArm', 'smPowerOfFlight', 'smGuardianOrbitars', 'smDarkPitStaff'],
  bio: 'Pit\'s double, born from the Mirror of Truth, who belongs to no god and says so often.' });
F({ id: 'palutena', name: 'Palutena', cls: 'Goddess of Light', size: 2, rarity: 'm', race: 'smashGoddess', move: 'F', wt: ['magic', 'staff'], grow: 'X', icon: '🌙',
  stats: st(110, 15, 55, 40, 30, 28, 50, 40, 15, 8, 60, 180), weapons: ['smPalutenasStaff'], home: 'skyworld', extra: { deity: true },
  skill: ['smDivineProtection', 'Divine Protection', 'Allies within 3 take 25% less magic damage.'],
  abilities: ['smAutoreticle', 'smExplosiveFlame', 'smWarp', 'smCounterAndReflect', 'smBlackHoleLaser'],
  bio: 'The Goddess of Light, who rules Skyworld from her temple, guides Pit by telepathy and is much funnier than a goddess has any right to be.' });

// ───────── 8. EarthBound / Mother ─────────
F({ id: 'ness', name: 'Ness', cls: 'Psychic Adventurer', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['magic', 'hammer'], grow: 'M', icon: '🧢',
  stats: st(30, 12, 32, 20, 18, 9, 23, 24, 5, 6, 30, 90), weapons: ['smPsiAmplifier', 'smWoodenBat'], home: 'onett',
  skill: ['smPsiMagnetSkill', 'PSI Magnet', 'Magic aimed at him from 2+ away deals 15% less, and magic weapon hits from range give him 5 MP.'],
  abilities: ['smPkFlash', 'smPkFire', 'smPkThunder', 'smPsiMagnet', 'smPkStarstorm'],
  bio: 'A boy from Onett with a baseball cap, a bat and the power of PSI, who saved the world from Giygas with three friends and a prayer.' });
F({ id: 'lucas', name: 'Lucas', cls: 'Psychic Support', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['magic', 'staff', 'hammer'], grow: 'P', icon: '🌻',
  stats: st(28, 10, 30, 23, 19, 8, 28, 22, 5, 6, 30, 95), weapons: ['smPsiAmplifier', 'smStick'], home: 'onett',
  skill: ['smPsiRecovery', 'PSI Recovery', 'His healing and protective abilities are 30% stronger.'],
  abilities: ['smPkFreeze', 'smPkFire', 'smPkThunder', 'smPsiMagnet', 'smPkStarstorm'],
  bio: 'A shy boy from Tazmily Village who lost his mother and his brother, and found the courage to pull the Needles anyway.' });

// ───────── 9. Animal Crossing ─────────
F({ id: 'villager', name: 'Villager', cls: 'Resourceful Civilian', size: 1, rarity: 'e', race: 'smashHuman', move: 'f', wt: ['axe', 'sling', 'natural'], grow: 'P', icon: '🌳',
  stats: st(30, 10, 5, 20, 15, 10, 10, 30, 7, 6, 45, 15), weapons: ['smVillagersAxe'], home: 'battlefield',
  skill: ['smPocketSkill', 'Pocket', 'Pocket stores the next projectile fired at them (and throws it back on their next attack).'],
  abilities: ['smPocket', 'smLloidRocket', 'smBalloonTrip', 'smTimber', 'smDreamHome'],
  bio: 'The new resident of a quiet town, who will plant a tree, chop it down and hit you with it, all with the same placid smile.' });
F({ id: 'isabelle', name: 'Isabelle', cls: 'Civic Assistant', size: 1, rarity: 'e', race: 'smashCanine', move: 'f', wt: ['lance', 'staff', 'natural'], grow: 'P', icon: '🐶',
  stats: st(25, 7, 8, 22, 16, 7, 14, 32, 5, 6, 35, 25), weapons: ['smFishingRodW', 'smHealingStaff'], home: 'battlefield',
  skill: ['smPublicService', 'Public Service', 'Shops are 5% cheaper while she is in the army.'],
  abilities: ['smPocket', 'smFishingRod', 'smBalloonTrip', 'smLloidTrap', 'smDreamTownHall'],
  bio: 'The town hall\'s secretary, a cheerful yellow dog who does all the work and lets the mayor take the credit.' });

// ───────── 10. Xenoblade Chronicles ─────────
F({ id: 'shulk', name: 'Shulk', cls: 'Monado Warrior', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['sword'], grow: 'S', icon: '🔴',
  stats: st(38, 25, 20, 28, 22, 16, 18, 20, 10, 7, 55, 55), weapons: ['smMonado'], home: 'gaurPlain',
  skill: ['smMonadoArtsSkill', 'Monado Arts', 'Switches between five Arts (Jump, Speed, Shield, Buster, Smash) once a turn without using his action; only one is active at a time.'],
  abilities: ['smMonadoJump', 'smMonadoSpeed', 'smMonadoShield', 'smMonadoBuster', 'smMonadoSmash', 'smBackSlash', 'smAirSlash', 'smVision', 'smChainAttack'],
  bio: 'A young Homs researcher from Colony 9 who can see the future in the Monado\'s light, and changes it every time.' });
F({ id: 'pyra', name: 'Pyra', cls: 'Flame Aegis', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['sword'], grow: 'S', icon: '🔥',
  stats: st(42, 32, 30, 23, 14, 20, 20, 18, 12, 6, 60, 75), weapons: ['smAegisSwordPyra'], home: 'gaurPlain',
  skill: ['smFlameNovaSkill', 'Flame Nova', 'Her heavy attacks (abilities that cost 15+) leave burning ground under the target.'],
  abilities: ['smFlameNova', 'smBlazingEnd', 'smProminenceRevolt', 'smAegisSwap', 'smBurningSword'],
  bio: 'The Aegis, a Blade of fire with a gentle heart and a terrible power, who keeps her other self, Mythra, hidden inside.' });
F({ id: 'mythra', name: 'Mythra', cls: 'Light Aegis', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['sword'], grow: 'Q', icon: '✨',
  stats: st(35, 23, 32, 32, 35, 12, 22, 18, 8, 9, 50, 80), weapons: ['smAegisSwordMythra'], home: 'gaurPlain',
  skill: ['smForesight', 'Foresight', 'When she dodges an attack she counterattacks at once, even at range.'],
  abilities: ['smLightningBuster', 'smPhotonEdge', 'smRayOfPunishment', 'smAegisSwap', 'smSacredArrow'],
  bio: 'The Aegis\'s other self: proud, fast, brilliant, and burdened with the memory of what her light once destroyed.' });

// ───────── 11. Other Nintendo franchises ─────────
F({ id: 'captainFalcon', name: 'Captain Falcon', cls: 'High-Speed Brawler', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['gauntlet'], grow: 'Q', icon: '🏎',
  stats: st(42, 29, 5, 24, 35, 16, 10, 17, 14, 10, 75, 15), weapons: ['smashFists'], home: 'battlefield',
  skill: ['smFalconMomentum', 'Falcon Momentum', '+3% damage for each space he moved before attacking (up to +30%).'],
  abilities: ['smFalconPunch', 'smRaptorBoost', 'smFalconDive', 'smFalconKick', 'smBlueFalcon'],
  bio: 'The F-Zero champion and bounty hunter in the Blue Falcon, whose punch is famous across the galaxy. Show me your moves!' });
F({ id: 'popo', name: 'Popo', cls: 'Ice Climber', size: 1, rarity: 'e', race: 'smashHuman', move: 'f', wt: ['hammer', 'magic'], grow: 'B', icon: '🧊',
  stats: st(28, 15, 16, 18, 15, 12, 18, 20, 7, 6, 40, 35), weapons: ['smIceHammer'], home: 'battlefield',
  skill: ['smClimbingPartner', 'Climbing Partner', 'Within 2 of the other Ice Climber: +4 STR, MAG, DEF and RES; mountains cost them 2.'],
  abilities: ['smIceShot', 'smSquallHammer', 'smBelay', 'smBlizzard', 'smIceberg'],
  bio: 'One of the two Ice Climbers, the boy in blue, who climbs every mountain with his sister and a wooden mallet.' });
F({ id: 'nana', name: 'Nana', cls: 'Ice Climber', size: 1, rarity: 'e', race: 'smashHuman', move: 'f', wt: ['hammer', 'magic'], grow: 'B', icon: '🧊',
  stats: st(28, 15, 16, 18, 15, 12, 18, 20, 7, 6, 40, 35), weapons: ['smIceHammer'], home: 'battlefield',
  skill: ['smClimbingPartner', 'Climbing Partner', 'Within 2 of the other Ice Climber: +4 STR, MAG, DEF and RES; mountains cost them 2.'],
  abilities: ['smIceShot', 'smSquallHammer', 'smBelay', 'smBlizzard', 'smIceberg'],
  bio: 'The other Ice Climber, the girl in pink: Popo\'s partner on the rope, who usually reaches the summit first.' });
F({ id: 'mrGameAndWatch', name: 'Mr. Game & Watch', cls: 'Flatland Trickster', size: 1, rarity: 'l', race: 'smashFlat', move: 'f', wt: ['hammer', 'natural'], grow: 'Q', icon: '⌚',
  stats: st(30, 18, 20, 17, 22, 7, 22, 35, 3, 7, 40, 50), weapons: ['smFlatTools'], home: 'battlefield',
  skill: ['smTwoDimensional', 'Two-Dimensional', '+30 Avoid against physical attacks from 2 or more spaces away.'],
  abilities: ['smChef', 'smJudge', 'smGwFire', 'smOilPanic', 'smOctopus'],
  bio: 'A flat black man from the Superflat World who beeps, rings a bell, flips sausages, and sees no reason to be three-dimensional.' });
F({ id: 'olimar', name: 'Olimar', cls: 'Pikmin Commander', size: 1, rarity: 'e', race: 'smashHuman', move: 'f', wt: ['natural', 'staff'], grow: 'P', icon: '🚀',
  stats: st(22, 5, 8, 25, 12, 6, 15, 22, 4, 5, 30, 40), weapons: ['smPikminToss'], home: 'battlefield', extra: { gear: { head: 'pikminSpaceHelmet' } },
  skill: ['smPikminLeadership', 'Pikmin Leadership', 'Commands up to three Pikmin: Pikmin Pluck calls one, and Pikmin within 3 of him get +3 STR and SKL.'],
  abilities: ['smPikminPluck', 'smPikminThrow', 'smWingedPikmin', 'smPikminOrder', 'smEndOfDay'],
  bio: 'A tiny spaceship captain from Hocotate who crash-landed on a strange planet and was saved by the little plant people who live there. (Or Alph, in the same helmet.)' });
F({ id: 'rob', name: 'R.O.B.', cls: 'Mechanical Artillery', size: 1, rarity: 'l', race: 'smashRobot', move: 'a', wt: ['siege', 'magic'], grow: 'R', icon: '🤖',
  stats: st(48, 23, 22, 25, 12, 26, 18, 10, 22, 7, 60, 65), weapons: ['smRoboBeamW'], home: 'battlefield',
  skill: ['smRoboticEnergy', 'Robotic Energy', 'If he didn\'t move last turn, he regains 10% of his MP and STA.'],
  abilities: ['smRoboBeam', 'smArmRotor', 'smRoboBurner', 'smGyro', 'smGuidedRoboBeam'],
  bio: 'The Robotic Operating Buddy, last of his kind, an accessory for an old games console who outlived the console and his makers.' });
F({ id: 'wiiFitTrainer', name: 'Wii Fit Trainer', cls: 'Fitness Instructor', size: 1, rarity: 'e', race: 'smashHuman', move: 'f', wt: ['gauntlet', 'natural'], grow: 'B', icon: '🧘',
  stats: st(34, 18, 15, 24, 23, 12, 15, 20, 8, 7, 65, 35), weapons: ['smashFists'], home: 'battlefield',
  skill: ['smDeepBreathingSkill', 'Deep Breathing', 'Deep Breathing: +5 STR, SPD and DEF for 3 turns, and heals 10%.'],
  abilities: ['smSunSalutation', 'smHeader', 'smSuperHoop', 'smDeepBreathing', 'smWiiFit'],
  bio: 'A calm, pale instructor who will correct your posture mid-battle and expects you to breathe in through the nose.' });
F({ id: 'littleMac', name: 'Little Mac', cls: 'Championship Boxer', size: 1, rarity: 'e', race: 'smashHuman', move: 'f', wt: ['gauntlet'], grow: 'Q', icon: '🥊',
  stats: st(38, 32, 0, 29, 32, 13, 6, 15, 10, 9, 75, 0), weapons: ['smBoxingGloves'], home: 'battlefield',
  skill: ['smKoMeter', 'KO Meter', 'Damage he deals and takes fills a KO Meter (60); at full, Jolt Haymaker becomes the KO Uppercut and deals triple.'],
  abilities: ['smStraightLunge', 'smJoltHaymaker', 'smRisingUppercut', 'smSlipCounter', 'smGigaMacRush'],
  bio: 'A small boxer from the Bronx who fought his way to the World Video Boxing Association title on a diet of determination.' });
F({ id: 'duckHuntDog', name: 'Duck Hunt Dog', cls: 'Hunting Companion', size: 1, rarity: 'e', race: 'smashCanine', move: 'f', wt: ['siege', 'natural'], grow: 'Q', icon: '🐕',
  stats: st(30, 13, 3, 25, 22, 10, 10, 23, 8, 8, 45, 10), weapons: ['smZapperShot'], home: 'battlefield',
  skill: ['smTrickShotSkill', 'Trick Shot', 'His Trick Shot can be set off from range (a tile blast); with the Duck next to him, +2 MOV.'],
  abilities: ['smTrickShot', 'smClayShooting', 'smDuckJump', 'smWildGunman', 'smZapperPosse'],
  bio: 'The hound who flushed the ducks for you and laughed every time you missed. Everyone remembers the laugh.' });
F({ id: 'duckHuntDuck', name: 'Duck Hunt Duck', cls: 'Flying Companion', size: 0, rarity: 'r', race: 'smashAvian', move: 'F', wt: ['natural'], grow: 'U', icon: '🦆',
  stats: st(14, 4, 0, 20, 28, 3, 6, 20, 1, 9, 25, 0), weapons: ['smDuckPeck'], home: 'battlefield',
  skill: ['smAerialAssistance', 'Aerial Assistance', 'A Micro unit. The Duck Hunt Dog next to it gets +2 MOV; Duck Jump carries him further.'],
  abilities: ['smDuckJump', 'smClayShooting', 'mcHitchRide'],
  bio: 'The duck who rides the dog. It used to be the target; now it is the partner, and much harder to hit.' });
F({ id: 'inkling', name: 'Inkling', cls: 'Ink Skirmisher', size: 1, rarity: 'l', race: 'smashInkling', move: 'f', wt: ['siege', 'hammer'], grow: 'Q', icon: '🦑',
  stats: st(32, 15, 10, 25, 27, 10, 12, 22, 7, 8, 50, 30), weapons: ['smSplattershotW', 'smSplatRollerW'], home: 'battlefield',
  skill: ['smInkCoverage', 'Ink Coverage', 'Inked foes (her hits, and anyone on Inked Ground) take 15% more damage; Inked Ground gives her +2 MOV.'],
  abilities: ['smSplattershot', 'smSplatRoller', 'smInkSuperJump', 'smSplatBomb', 'smKillerWail'],
  bio: 'A squid kid from Inkopolis who can swim through ink and fights for territory with a water gun full of it.' });
F({ id: 'minMin', name: 'Min Min', cls: 'Long-Range Brawler', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['gauntlet'], grow: 'R', icon: '🍜',
  stats: st(35, 25, 5, 28, 18, 14, 10, 18, 10, 6, 60, 15), weapons: ['smDragonArm', 'smRamram'], home: 'battlefield',
  skill: ['smExtendableArms', 'Extendable Arms', 'Her ARMS gauntlets reach 1–3 spaces.'],
  abilities: ['smDragonArmStrike', 'smRamramStrike', 'smMegawattStrike', 'smArmJump', 'smArmsRush'],
  bio: 'The ramen-loving ARMS fighter from the Ramen Bomb shop, whose arms stretch like noodles and hit like a dragon.' });

// ───────── 12. Third-party fighters ─────────
F({ id: 'snake', name: 'Snake', cls: 'Infiltration Specialist', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['siege', 'dagger'], grow: 'R', icon: '📦',
  stats: st(42, 25, 0, 32, 17, 20, 10, 15, 15, 6, 65, 0), weapons: ['smSnakesGrenades', 'smCombatKnife'], home: 'battlefield',
  skill: ['smTacticalEspionage', 'Tactical Espionage', 'Starts each battle Veiled (hidden until he attacks); his C4 and traps deal +25%.'],
  abilities: ['smGrenade', 'smRemoteMissile', 'smCypher', 'smC4', 'smCoveringFire'],
  bio: 'The legendary soldier of FOXHOUND, who has infiltrated every fortress on Earth with a cardboard box and a great deal of patience.' });
F({ id: 'sonic', name: 'Sonic', cls: 'Supersonic Skirmisher', size: 1, rarity: 'l', race: 'smashBeast', move: 'f', wt: ['natural', 'gauntlet'], grow: 'Q', icon: '💨',
  stats: st(32, 18, 5, 24, 55, 9, 12, 25, 7, 14, 75, 15), weapons: ['smSpinAttack'], home: 'greenHillZone',
  skill: ['smSuperSpeed', 'Super Speed', 'After attacking he may move again with his leftover movement.'],
  abilities: ['smHomingAttack', 'smSpinDash', 'smSpringJump', 'smSpinCharge', 'smSuperSonicFS'],
  bio: 'The fastest thing alive: a blue hedgehog with an attitude, red sneakers and no patience for Dr. Eggman.' });
F({ id: 'megaMan', name: 'Mega Man', cls: 'Variable Weapon Robot', size: 1, rarity: 'l', race: 'smashRobot', move: 'f', wt: ['siege', 'magic'], grow: 'R', icon: '🤖',
  stats: st(40, 20, 25, 28, 18, 23, 20, 18, 12, 7, 50, 80), weapons: ['smMegaBuster'], home: 'wilyCastle',
  skill: ['smWeaponCopy', 'Weapon Copy', 'When he defeats a foe, he learns one of its abilities for good (not ultimates; up to 4).'],
  abilities: ['smMetalBlade', 'smCrashBomber', 'smRushCoil', 'smLeafShield', 'smMegaLegends'],
  bio: 'Dr. Light\'s lab assistant robot, rebuilt to fight Dr. Wily, who takes the weapon of every Robot Master he defeats.' });
F({ id: 'pacMan', name: 'Pac-Man', cls: 'Arcade Trickster', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['natural', 'sling'], grow: 'P', icon: '🟡',
  stats: st(36, 17, 15, 20, 22, 13, 15, 30, 9, 8, 50, 40), weapons: ['smFruitToss'], home: 'battlefield',
  skill: ['smBonusFruitSkill', 'Bonus Fruit', 'Each Bonus Fruit he throws this battle is stronger than the last (+3 each, up to +15).'],
  abilities: ['smBonusFruit', 'smPowerPellet', 'smPacJump', 'smFireHydrant', 'smSuperPacManFS'],
  bio: 'The yellow arcade legend who eats dots, flees ghosts, and then eats the ghosts.' });
F({ id: 'ryu', name: 'Ryu', cls: 'Martial Arts Master', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['gauntlet'], grow: 'B', icon: '🥋',
  stats: st(42, 30, 18, 30, 19, 20, 16, 15, 13, 6, 75, 50), weapons: ['smMartialFists'], home: 'battlefield',
  skill: ['smFocusedTechnique', 'Focused Technique', 'Focus Attack absorbs the next hit he takes and counters it.'],
  abilities: ['smHadoken', 'smTatsumaki', 'smShoryuken', 'smFocusAttack', 'smShinkuHadoken'],
  bio: 'A wandering martial artist who lives for the fight itself and the path of the true warrior. The answer lies in the heart of battle.' });
F({ id: 'ken', name: 'Ken', cls: 'Flaming Martial Artist', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['gauntlet'], grow: 'B', icon: '🔥',
  stats: st(40, 29, 20, 28, 24, 17, 15, 18, 12, 7, 75, 50), weapons: ['smMartialFists'], home: 'battlefield',
  skill: ['smFlamingFists', 'Flaming Fists', 'His blows burn: every hit he lands has a 25% chance to Burn.'],
  abilities: ['smHadoken', 'smTatsumaki', 'smShoryuken', 'smFocusAttack', 'smShinryuken'],
  bio: 'Ryu\'s best friend and greatest rival, a rich American champion with a red gi and a flaming Shoryuken.' });
F({ id: 'cloud', name: 'Cloud', cls: 'SOLDIER Mercenary', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['sword'], grow: 'S', icon: '⚔',
  stats: st(45, 33, 20, 27, 24, 21, 17, 15, 18, 7, 70, 55), weapons: ['smBusterSword'], home: 'midgar',
  skill: ['smLimitBreak', 'Limit Break', 'Damage he takes and Limit Charge fill his Limit; at full, his next ability deals double and costs nothing.'],
  abilities: ['smBladeBeam', 'smCrossSlash', 'smClimhazzard', 'smLimitCharge', 'smOmnislash'],
  bio: 'A former SOLDIER, or so he says, with a sword as long as he is tall and a past that isn\'t quite his own.' });
F({ id: 'bayonetta', name: 'Bayonetta', cls: 'Umbra Witch', size: 1, rarity: 'm', race: 'smashDemon', move: 'f', wt: ['siege', 'magic', 'gauntlet'], grow: 'Q', icon: '🦋',
  stats: st(38, 20, 40, 32, 32, 13, 30, 20, 9, 9, 65, 110), weapons: ['smScarboroughFair', 'smLoveIsBlue'], home: 'battlefield',
  skill: ['smWitchTimeSkill', 'Witch Time', 'When she dodges an attack, the attacker is Slowed (Rooted) for a turn.'],
  abilities: ['smBulletClimax', 'smHeelSlide', 'smWitchTwist', 'smWitchTime', 'smInfernalClimax'],
  bio: 'An Umbra Witch woken from a five-hundred-year sleep, who shoots angels with the guns on her heels and summons demons with her hair.' });
F({ id: 'simon', name: 'Simon Belmont', cls: 'Vampire Hunter', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['lance', 'axe'], grow: 'S', icon: '✝',
  stats: st(44, 29, 20, 28, 13, 20, 25, 15, 16, 5, 65, 50), weapons: ['smVampireKiller'], home: 'draculasCastle',
  skill: ['smHolyArsenal', 'Holy Arsenal', '+50% damage against the undead and demons.'],
  abilities: ['smBelmontAxe', 'smBelmontCross', 'smBelmontUppercut', 'smHolyWater', 'smGrandCross'],
  bio: 'The Belmont who first stormed Dracula\'s Castle with the Vampire Killer whip, in 1691, and came out the other side.' });
F({ id: 'richter', name: 'Richter Belmont', cls: 'Vampire Hunter', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['lance', 'axe'], grow: 'S', icon: '✝',
  stats: st(42, 27, 24, 29, 15, 18, 27, 17, 14, 6, 65, 60), weapons: ['smRichtersVampireKiller'], home: 'draculasCastle',
  skill: ['smDivineHunter', 'Divine Hunter', 'His sacred attacks (Cross, Holy Water, Grand Cross) leave allies within 1 of the target Protected for a turn.'],
  abilities: ['smBelmontAxe', 'smBelmontCross', 'smBelmontUppercut', 'smHolyWater', 'smGrandCross'],
  bio: 'The Belmont of 1792, who rescued Annette from Dracula and later, briefly, became the very thing his family hunts.' });
F({ id: 'joker', name: 'Joker', cls: 'Phantom Thief', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['dagger', 'siege', 'magic'], grow: 'Q', icon: '🃏',
  stats: st(34, 18, 25, 30, 30, 10, 20, 25, 8, 9, 55, 75), weapons: ['smJokersKnife', 'smJokersGun'], home: 'mementos',
  skill: ['smRebellionGauge', 'Rebellion Gauge', 'Taking damage equal to 40% of his max HP (Rebel\'s Guard adds 20%) fills his Rebellion Gauge: Arsène can be summoned for 3 turns.'],
  abilities: ['smJokerGun', 'smEiha', 'smGrapplingHook', 'smRebelsGuard', 'smSummonArsene', 'smAllOutAttack'],
  bio: 'The leader of the Phantom Thieves of Hearts: a quiet transfer student by day, a masked thief of corrupt hearts by night.' });
F({ id: 'dqHero', name: 'Hero', cls: 'Magical Swordsman', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['sword', 'magic'], grow: 'S', icon: '🛡',
  stats: st(40, 25, 30, 20, 17, 20, 20, 30, 12, 6, 55, 100), weapons: ['smHerosSword'], home: 'battlefield',
  skill: ['smCommandSelectionSkill', 'Command Selection', 'Command Selection casts a spell drawn at random from his pool of twenty (Kaboom, Kacrackle Slash, Thwack, Heal, Oomph, Kamikazee…).'],
  abilities: ['smFrizz', 'smZap', 'smWoosh', 'smCommandSelection', 'smGigaslash'],
  bio: 'The Luminary, or the Erdrick of legend, or the Chosen of another age: four heroes of the Dragon Quest saga who share one entry and one sword arm.' });
F({ id: 'banjo', name: 'Banjo', cls: 'Adventuring Bear', size: 2, rarity: 'l', race: 'smashBeast', move: 'f', wt: ['gauntlet', 'natural'], grow: 'H', icon: '🐻',
  stats: st(48, 25, 5, 18, 13, 20, 12, 20, 20, 6, 60, 15), weapons: ['smBearPaws'], home: 'battlefield',
  skill: ['smBearAndBird', 'Bear and Bird', 'With Kazooie riding him (sharing his space) or beside him: +2 MOV, +5 Avoid, and his Egg Firing reaches 1 further.'],
  abilities: ['smEggFiring', 'smWonderwing', 'smShockSpringJump', 'smRearEgg', 'smMightyJinjonator'],
  bio: 'A honey bear from Spiral Mountain with a backpack and a bird in it. He doesn\'t say much. The bird says plenty.' });
F({ id: 'kazooie', name: 'Kazooie', cls: 'Avian Adventurer', size: 1, rarity: 'e', race: 'smashAvian', move: 'F', wt: ['natural'], grow: 'Q', icon: '🐦',
  stats: st(24, 15, 10, 24, 26, 6, 12, 18, 5, 9, 40, 30), weapons: ['smKazooieEggs'], home: 'battlefield',
  skill: ['smBreegullCompanion', 'Breegull Companion', 'Banjo next to her gets +2 MOV and +15% damage with ranged attacks.'],
  abilities: ['smEggFiring', 'smRearEgg', 'smMightyJinjonator'],
  bio: 'A red-crested breegull who lives in Banjo\'s backpack and insults everyone they meet, mostly in rhyme.' });
F({ id: 'terry', name: 'Terry Bogard', cls: 'Legendary Brawler', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['gauntlet'], grow: 'B', icon: '🧢',
  stats: st(44, 32, 15, 28, 22, 20, 14, 18, 14, 7, 80, 40), weapons: ['smMartialFists'], home: 'battlefield',
  skill: ['smGoMeter', 'GO Meter', 'Below 35% HP he unlocks Power Geyser and Buster Wolf.'],
  abilities: ['smPowerWave', 'smBurningKnuckle', 'smCrackShoot', 'smRisingTackle', 'smPowerDunk', 'smPowerGeyser', 'smBusterWolf', 'smTripleWolf'],
  bio: 'The Hungry Wolf of South Town, a street fighter in a red cap who has won the King of Fighters more times than he can remember. Okay!' });
F({ id: 'steve', name: 'Steve', cls: 'Crafting Adventurer', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['sword', 'axe', 'bow'], grow: 'B', icon: '⛏',
  stats: st(36, 20, 5, 25, 12, 15, 10, 22, 10, 5, 60, 15), weapons: ['smDiamondSword'], home: 'minecraftWorld',
  skill: ['smMiningAndCrafting', 'Mining and Crafting', 'Mines walls, mountains, forests and Mining Deposits for Ore, crafts with it, and builds Crafted Blocks.'],
  abilities: ['smMine', 'smCraft', 'smCreateBlock', 'smMinecart', 'smElytra', 'smTnt', 'smHouseOfBoom'],
  bio: 'A blocky adventurer who punches trees until they become tools and tools until they become castles. (Or Alex, or a Zombie, or an Enderman.)' });
F({ id: 'sephiroth', name: 'Sephiroth', cls: 'One-Winged Angel', size: 1, rarity: 'm', race: 'smashHuman', move: 'f', wt: ['sword', 'magic'], grow: 'S', icon: '🪽',
  stats: st(55, 38, 40, 35, 27, 20, 32, 8, 15, 8, 80, 120), weapons: ['smMasamune'], home: 'northernCave',
  skill: ['smOneWingedForm', 'One-Winged Form', 'Below 40% HP he can take his One-Winged form (flight and far higher stats) for the rest of the battle.'],
  abilities: ['smFlare', 'smShadowFlare', 'smBladeDash', 'smScintilla', 'smOneWingedAngel', 'smSupernova'],
  bio: 'The greatest SOLDIER of all, who learned he was made from an alien calamity and decided he would rather be a god.' });
F({ id: 'kazuya', name: 'Kazuya Mishima', cls: 'Devil Martial Artist', size: 1, rarity: 'm', race: 'smashHuman', move: 'f', wt: ['gauntlet'], grow: 'H', icon: '😈',
  stats: st(55, 42, 20, 32, 15, 28, 20, 8, 20, 6, 90, 55), weapons: ['smMartialFists'], home: 'battlefield',
  skill: ['smDevilGene', 'Devil Gene', 'Below 50% HP he can unleash the Devil Gene and become Devil Kazuya for the rest of the battle.'],
  abilities: ['smDevilBlaster', 'smDevilFist', 'smDevilWings', 'smHeavensDoor', 'smDevilGeneAwaken', 'smFinalBlaster'],
  bio: 'The head of the Mishima Zaibatsu, thrown off a cliff by his father as a child, who climbed back up with the Devil inside him.' });
F({ id: 'sora', name: 'Sora', cls: 'Keyblade Warrior', size: 1, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['sword', 'magic'], grow: 'S', icon: '🗝',
  stats: st(36, 22, 30, 28, 27, 12, 25, 30, 8, 9, 55, 85), weapons: ['smKingdomKey'], home: 'hollowBastion',
  skill: ['smLightOfTheHeart', 'Light of the Heart', 'His sacred (light) attacks give allies within 2 +3 STR and MAG for 2 turns.'],
  abilities: ['smFiraga', 'smThundaga', 'smBlizzaga', 'smSonicBlade', 'smAerialSweep', 'smCounterattack', 'smSealingTheKeyhole'],
  bio: 'A boy from the Destiny Islands chosen by the Keyblade, who has fought the Heartless across a hundred worlds with a duck and a dog.' });

// ───────── 13. Mii Fighters (generic: recruitable many times; the Fighting Mii Team) ─────────
F({ id: 'miiBrawler', name: 'Mii Brawler', cls: 'Custom Martial Artist', size: 1, rarity: 'u', race: 'smashHuman', move: 'f', wt: ['gauntlet'], grow: 'B', icon: '👊',
  stats: st(35, 23, 5, 20, 22, 15, 10, 15, 10, 7, 60, 15), weapons: ['smMartialFists'], home: 'battlefield',
  skill: ['smMiiCustom', 'Mii Customisation', 'A Mii fighter: four specials from its class pool, and any look you like.'],
  abilities: ['smShotPut', 'smFlashingMachPunch', 'smHelicopterKick', 'smHeadOnAssault', 'smOmegaBlitz'],
  bio: 'A Mii in a fighter\'s gi: anyone at all, with a mean Helicopter Kick.' });
F({ id: 'miiSwordfighter', name: 'Mii Swordfighter', cls: 'Custom Swordsman', size: 1, rarity: 'u', race: 'smashHuman', move: 'f', wt: ['sword'], grow: 'S', icon: '🗡',
  stats: st(35, 22, 10, 24, 18, 16, 12, 15, 10, 6, 55, 30), weapons: ['smBeamSword'], home: 'battlefield',
  skill: ['smMiiCustom', 'Mii Customisation', 'A Mii fighter: four specials from its class pool, and any look you like.'],
  abilities: ['smGaleStrike', 'smShurikenOfLight', 'smStoneScabbard', 'smPowerThrust', 'smFinalEdge'],
  bio: 'A Mii with a sword: anyone at all, with a Gale Strike.' });
F({ id: 'miiGunner', name: 'Mii Gunner', cls: 'Custom Marksman', size: 1, rarity: 'u', race: 'smashHuman', move: 'f', wt: ['siege'], grow: 'R', icon: '🔫',
  stats: st(32, 18, 18, 26, 15, 13, 15, 15, 10, 6, 45, 50), weapons: ['smRayGun'], home: 'battlefield',
  skill: ['smMiiCustom', 'Mii Customisation', 'A Mii fighter: four specials from its class pool, and any look you like.'],
  abilities: ['smChargeBlast', 'smGrenadeLaunch', 'smLunarLaunch', 'smEchoReflector', 'smFullBlast'],
  bio: 'A Mii with an arm cannon: anyone at all, with a Charge Blast.' });

// ───────── 14. Companions and transformations ─────────
const pik = (id: string, name: string, rarity: 'c' | 'u' | 'r', stats: Stats, weapon: string, ab: string, skillName: string, skillDesc: string, bio: string) =>
  F({ id, name, cls: 'Pikmin', size: 0, rarity, race: 'smashPlant', move: 'f', wt: ['natural'], grow: 'U', icon: '🌱', stats, weapons: [weapon], home: 'battlefield',
    skill: [`sm${id[0].toUpperCase()}${id.slice(1)}Skill`, skillName, `A Micro unit. ${skillDesc}`], abilities: [ab, 'mcHitchRide', 'mcInternalStrike'], bio });
pik('redPikmin', 'Red Pikmin', 'c', st(8, 8, 0, 8, 10, 2, 5, 8, 1, 5, 15, 0), 'smPikminRed', 'smPikminCharge', 'Fireproof', 'Immune to fire and burning; its attacks are fiery.',
  'A red Pikmin with a pointed nose: fireproof, and the hardest hitter of the common Pikmin.');
pik('yellowPikmin', 'Yellow Pikmin', 'c', st(8, 5, 8, 10, 12, 2, 6, 8, 1, 6, 15, 15), 'smPikminYellow', 'smPikminSpark', 'Shockproof', 'Immune to lightning and Shock; it can be thrown 1–3 spaces.',
  'A yellow Pikmin with big ears that conduct electricity: light, so it flies further when thrown.');
pik('bluePikmin', 'Blue Pikmin', 'c', st(9, 6, 5, 8, 10, 3, 5, 8, 1, 6, 15, 10), 'smPikminBlue', 'smPikminSplash', 'Waterproof', 'Swims (water costs it 1) and its attacks are watery.',
  'A blue Pikmin with gills, the only one that doesn\'t drown.');
pik('whitePikmin', 'White Pikmin', 'u', st(6, 4, 10, 12, 20, 1, 6, 10, 1, 8, 15, 15), 'smPikminWhite', 'smPikminPoison', 'Poisonous', 'Immune to poison; its attacks poison, and anything that defeats it is poisoned.',
  'A small, fast white Pikmin with red eyes that see buried things, and a body full of poison.');
pik('purplePikmin', 'Purple Pikmin', 'r', st(14, 15, 0, 7, 5, 8, 3, 6, 2, 3, 20, 0), 'smPikminPurple', 'smPikminSlam', 'Heavyweight', 'Its slam roots small foes in place for a turn.',
  'A stout, heavy purple Pikmin, worth ten of the others when it lands on something.');
F({ id: 'arsene', name: 'Arsène', cls: 'Persona', size: 2, rarity: 'l', race: 'smashDemon', move: 'F', wt: ['natural', 'magic'], grow: 'X', icon: '🎩',
  stats: st(70, 30, 38, 28, 25, 20, 28, 15, 22, 8, 60, 100), weapons: ['smArseneTalons'], home: 'mementos', extra: { formOf: 'joker' },
  skill: ['smPersona', 'Persona', 'Joker\'s rebellion given shape: +10% damage while Joker is on the field.'],
  abilities: ['smEigaon', 'smTetrakarn', 'smArseneWing'],
  bio: 'The Pillager of Twilight, Joker\'s first Persona: a gentleman thief in black wings and a top hat, born from the will to rebel.' });
F({ id: 'devilKazuya', name: 'Devil Kazuya', cls: 'Devil', size: 2, rarity: 'm', race: 'smashDemon', move: 'F', wt: ['gauntlet', 'magic'], grow: 'X', icon: '👿',
  stats: st(100, 48, 35, 32, 20, 35, 30, 8, 30, 8, 100, 90), weapons: ['smDevilLaser', 'smMartialFists'], home: 'battlefield', extra: { formOf: 'kazuya' },
  skill: ['smDevilForm', 'Devil Form', 'Flies; takes 20% less damage from light.'],
  abilities: ['smDevilBlaster', 'smDevilFist', 'smDevilWings', 'smHeavensDoor'],
  bio: 'Kazuya with the Devil Gene unleashed: purple skin, black wings, a laser eye in his forehead and no restraint left at all.' });
F({ id: 'superSonic', name: 'Super Sonic', cls: 'Super Form', size: 1, rarity: 'm', race: 'smashBeast', move: 'F', wt: ['natural'], grow: 'X', icon: '🌟',
  stats: st(55, 35, 30, 30, 70, 25, 30, 30, 8, 18, 100, 80), weapons: ['smSuperSpin'], home: 'greenHillZone', extra: { formOf: 'sonic' },
  skill: ['smInvulnerable', 'Super Form', 'Takes 50% less damage; after attacking he may move again.'],
  abilities: ['smHomingAttack', 'smSpinDash'],
  bio: 'Sonic, gold and glowing, with the seven Chaos Emeralds in him: faster than light and nearly untouchable, for a little while.' });
F({ id: 'oneWingedSephiroth', name: 'One-Winged Sephiroth', cls: 'One-Winged Angel', size: 1, rarity: 'm', race: 'smashHuman', move: 'F', wt: ['sword', 'magic'], grow: 'X', icon: '🪽',
  stats: st(75, 45, 48, 38, 38, 25, 40, 8, 18, 10, 90, 150), weapons: ['smMasamune'], home: 'northernCave', extra: { formOf: 'sephiroth' },
  skill: ['smOneWingedAngelForm', 'One Wing', 'Flies; his sword hits ignore 15% of DEF.'],
  abilities: ['smFlare', 'smShadowFlare', 'smBladeDash', 'smScintilla', 'smSupernova'],
  bio: 'Sephiroth with his single black wing spread: the form he takes when he means to finish things.' });
F({ id: 'megaLucario', name: 'Mega Lucario', cls: 'Mega Aura Warrior', size: 1, rarity: 'l', race: 'pokemon', move: 'f', wt: ['gauntlet', 'magic'], grow: 'X', icon: '🔷',
  stats: st(65, 38, 42, 32, 32, 24, 28, 15, 16, 9, 80, 100), weapons: ['smAuraPalmW'], home: 'pokemonStadium', extra: { formOf: 'lucario' },
  skill: ['smAura', 'Aura', 'Deals up to +40% damage as its HP drops (in proportion to the HP it has lost).'],
  abilities: ['smAuraSphere', 'smForcePalm', 'smExtremeSpeed', 'smDoubleTeam'],
  bio: 'Lucario mega-evolved, its aura so strong it bleeds out of it in black and red.' });
F({ id: 'megaCharizardX', name: 'Mega Charizard X', cls: 'Mega Dragon', size: 2, rarity: 'l', race: 'pokemon', move: 'F', wt: ['natural'], grow: 'X', icon: '💙',
  stats: st(100, 45, 35, 26, 27, 35, 25, 12, 35, 9, 90, 90), weapons: ['smBlueFlame', 'smKoopaClaws'], home: 'pokemonStadium', extra: { formOf: 'charizard' },
  skill: ['smToughClaws', 'Tough Claws', 'Dragon type: its melee hits deal +20%.'],
  abilities: ['smFlamethrower', 'smFlareBlitz', 'smFly'],
  bio: 'Charizard mega-evolved into a black dragon wreathed in blue fire.' });
F({ id: 'megaMewtwoY', name: 'Mega Mewtwo Y', cls: 'Mega Psychic', size: 1, rarity: 'm', race: 'pokemon', move: 'F', wt: ['magic'], grow: 'X', icon: '🧠',
  stats: st(70, 20, 60, 38, 40, 18, 45, 12, 10, 10, 50, 180), weapons: ['smPsychicBlast'], home: 'pokemonStadium', extra: { formOf: 'mewtwo' },
  skill: ['smPressure', 'Pressure', 'Foes within 3 pay 25% more MP for their abilities.'],
  abilities: ['smShadowBall', 'smConfusion', 'smTeleport', 'smDisable'],
  bio: 'Mewtwo mega-evolved: smaller, sleeker and far more dangerous.' });
F({ id: 'superPacMan', name: 'Super Pac-Man', cls: 'Super Arcade Form', size: 2, rarity: 'l', race: 'smashHuman', move: 'f', wt: ['natural'], grow: 'X', icon: '🟠',
  stats: st(65, 30, 20, 22, 35, 22, 20, 35, 22, 12, 80, 60), weapons: ['smSuperChomp'], home: 'battlefield', extra: { formOf: 'pacMan' },
  skill: ['smSuperPacSkill', 'Super Pellet', 'Takes 25% less damage.'],
  abilities: ['smBonusFruit', 'smPacJump'],
  bio: 'Pac-Man after a Super Pellet: enormous, caped and gulping everything in his path.' });
F({ id: 'giganticKirby', name: 'Gigantic Kirby', cls: 'Gigantic Copy Warrior', size: 3, rarity: 'l', race: 'dreamLander', move: 'f', wt: ['gauntlet', 'hammer'], grow: 'X', icon: '🎈',
  stats: st(95, 35, 30, 18, 12, 30, 25, 35, 35, 6, 75, 90), weapons: ['smGiganticSlam'], home: 'dreamLand', extra: { formOf: 'kirby' },
  skill: ['smGiganticInhale', 'Gigantic Inhale', 'Inhale reaches 1–2 spaces, and his slams splash onto foes beside the target.'],
  abilities: ['smInhale', 'smHammerFlip', 'smStone'],
  bio: 'Kirby blown up to the size of a castle: an original tactical adaptation, and a very large, very hungry problem.' });

// ───────── 15. Boss units ─────────
F({ id: 'masterHand', name: 'Master Hand', cls: 'Hand of Creation', size: 3, rarity: 'm', race: 'smashMaster', move: 'F', wt: ['natural', 'magic'], grow: 'X', icon: '✋',
  stats: st(150, 48, 35, 40, 25, 38, 35, 20, 40, 8, 130, 100), weapons: ['smMasterHandStrike'], home: 'battlefield',
  skill: ['smMasterOfTheBattlefield', 'Master of the Battlefield', 'Can\'t be pushed or pulled; flies over the field; his hits splash onto foes next to the target.'],
  abilities: ['smFingerGun', 'smHandSlam', 'smFingerWalk', 'smFlyingPunch', 'smCrushingGrip', 'smFingerLaser', 'smPlatformCreation', 'smMasterfulSweep', 'smBattlefieldCreator'],
  bio: 'The right hand of creation: a giant white glove that built the battlefield, and tests every fighter who steps onto it.' });
F({ id: 'crazyHand', name: 'Crazy Hand', cls: 'Hand of Destruction', size: 3, rarity: 'm', race: 'smashMaster', move: 'F', wt: ['natural', 'magic'], grow: 'X', icon: '🤚',
  stats: st(145, 52, 38, 25, 30, 35, 30, 30, 40, 8, 140, 110), weapons: ['smCrazyHandStrike'], home: 'battlefield',
  skill: ['smUnpredictableDestruction', 'Unpredictable Destruction', 'His hits (weapons and abilities) inflict a random harmful status 60% of the time.'],
  abilities: ['smCrawlingFingers', 'smFrenziedSlam', 'smBombScatter', 'smCrushingSeizure', 'smChaoticLaser', 'smViolentTremor', 'smSpatialDistortion', 'smTotalDisorder'],
  bio: 'The left hand of destruction: Master Hand\'s twitching, giggling counterpart, who wants to see the battlefield in pieces.' });
F({ id: 'gigaBowser', name: 'Giga Bowser', cls: 'Gigantic Koopa Tyrant', size: 5, rarity: 'm', race: 'smashKoopa', move: 'f', wt: ['natural'], grow: 'X', icon: '🦖',
  stats: st(220, 65, 30, 20, 10, 55, 25, 8, 60, 5, 180, 80), weapons: ['smGigaClaws', 'smFireBreathW'], home: 'subspaceGateway',
  skill: ['smGigaArmor', 'Giga Armor', 'Takes 40% less physical damage; immune to Fear and to being pushed; his claws splash onto foes beside the target.'],
  abilities: ['smGigaFlameBreath', 'smColossalClaw', 'smGigaBowserBomb', 'smWhirlingFortressGiga', 'smGiganticBite', 'smTyrantsRoar', 'smFrozenSmash', 'smGigaDestruction'],
  bio: 'Bowser at his most monstrous: a colossal, demonic Koopa tyrant, the shape the Subspace Army\'s darkness poured into him.' });
F({ id: 'tabuu', name: 'Tabuu', cls: 'Subspace Overlord', size: 3, rarity: 'm', race: 'smashMaster', move: 'F', wt: ['magic', 'natural'], grow: 'X', icon: '🦋',
  stats: st(175, 35, 60, 40, 40, 30, 50, 5, 25, 10, 90, 220), weapons: ['smSubspaceBladeW'], home: 'subspace',
  skill: ['smLordOfSubspace', 'Lord of Subspace', 'Flies over everything; Subspace Rifts don\'t hurt him; takes 30% less damage from foes standing on them; Dimensional Shift teleports him.'],
  abilities: ['smChainOfLight', 'smSubspaceBlade', 'smGoldenBracket', 'smEyeLaser', 'smDimensionalShift', 'smSubspaceImprisonment', 'smWingedBarrage', 'smOffWaves'],
  bio: 'The ruler of Subspace, a figure of blue light who chained Master Hand and turned the World of Trophies into a trophy collection.' });
F({ id: 'masterCore', name: 'Master Core', cls: 'Swarm Entity', size: 2, rarity: 'm', race: 'smashSwarm', move: 'f', wt: ['magic', 'natural'], grow: 'X', icon: '🌀',
  stats: st(120, 10, 55, 30, 15, 25, 45, 5, 15, 5, 50, 180), weapons: ['smCoreEnergy'], home: 'finalDestination',
  skill: ['smTheSwarm', 'The Swarm', 'Swarm Transformation changes form (Giant, Beast, Edges, Shadow, Fortress, Core), keeping level and progression; heals 5% a turn on Swarm Terrain.'],
  abilities: ['smSwarmTransformation', 'smCorePulse', 'smSwarmUnleashed'], extra: { artByGear: [] },
  bio: 'The thing that lives inside Master Hand: a black swarm of shadow that becomes a giant, a beast, a storm of swords, a fortress, and finally its own exposed heart.' });
const form = (id: string, name: string, cls: string, size: number, move: Move, stats: Stats, weapon: string, abilities: string[], bio: string) =>
  F({ id, name, cls, size, rarity: 'm', race: 'smashSwarm', move, wt: ['natural', 'magic'], grow: 'X', icon: '🌀', stats, weapons: [weapon], home: 'finalDestination',
    skill: ['smTheSwarm', 'The Swarm', ''], abilities: ['smSwarmTransformation', ...abilities], extra: { formOf: 'masterCore' }, bio });
form('masterGiant', 'Master Giant', 'Swarm Giant', 5, 'f', st(200, 60, 30, 25, 10, 45, 30, 5, 60, 5, 160, 100), 'smGiantFist', ['smGiantsCrush'],
  'Master Core as a colossal humanoid giant of swarm, crushing the stage with its fists.');
form('masterBeast', 'Master Beast', 'Swarm Beast', 4, 'f', st(175, 52, 25, 30, 35, 35, 25, 5, 45, 9, 150, 80), 'smBeastJaws', ['smBeastsRampage'],
  'Master Core as a jawed swarm beast, all teeth and pursuit.');
form('masterEdges', 'Master Edges', 'Swarm Blades', 3, 'F', st(135, 48, 40, 45, 30, 25, 35, 5, 25, 8, 120, 120), 'smSwarmBlades', ['smBladedTempest'],
  'Master Core as a storm of floating black swords.');
form('masterShadow', 'Master Shadow', 'Swarm Shadow', 1, 'f', st(60, 30, 30, 30, 25, 20, 25, 5, 15, 7, 80, 80), 'smCoreEnergy', ['smShadowReplication'],
  'Master Core as a shadow of one of your own: it copies a fighter\'s shape and strength (90% of their stats, at least 40 HP).');
form('masterFortress', 'Master Fortress', 'Living Fortress', 5, 'x', st(250, 20, 50, 20, 1, 60, 45, 5, 65, 0, 80, 200), 'smFortressMaw', ['smLivingFortress'],
  'Master Core as a stationary living fortress, a swarm head with a maw and a sword: its weak points are inside.');
F({ id: 'galeem', name: 'Galeem', cls: 'Lord of Light', size: 5, rarity: 'm', race: 'smashLight', move: 'F', wt: ['magic'], grow: 'X', icon: '☀',
  stats: st(240, 30, 75, 45, 30, 45, 65, 25, 55, 8, 100, 280), weapons: ['smLightOfGaleem'], home: 'worldOfLight', extra: { deity: true },
  skill: ['smWorldOfLight', 'World of Light', 'Immune to Blind; light attacks +20%; leaves Radiant Ground where it stands; foes it defeats may rise as its puppets; its puppets within 4 get +5 STR and MAG.'],
  abilities: ['smRadiantBeams', 'smWingsOfLight', 'smRadiantOrbs', 'smDivineCrossfire', 'smPuppetCreation', 'smSacredDomination', 'smLightRestoration', 'smWorldConsumedByLight', 'smEndOfEverything'],
  bio: 'A being of pure light, a sphere among white wings, who wiped out every fighter but one in a single blast and made puppets of the rest.' });
F({ id: 'dharkon', name: 'Dharkon', cls: 'Embodiment of Darkness', size: 5, rarity: 'm', race: 'smashDarkness', move: 'F', wt: ['magic'], grow: 'X', icon: '🌑',
  stats: st(250, 45, 70, 40, 25, 50, 60, 10, 55, 8, 120, 260), weapons: ['smDarknessOfDharkon'], home: 'worldOfDarkness', extra: { deity: true },
  skill: ['smWorldOfDarkness', 'World of Darkness', 'Immune to Curse; darkness attacks +20%; leaves Abyssal Ground where it stands; foes it defeats may rise as its puppets; foes within 3 have −5 RES.'],
  abilities: ['smAbyssalTendrils', 'smDarkEyeBeam', 'smDimensionalTear', 'smShadowOrbs', 'smDarkPuppetCreation', 'smAbyssalGrasp', 'smConsumptionOfLight', 'smWorldConsumedByDarkness', 'smEndOfEverything'],
  bio: 'The darkness opposite Galeem: a tangle of black tendrils around a single eye, at war with the light for the right to consume everything.' });

export const SMASH_IDS = TEMPLATES.map((t) => t.id);
/** Transformation and form units (formOf): they share progression with their character. */
export const SMASH_FORMS = TEMPLATES.filter((t) => t.formOf).map((t) => t.id);
/** The bosses and their forms (recruited by beating them; their commanders unlock for good). */
export const SMASH_BOSSES = ['masterHand', 'crazyHand', 'gigaBowser', 'tabuu', 'masterCore', 'galeem', 'dharkon'];
export const MASTER_CORE_FORMS = ['masterCore', 'masterGiant', 'masterBeast', 'masterEdges', 'masterShadow', 'masterFortress'];
export const PIKMIN = ['redPikmin', 'yellowPikmin', 'bluePikmin', 'whitePikmin', 'purplePikmin'];
export const POKEMON = TEMPLATES.filter((t) => t.race === 'pokemon').map((t) => t.id);

/** Each franchise's fighters (factions, recruitment and region rivals). */
export const FRANCHISE: Record<string, string[]> = {
  mario: ['mario', 'luigi', 'peach', 'daisy', 'bowser', 'drMario', 'rosalina', 'bowserJr', 'piranhaPlant', 'yoshi', 'wario'],
  kong: ['donkeyKong', 'diddyKong', 'kingKRool'],
  metroid: ['samus', 'darkSamus', 'zeroSuitSamus', 'ridley'],
  kirby: ['kirby', 'metaKnight', 'kingDedede'],
  starFox: ['fox', 'falco', 'wolf'],
  pokemon: ['pikachu', 'jigglypuff', 'pichu', 'mewtwo', 'pokemonTrainer', 'squirtle', 'ivysaur', 'charizard', 'lucario', 'greninja', 'incineroar'],
  fireEmblem: ['marth', 'lucina', 'roy', 'chrom', 'ike', 'robin', 'corrin', 'byleth'],
  kidIcarus: ['pit', 'darkPit'],
  mother: ['ness', 'lucas'],
  xenoblade: ['shulk', 'pyra', 'mythra'],
  nintendo: ['villager', 'isabelle', 'captainFalcon', 'popo', 'nana', 'mrGameAndWatch', 'olimar', 'rob', 'wiiFitTrainer', 'littleMac', 'duckHuntDog', 'inkling', 'minMin'],
  thirdParty: ['snake', 'sonic', 'megaMan', 'pacMan', 'ryu', 'ken', 'cloud', 'bayonetta', 'simon', 'richter', 'joker', 'dqHero', 'banjo', 'terry', 'steve', 'kazuya', 'sora'],
  mii: ['miiBrawler', 'miiSwordfighter', 'miiGunner'],
};
void classIcon;
