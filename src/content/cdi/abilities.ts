import type { AbilityDef, WildAbilitySpec } from '../../engine/types';

type X = Partial<AbilityDef>;
const ab = (d: Omit<AbilityDef, 'implemented'>): AbilityDef => ({ implemented: true, ...d });
/** A personal ability with a data-driven effect (engine/wild.ts castWild, which any pack can use). */
const p = (id: string, name: string, mp: number, desc: string, templates: string[], wild: WildAbilitySpec, extra: X = {}): AbilityDef =>
  ab({ id, name, kind: 'personal', mp, desc, wild, grantedBy: templates.length ? { templates } : undefined, ...extra });
/** A personal ability with a special effect (engine/cdi.ts castCdi). */
const q = (id: string, name: string, mp: number, desc: string, templates: string[], extra: X = {}): AbilityDef =>
  ab({ id, name, kind: 'personal', mp, desc, grantedBy: templates.length ? { templates } : undefined, ...extra });
const sta = (n: number): X => ({ sta: n, mp: 0 });
const once: X = { oncePerBattle: true };

/** How each special ability is aimed: a foe or ally in range, a space in range, or the caster. */
export type CdAim = { target: 'foe' | 'ally' | 'tile' | 'self'; range?: [number, number]; open?: boolean };
export const CDI_AIM: Record<string, CdAim> = {
  bombTossCDI: { target: 'tile', range: [1, 3] }, heroicLeap: { target: 'tile', range: [2, 3], open: true }, dinnerTime: { target: 'self' },
  dinnerFeast: { target: 'self' }, kingsCommand: { target: 'ally', range: [1, 1] }, lampOilCDI: { target: 'tile', range: [1, 2] },
  ropeToss: { target: 'ally', range: [2, 4] }, bombSale: { target: 'ally', range: [0, 1] }, emergencySupplies: { target: 'ally', range: [0, 1] },
  carpetTransport: { target: 'tile', range: [2, 5], open: true }, boneSummoning: { target: 'self' }, undeadRestoration: { target: 'self' },
  swallowCDI: { target: 'foe', range: [1, 1] }, ravenousCharge: { target: 'tile', range: [2, 3], open: true }, armoredChargeCDI: { target: 'tile', range: [2, 3], open: true },
  illusionCDI: { target: 'self' }, darkTeleportCDI: { target: 'tile', range: [2, 5], open: true }, thePitCDI: { target: 'foe', range: [1, 3] },
  falseRetreat: { target: 'tile', range: [1, 3], open: true },
};

const GANON = ['ganonCDI'];
const GORONU = ['goronu', 'goronuBoss'];
const HECTAN = ['hectan', 'hectanBoss'];
const ONKLED = ['dukeOnkled', 'onkledBoss'];

/** Sword projectiles (the Classic Heroes group and the DiC Link's command). */
export const CDI_SWORD_BEAMS = ['swordBeamCDI'];
/** Sacred abilities (the Wand of Gamelon, CD-i Zelda's command). */
export const CDI_SACRED = ['wandStrike', 'sacredLight', 'bookOfGamelonSeal', 'protectiveMagic', 'royalBlessing'];
/** Summoning abilities (Evil Incarnate). */
export const CDI_SUMMONS = ['boneSummoning'];

export const ABILITIES: AbilityDef[] = [
  // ── Link ──
  p('swordBeamCDI', 'Sword Beam', 5, 'A beam from the Smart Sword at a foe within 2–4 (weapon + STR + 2).', ['linkCDI'],
    { target: 'foe', range: [2, 4], dmg: { stat: 'str', base: 2, weapon: true } }, { cooldown: 1 }),
  q('bombTossCDI', 'Bomb Toss', 0, 'Throw a bomb from your pack at a space within 3: every foe within 1 of it takes STR + 6 fire (uses one Bomb).', ['linkCDI'], { ...sta(5), cooldown: 1 }),
  q('heroicLeap', 'Heroic Leap', 0, 'Jump over obstacles to an open space 2–3 away. Doesn\'t use your action.', ['linkCDI'], { ...sta(4), cooldown: 2, freeAction: true }),
  q('dinnerTime', 'Dinner Time', 0, 'Eat the first food or healing item in your pack at double effect.', ['linkCDI'], { ...sta(8), cooldown: 3 }),
  // ── Zelda ──
  p('royalSlash', 'Royal Slash', 0, 'A quick slash at an adjacent foe (STR + 5).', ['zeldaCDI'], { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 5 } }, { ...sta(4), cooldown: 1 }),
  p('wandStrike', 'Wand Strike', 6, 'A bolt from the wand at a foe within 3 (MAG + 4 light vs RES).', ['zeldaCDI'],
    { target: 'foe', range: [1, 3], dmg: { stat: 'mag', base: 4, vs: 'res', element: 'light' }, tags: ['sacred'] }),
  p('sacredLight', 'Sacred Light', 10, 'Sacred light bursts around her: every foe within 2 takes MAG + 3 light vs RES (undead and demons take 50% more).', ['zeldaCDI'],
    { target: 'foes', radius: 2, dmg: { stat: 'mag', base: 3, vs: 'res', element: 'light', sacred: true }, tags: ['sacred'] }, { cooldown: 2 }),
  p('bookOfGamelonSeal', 'Book of Gamelon', 20, 'Read from the holy book: seals a foe within 3\'s special abilities (Silenced for 3 turns).', ['zeldaCDI'],
    { target: 'foe', range: [1, 3], status: { kind: 'silence', turns: 3 }, tags: ['sacred'] }, { cooldown: 4 }),
  // ── King Harkinian ──
  p('royalSwordCDI', 'Royal Sword', 0, 'A heavy royal blow on an adjacent foe (weapon + STR + 4).', ['kingHarkinian'],
    { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 4, weapon: true } }, { ...sta(5), cooldown: 1 }),
  p('royalDecreeCDI', 'Royal Decree', 0, '"By royal decree!" You and allies within 2 get +3 DEF for 2 turns.', ['kingHarkinian'],
    { target: 'allies', radius: 2, buff: { id: 'royalDecreeCDI', name: 'Royal Decree', turns: 2, stats: { def: 3 } } }, { ...sta(6), cooldown: 3 }),
  q('dinnerFeast', 'Dinner Feast', 0, '"Dinner!" You and allies within 2 recover 20% HP and 10 STA.', ['kingHarkinian'], { ...sta(10), cooldown: 4 }),
  q('kingsCommand', "King's Command", 0, 'An adjacent ally who has already acted can move and act again this turn.', ['kingHarkinian'], { ...sta(8), cooldown: 4 }),
  // ── Morshu ──
  q('lampOilCDI', 'Lamp Oil', 0, 'Splash lamp oil on a space within 2 and light it: the ground burns (foes standing there catch fire).', ['morshu'], { ...sta(3), cooldown: 1 }),
  q('ropeToss', 'Rope Toss', 0, 'Throw a rope to an ally 2–4 away and pull them across to you.', ['morshu'], { ...sta(4), cooldown: 2 }),
  q('bombSale', 'Bomb Sale', 0, 'Hand Bombs (×3) from your merchant stock to an adjacent ally (or yourself). Paid for after the battle: ₹30.', ['morshu'], { ...sta(5), cooldown: 2 }),
  q('emergencySupplies', 'Emergency Supplies', 0, 'Hand a compatible consumable (a Red Potion, or Lantern Oil and Rope if they have one) to an adjacent ally (or yourself). Paid for after the battle: ₹40.', ['morshu'],
    { ...sta(8), cooldown: 3 }),
  p('creditRefused', 'Credit Refused', 0, '"Sorry, Link. I can\'t give credit." For 3 turns enemies can\'t steal from you, and you have +3 DEF.', ['morshu'],
    { target: 'self', buff: { id: 'cdiCreditRefused', name: 'Credit Refused', turns: 3, stats: { def: 3 } } }, { ...sta(5), cooldown: 4 }),
  // ── Gwonam ──
  p('magicBlastCDI', 'Magic Blast', 5, 'A blast of rhyming magic at a foe within 3 (MAG + 4 vs RES).', ['gwonam'], { target: 'foe', range: [1, 3], dmg: { stat: 'mag', base: 4, vs: 'res' } }),
  q('carpetTransport', 'Carpet Transport', 6, 'Fly to an open space 2–5 away on the magic carpet; one adjacent size-1 ally rides along and lands beside you.', ['gwonam'], { cooldown: 2 }),
  p('propheticVision', 'Prophetic Vision', 10, 'A vision of what hides: reveals hidden enemies and traps within 8.', ['gwonam'], { target: 'allies', radius: 0, reveal: 8 }, { cooldown: 3 }),
  p('sorcerersWind', "Sorcerer's Wind", 12, 'A whirlwind: every foe within 1 takes MAG + 2 wind vs RES and is knocked back 2 spaces.', ['gwonam'],
    { target: 'foes', radius: 1, dmg: { stat: 'mag', base: 2, vs: 'res' }, push: 2, tags: ['wind'] }, { cooldown: 3 }),
  // ── Impa ──
  p('protectiveMagic', 'Protective Magic', 8, 'An ally within 3 (or you) gets +4 DEF and +4 RES for 2 turns.', ['impaCDI'],
    { target: 'ally', range: [0, 3], buff: { id: 'protectiveMagicCDI', name: 'Protective Magic', turns: 2, stats: { def: 4, res: 4 } }, tags: ['sacred'] }, { cooldown: 2 }),
  p('healingTouch', 'Healing Touch', 6, 'An adjacent ally (or you) recovers MAG + 8 HP.', ['impaCDI'], { target: 'ally', range: [0, 1], heal: { base: 8, stat: 'mag' } }, { cooldown: 1 }),
  p('ancientKnowledge', 'Ancient Knowledge', 5, 'Reveals a foe within 5\'s weaknesses: Exposed for 2 turns.', ['impaCDI'], { target: 'foe', range: [1, 5], status: { kind: 'exposed', turns: 2 } }, { cooldown: 2 }),
  p('royalBlessing', 'Royal Blessing', 12, 'An ally within 2 (or you) gets +6 LCK and +6 RES for 3 turns.', ['impaCDI'],
    { target: 'ally', range: [0, 2], buff: { id: 'royalBlessingCDI', name: 'Royal Blessing', turns: 3, stats: { lck: 6, res: 6 } }, tags: ['sacred'] }, { cooldown: 3 }),
  // ── Duke Onkled ──
  p('nobleSwordStrike', 'Noble Sword', 0, 'A fencer\'s thrust at an adjacent foe (weapon + STR + 3).', ONKLED, { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 3, weapon: true } }, { ...sta(4), cooldown: 1 }),
  p('underhandedStrike', 'Underhanded Strike', 0, 'A blow below the belt: an adjacent foe takes STR + 5, ignoring 30% of its DEF.', ONKLED,
    { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 5, pierce: 0.3 } }, { ...sta(6), cooldown: 2 }),
  q('falseRetreat', 'False Retreat', 0, 'Grovel and back away to an open space within 3: +20 Avoid until your next turn. Doesn\'t use your action.', ONKLED, { ...sta(5), cooldown: 3, freeAction: true }),
  p('betrayal', 'Betrayal', 0, '"I\'m sorry I failed you, my lord." A foe within 2 has −5 DEF and −3 SKL (morale broken) for 3 turns.', ONKLED,
    { target: 'foe', range: [1, 2], buff: { id: 'cdiBetrayal', name: 'Betrayed', turns: 3, stats: { def: -5, skl: -3 } } }, { ...sta(10), cooldown: 4 }),
  // ── Ganon ──
  p('darkEnergyCDI', 'Dark Energy', 8, 'Dark energy at a foe within 4 (MAG + 5 dark vs RES).', GANON, { target: 'foe', range: [1, 4], dmg: { stat: 'mag', base: 5, vs: 'res', element: 'dark' } }),
  p('demonicGrasp', 'Demonic Grasp', 0, 'Seize a foe within 2: STR + 4 and Rooted for a turn.', GANON,
    { target: 'foe', range: [1, 2], dmg: { stat: 'str', base: 4 }, status: { kind: 'root', turns: 1 } }, { ...sta(6), cooldown: 2 }),
  p('darkImprisonment', 'Dark Imprisonment', 15, 'Bind a foe within 3 in darkness: Stunned for a turn.', GANON, { target: 'foe', range: [1, 3], status: { kind: 'stun', turns: 1 } }, { cooldown: 4 }),
  p('corruptingMagic', 'Corrupting Magic', 12, 'Every foe within 2 has −3 STR, MAG and DEF for 2 turns.', GANON,
    { target: 'foes', radius: 2, buff: { id: 'corruptingMagic', name: 'Corrupted', turns: 2, stats: { str: -3, mag: -3, def: -3 } } }, { cooldown: 3 }),
  q('thePitCDI', 'The Pit', 25, 'Cast a weakened foe within 3 (at half HP or less, smaller than you, not a boss or commander) into the Pit: it leaves the battle for 3 turns. Once per battle.', GANON, once),
  // ── Glutko ──
  p('crushingBite', 'Crushing Bite', 0, 'A bite on an adjacent foe (STR + 6 vs DEF).', ['glutko'], { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 6 } }, { ...sta(6), cooldown: 1 }),
  q('swallowCDI', 'Swallow', 0, 'Swallow an adjacent size-1 foe at a third of its HP or less (not a boss or commander): it is gone, and you heal 20%.', ['glutko'], { ...sta(10), cooldown: 3 }),
  p('bellySlam', 'Belly Slam', 0, 'Every foe next to you takes STR + 2 (Stun 25%).', ['glutko'], { target: 'foes', radius: 1, dmg: { stat: 'str', base: 2 }, status: { kind: 'stun', turns: 1, chance: 25 } }, { ...sta(8), cooldown: 2 }),
  q('ravenousCharge', 'Ravenous Charge', 0, 'Charge to an open space 2–3 away: every foe next to where you land takes STR + 3.', ['glutko'], { ...sta(10), cooldown: 3 }),
  // ── Goronu ──
  q('boneSummoning', 'Bone Summoning', 12, 'Raise a Stalfos next to you; it fights for you for 3 turns.', GORONU, { cooldown: 3 }),
  p('necroticBolt', 'Necrotic Bolt', 6, 'A bolt of grave-cold at a foe within 3 (MAG + 4 dark vs RES).', GORONU, { target: 'foe', range: [1, 3], dmg: { stat: 'mag', base: 4, vs: 'res', element: 'dark' } }),
  q('undeadRestoration', 'Undead Restoration', 10, 'Undead allies within 3 recover 30% HP (others 10%).', GORONU, { cooldown: 3 }),
  p('curseCDI', 'Curse', 8, 'Curse a foe within 3 (Cursed for 3 turns).', GORONU, { target: 'foe', range: [1, 3], status: { kind: 'curse', turns: 3 } }, { cooldown: 2 }),
  // ── Militron ──
  q('armoredChargeCDI', 'Armored Charge', 0, 'Charge to an open space 2–3 away: every foe next to where you land takes STR + 4 and is knocked back.', ['militron'], { ...sta(10), cooldown: 3 }),
  p('heavyStrike', 'Heavy Strike', 0, 'A crushing blow on an adjacent foe (weapon + STR + 5).', ['militron'], { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 5, weapon: true } }, { ...sta(8), cooldown: 2 }),
  p('burningBlade', 'Burning Blade', 0, 'A flaming cut on an adjacent foe (STR + 4 fire; Burn 40%).', ['militron'],
    { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 4, element: 'fire' }, status: { kind: 'burn', turns: 2, chance: 40 }, tags: ['fire'] }, { ...sta(6), cooldown: 1 }),
  p('ironDefense', 'Iron Defense', 0, '+6 DEF and +3 RES for 2 turns.', ['militron'], { target: 'self', buff: { id: 'ironDefense', name: 'Iron Defense', turns: 2, stats: { def: 6, res: 3 } } }, { ...sta(6), cooldown: 3 }),
  // ── Hectan ──
  p('magicalProjectile', 'Magical Projectile', 5, 'A phantom bolt at a foe within 4 (MAG + 4 vs RES).', HECTAN, { target: 'foe', range: [1, 4], dmg: { stat: 'mag', base: 4, vs: 'res' } }),
  q('illusionCDI', 'Illusion', 10, 'Conjure a fresh illusion: the next successful attack on you strikes it instead. Once per battle.', HECTAN, once),
  q('darkTeleportCDI', 'Dark Teleport', 6, 'Vanish and reappear on an open space 2–5 away.', HECTAN, { cooldown: 2 }),
  p('arcaneExplosion', 'Arcane Explosion', 14, 'Every foe within 2 takes MAG + 4 vs RES.', HECTAN, { target: 'foes', radius: 2, dmg: { stat: 'mag', base: 4, vs: 'res' } }, { cooldown: 3 }),
  // ── Omfak ──
  p('guardianStrike', 'Guardian Strike', 0, 'A raking blow on an adjacent foe (STR + 5 vs DEF).', ['omfak'], { target: 'foe', range: [1, 1], dmg: { stat: 'str', base: 5 } }, { ...sta(5), cooldown: 1 }),
  p('magicalBarrageCDI', 'Magical Barrage', 10, 'Three bolts at a foe within 4 (half MAG + 2 each).', ['omfak'], { target: 'foe', range: [1, 4], dmg: { stat: 'mag', base: 2, vs: 'res', hits: 3 } }, { cooldown: 2 }),
  p('shrineBarrier', 'Shrine Barrier', 12, 'You and allies next to you get a barrier that absorbs 10 damage.', ['omfak'], { target: 'allies', radius: 1, shield: 10, tags: ['sacred'] }, { cooldown: 3 }),
  p('darkPulse', 'Dark Pulse', 10, 'Every foe within 2 takes MAG + 3 dark vs RES.', ['omfak'], { target: 'foes', radius: 2, dmg: { stat: 'mag', base: 3, vs: 'res', element: 'dark' } }, { cooldown: 2 }),
];

/** Abilities the villains aim on their own (engine/cdi.ts cdEnemyCast). */
export const CDI_ENEMY_CASTS = ['thePitCDI', 'corruptingMagic', 'darkImprisonment', 'darkEnergyCDI', 'demonicGrasp', 'boneSummoning', 'undeadRestoration', 'necroticBolt', 'curseCDI',
  'swallowCDI', 'bellySlam', 'crushingBite', 'armoredChargeCDI', 'ironDefense', 'burningBlade', 'heavyStrike', 'arcaneExplosion', 'magicalProjectile', 'shrineBarrier', 'darkPulse',
  'magicalBarrageCDI', 'guardianStrike', 'betrayal', 'underhandedStrike', 'nobleSwordStrike'];
