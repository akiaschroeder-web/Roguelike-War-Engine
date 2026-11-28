import type { AbilityDef, WildAbilitySpec } from '../../engine/types';

// The Smash pack's abilities (docs/smash-pack-spec.md sections 15, 17, 18 and 21). Signature abilities are simple
// data-driven effects (engine/wild.ts castWild); the few that need more (transformations, summons, copying, the
// Monado Arts' exclusivity, Command Selection, Steve's mining and crafting, Master Core's forms) are specials in
// engine/smash.ts castSmash, aimed by SMASH_AIM. Costs, ranges and damage are my proposals (the spec gives the
// bosses' costs only). Final Smashes use the deity ultimate framework (once per battle, never refreshed) and need a
// full Final Smash gauge (engine/smash.ts).

type X = Partial<AbilityDef>;
type Cost = { mp?: number; sta?: number };
const m = (n: number): Cost => ({ mp: n });
const s = (n: number): Cost => ({ sta: n });
const ab = (d: Omit<AbilityDef, 'implemented'>): AbilityDef => ({ implemented: true, ...d });

const span = (r?: [number, number]) => (!r ? '' : r[0] === r[1] ? `${r[0]}` : `${r[0]}–${r[1]}`);
/** A plain-language summary of a data-driven effect. */
export function say(w: WildAbilitySpec): string {
  const rad = w.radius ?? 0;
  const area = rad ? `a ${2 * rad + 1}×${2 * rad + 1} area` : 'a space';
  const where = w.target === 'foe' ? `a foe ${span(w.range)} away${rad ? ` and foes within ${rad} of it` : ''}`
    : w.target === 'foes' ? `every foe within ${rad || 1}`
    : w.target === 'tile' ? `${area} ${span(w.range)} away`
    : w.target === 'ally' ? (w.range?.[0] === 0 ? `an ally within ${w.range[1]} (or self)` : `an ally ${span(w.range)} away`)
    : w.target === 'allies' ? `allies within ${rad || 1} (and self)` : 'self';
  const out: string[] = [];
  if (w.dmg) {
    const d = w.dmg;
    out.push(`${d.stat.toUpperCase()}${d.weapon ? ' + weapon' : ''} + ${d.base}${(d.hits ?? 1) > 1 ? `, ${d.hits} hits,` : ''} to ${where}${d.vs === 'res' ? ' (vs RES)' : ''}`
      + `${d.element ? `, ${d.element}` : ''}${d.sacred ? ', sacred' : ''}${d.pierce ? `, ignoring ${Math.round(d.pierce * 100)}% of DEF/RES` : ''}`);
  } else if (w.target !== 'self' || (!w.buff && !w.heal && !w.shield)) out.push(`Targets ${where}`);
  if (w.status) out.push(`${w.status.chance && w.status.chance < 100 ? `${w.status.chance}%: ` : ''}${w.status.kind} for ${w.status.turns} turn${w.status.turns > 1 ? 's' : ''}`);
  if (w.heal) out.push(`heals ${w.heal.pct ? `${Math.round(w.heal.pct * 100)}% of max HP` : ''}${w.heal.base ? `${w.heal.pct ? ' + ' : ''}${w.heal.base}` : ''}${w.heal.stat ? ' + MAG' : ''}${w.target === 'self' ? '' : ''}`);
  if (w.buff) out.push(`${w.target === 'foe' || w.target === 'foes' ? 'the foe gets' : w.target === 'self' ? 'gives itself' : 'gives'} ${w.buff.barrier ? 'a barrier' : Object.entries(w.buff.stats ?? {}).map(([k, v]) => `${v! > 0 ? '+' : ''}${v} ${k.toUpperCase()}`).join(', ')} for ${w.buff.turns} turn${w.buff.turns > 1 ? 's' : ''}`);
  if (w.shield) out.push(`a ${w.shield}-point barrier`);
  if (w.cleanse) out.push('cures harmful statuses');
  if (w.push) out.push(`knocks back ${w.push}`);
  if (w.pull) out.push(`pulls in ${w.pull}`);
  if (w.terrain) out.push(`leaves ${w.terrain.replace(/([A-Z])/g, ' $1').toLowerCase()} for ${w.terrainTurns ?? 2} turns`);
  if (w.move) out.push(w.target === 'tile' ? 'moves there' : 'dashes beside the target');
  if (w.belowHp) out.push(`only below ${Math.round(w.belowHp * 100)}% HP`);
  const t = out.join('; ');
  return t ? t[0].toUpperCase() + t.slice(1) : '';
}

/** A signature ability (data-driven). */
const A = (id: string, name: string, cost: Cost, flavor: string, wild: WildAbilitySpec, extra: X = {}): AbilityDef =>
  ab({ id, name, kind: 'personal', mp: cost.mp ?? 0, ...(cost.sta ? { sta: cost.sta } : {}), desc: `${flavor} ${say(wild)}.`, wild, ...extra });
/** A special ability (engine/smash.ts castSmash). */
const Q = (id: string, name: string, cost: Cost, desc: string, extra: X = {}): AbilityDef =>
  ab({ id, name, kind: 'personal', mp: cost.mp ?? 0, ...(cost.sta ? { sta: cost.sta } : {}), desc, ...extra });
/** A Final Smash: needs a full gauge, once per battle (the ultimate framework). */
const FS = (id: string, name: string, flavor: string, wild: WildAbilitySpec): AbilityDef =>
  ab({ id, name, kind: 'personal', mp: 0, desc: `Final Smash: ${flavor} ${say(wild)}. Needs a full Final Smash gauge; once per battle.`, wild, ultimate: true, oncePerBattle: true });
/** A boss ultimate (once per battle). */
const ULT = (id: string, name: string, cost: Cost, flavor: string, wild?: WildAbilitySpec): AbilityDef =>
  ab({ id, name, kind: 'personal', mp: cost.mp ?? 0, ...(cost.sta ? { sta: cost.sta } : {}), desc: `${flavor}${wild ? ` ${say(wild)}.` : ''} Ultimate: once per battle.`, ...(wild ? { wild } : {}), ultimate: true, oncePerBattle: true });

// Spec shorthands
const shot = (stat: 'str' | 'mag' | 'skl', base: number, lo: number, hi: number, more: Partial<WildAbilitySpec> = {}, dmg: Partial<NonNullable<WildAbilitySpec['dmg']>> = {}): WildAbilitySpec =>
  ({ target: 'foe', range: [lo, hi], dmg: { stat, base, vs: stat === 'mag' ? 'res' : 'def', ...dmg }, ...more });
const hit = (base: number, lo = 1, hi = 1, more: Partial<WildAbilitySpec> = {}, dmg: Partial<NonNullable<WildAbilitySpec['dmg']>> = {}): WildAbilitySpec =>
  ({ target: 'foe', range: [lo, hi], dmg: { stat: 'str', base, weapon: true, ...dmg }, ...more });
const ring = (stat: 'str' | 'mag' | 'skl', base: number, radius: number, more: Partial<WildAbilitySpec> = {}, dmg: Partial<NonNullable<WildAbilitySpec['dmg']>> = {}): WildAbilitySpec =>
  ({ target: 'foes', radius, dmg: { stat, base, vs: stat === 'mag' ? 'res' : 'def', ...dmg }, ...more });
const blast = (stat: 'str' | 'mag' | 'skl', base: number, lo: number, hi: number, radius: number, more: Partial<WildAbilitySpec> = {}, dmg: Partial<NonNullable<WildAbilitySpec['dmg']>> = {}): WildAbilitySpec =>
  ({ target: 'tile', range: [lo, hi], radius, dmg: { stat, base, vs: stat === 'mag' ? 'res' : 'def', ...dmg }, ...more });
const self = (id: string, name: string, turns: number, stats: Record<string, number>, more: Partial<WildAbilitySpec> = {}): WildAbilitySpec =>
  ({ target: 'self', buff: { id, name, turns, stats }, ...more });
const ally = (id: string, name: string, turns: number, stats: Record<string, number>, hi: number, more: Partial<WildAbilitySpec> = {}): WildAbilitySpec =>
  ({ target: 'ally', range: [0, hi], buff: { id, name, turns, stats }, ...more });
const st = (kind: NonNullable<WildAbilitySpec['status']>['kind'], turns: number, chance?: number) => ({ status: { kind, turns, ...(chance ? { chance } : {}) } });
const cd = (n: number): X => ({ cooldown: n });

/** Special abilities: how each is aimed. */
export interface SmAim { target: 'self' | 'foe' | 'ally' | 'tile' | 'any'; range?: [number, number]; radius?: number; open?: boolean }
export const SMASH_AIM: Record<string, SmAim> = {
  smInhale: { target: 'foe', range: [1, 1] }, smSuperInflate: { target: 'self' }, smShedSuit: { target: 'self' }, smSuitUp: { target: 'self' },
  smMegaEvolveX: { target: 'self' }, smAegisSwap: { target: 'self' }, smOneWingedAngel: { target: 'self' }, smDevilGeneAwaken: { target: 'self' },
  smPokemonSwitch: { target: 'self' }, smPikminPluck: { target: 'self' }, smCallLuma: { target: 'self' }, smSummonArsene: { target: 'self' },
  smCommandSelection: { target: 'self' }, smMine: { target: 'tile', range: [1, 1] }, smCraft: { target: 'self' },
  smSwarmTransformation: { target: 'self' }, smShadowReplication: { target: 'any', range: [1, 6] },
  smPuppetCreation: { target: 'any', range: [1, 6] }, smDarkPuppetCreation: { target: 'any', range: [1, 6] },
  smEndOfEverything: { target: 'self' }, smConsumptionOfLight: { target: 'self' }, smDimensionalShift: { target: 'tile', range: [2, 8], open: true },
  smSwarmUnleashed: { target: 'self' },
  // Transforming Final Smashes
  smGigaBowserPunch: { target: 'self' }, smSuperSonicFS: { target: 'self' }, smAuraStorm: { target: 'self' }, smPsystrike: { target: 'self' }, smSuperPacManFS: { target: 'self' },
};
/** Transformations (the Sacred Seal and similar effects stop them). */
export const SMASH_TRANSFORMS = ['smSuperInflate', 'smShedSuit', 'smSuitUp', 'smMegaEvolveX', 'smAegisSwap', 'smOneWingedAngel', 'smDevilGeneAwaken', 'smSwarmTransformation',
  'smShadowReplication', 'smGigaBowserPunch', 'smSuperSonicFS', 'smAuraStorm', 'smPsystrike', 'smSuperPacManFS'];
export const MONADO_ARTS = ['smMonadoJump', 'smMonadoSpeed', 'smMonadoShield', 'smMonadoBuster', 'smMonadoSmash'];

// ───────────────────────── Signature abilities ─────────────────────────

const SIGNATURE: AbilityDef[] = [
  // ── Mario ──
  A('smFireball', 'Fireball', m(6), 'A bouncing fireball.', shot('mag', 6, 1, 3, st('burn', 2, 30), { element: 'fire' })),
  A('smCape', 'Cape', s(6), 'A swirl of the cape that turns foes around.', hit(2, 1, 1, { ...st('confuse', 1, 50) }), { cooldown: 1 }),
  A('smSuperJumpPunch', 'Super Jump Punch', s(8), 'A rising, coin-showering uppercut.', hit(6, 1, 1, { push: 1 })),
  A('smFludd', 'F.L.U.D.D.', m(8), 'A blast of water that shoves foes away.', shot('mag', 2, 1, 3, { push: 2 }, { element: 'water' }), cd(1)),
  A('smGreenFireball', 'Green Fireball', m(6), 'A slow, straight green fireball.', shot('mag', 7, 1, 3, st('burn', 2, 20), { element: 'fire' })),
  A('smGreenMissile', 'Green Missile', s(10), 'Luigi launches himself head-first.', hit(8, 1, 2, { move: true }), cd(1)),
  A('smLuigiCyclone', 'Luigi Cyclone', s(10), 'A spinning, rising cyclone.', ring('str', 4, 1, {}, { hits: 2 }), cd(2)),
  A('smToadGuard', 'Toad Guard', s(6), 'A Toad pops out and spores the attacker.', self('smToadGuard', 'Toad Guard', 1, { def: 6, res: 6 }), cd(2)),
  A('smPeachBomber', 'Peach Bomber', s(8), 'A hip-check with a heart-shaped burst.', hit(6, 1, 1, { move: true, push: 1 })),
  A('smDaisyBomber', 'Daisy Bomber', s(8), 'A hip-check with a daisy burst.', hit(6, 1, 1, { move: true, push: 1 })),
  A('smParasol', 'Parasol', s(6), 'Up on the parasol: a slow, graceful float.', self('smParasol', 'Parasol', 2, { mov: 2 }), cd(2)),
  A('smVegetable', 'Vegetable', s(6), 'Pull a turnip out of the ground and throw it.', shot('str', 6, 1, 3, st('stun', 1, 10))),
  // ── Bowser ──
  A('smFireBreath', 'Fire Breath', m(10), 'A long stream of fire.', blast('mag', 8, 1, 2, 1, st('burn', 2, 40), { element: 'fire' }), cd(1)),
  A('smFlyingSlam', 'Flying Slam', s(12), 'He grabs a foe and leaps, crashing down on it.', hit(10, 1, 1, st('stun', 1, 40)), cd(2)),
  A('smWhirlingFortress', 'Whirling Fortress', s(10), 'A spinning shell.', ring('str', 6, 1), cd(1)),
  A('smBowserBomb', 'Bowser Bomb', s(14), 'A ground-shaking belly flop.', blast('str', 12, 1, 3, 1, { move: true }), cd(3)),
  // ── Dr. Mario ──
  A('smMegavitamin', 'Megavitamin', m(6), 'A bouncing capsule.', shot('mag', 6, 1, 3)),
  A('smSuperSheet', 'Super Sheet', s(6), 'A medical sheet that turns foes around.', hit(2, 1, 1, st('confuse', 1, 60)), cd(1)),
  A('smDrTornado', 'Dr. Tornado', s(10), 'A spinning, sheet-whipping tornado.', ring('str', 4, 1, {}, { hits: 2 }), cd(2)),
  // ── Rosalina and Luma ──
  A('smLumaShot', 'Luma Shot', m(8), 'She sends the Luma spinning at a foe.', shot('mag', 8, 1, 4, {}, { element: 'light' })),
  A('smStarBits', 'Star Bits', m(10), 'A spray of star bits.', blast('mag', 6, 1, 4, 1, {}, { element: 'light' }), cd(1)),
  A('smLaunchStar', 'Launch Star', m(8), 'She rides a Launch Star across the field.', { target: 'tile', range: [2, 5], move: true }, cd(2)),
  A('smGravitationalPull', 'Gravitational Pull', m(12), 'Gravity drags nearby foes in.', ring('mag', 2, 3, { pull: 1 }), cd(2)),
  A('smStarShot', 'Star Shot', m(5), 'The Luma fires star bits.', shot('mag', 4, 1, 3, {}, { element: 'light' })),
  A('smOrbit', 'Orbit', m(6), 'The Luma orbits an ally, deflecting blows.', ally('smOrbit', 'Orbit', 2, { def: 4, res: 4 }, 3)),
  A('smStarShield', 'Star Shield', m(8), 'The Luma throws itself in front of an ally.', { target: 'ally', range: [0, 2], shield: 12 }, cd(2)),
  // ── Bowser Jr. ──
  A('smClownCannon', 'Clown Cannon', s(10), 'A cannonball from the Clown Car.', shot('str', 8, 2, 4, { push: 1 }), cd(1)),
  A('smClownKartDash', 'Clown Kart Dash', s(10), 'The Clown Car becomes a kart and charges.', hit(6, 1, 3, { move: true })),
  A('smAbandonShip', 'Abandon Ship', s(12), 'He ejects and the Clown Car explodes.', ring('str', 10, 1), cd(3)),
  A('smMechakoopa', 'Mechakoopa', s(8), 'A wind-up Mechakoopa waddles out and explodes.', blast('str', 6, 1, 3, 1, st('stun', 1, 30)), cd(2)),
  // ── Piranha Plant ──
  A('smPtooie', 'Ptooie', s(8), 'It spits a spiked ball and bats it at a foe.', shot('str', 8, 1, 3)),
  A('smPoisonBreath', 'Poison Breath', m(10), 'A cloud of poison.', blast('mag', 4, 1, 2, 1, st('poison', 3)), cd(2)),
  A('smPiranhacopter', 'Piranhacopter', s(8), 'Leaves spin like rotors and it flies.', { target: 'tile', range: [2, 4], move: true }, cd(2)),
  A('smLongStemStrike', 'Long-Stem Strike', s(10), 'It stretches out of its pipe and bites.', hit(8, 1, 3)),
  // ── Yoshi ──
  A('smEggLay', 'Egg Lay', s(8), 'Tongue, swallow, egg: the foe is stuck in an egg.', hit(2, 1, 2, st('stun', 1, 60)), cd(2)),
  A('smEggRoll', 'Egg Roll', s(8), 'Yoshi rolls in an egg.', hit(6, 1, 3, { move: true })),
  A('smEggThrow', 'Egg Throw', s(6), 'A lobbed egg.', blast('str', 5, 1, 4, 1)),
  A('smYoshiBomb', 'Yoshi Bomb', s(12), 'Up, and down hard.', blast('str', 10, 1, 2, 1, { move: true }), cd(2)),
  // ── Wario ──
  A('smChomp', 'Chomp', s(8), 'He bites a foe and gobbles some of its health back.', hit(6, 1, 1, { heal: { pct: 0.1 } })),
  A('smWarioBike', 'Wario Bike', s(10), 'Vroom: he runs a foe down.', hit(6, 1, 4, { move: true, push: 1 })),
  A('smCorkscrew', 'Corkscrew', s(10), 'A spinning, rising corkscrew.', ring('str', 4, 1, {}, { hits: 2 }), cd(2)),
  A('smWarioWaft', 'Wario Waft', s(14), 'The garlic has been building up.', ring('str', 10, 2, st('confuse', 1, 50)), cd(3)),
  // ── Donkey Kong ──
  A('smGiantPunch', 'Giant Punch', s(14), 'A wound-up, devastating punch.', hit(12, 1, 1, { push: 2 }), cd(2)),
  A('smHeadbutt', 'Headbutt', s(8), 'A headbutt that drives a foe into the ground.', hit(4, 1, 1, st('root', 1))),
  A('smSpinningKong', 'Spinning Kong', s(10), 'Arms out, spinning.', ring('str', 5, 1, {}, { hits: 2 }), cd(2)),
  A('smHandSlap', 'Hand Slap', s(10), 'He slaps the ground, shaking every foe nearby.', ring('str', 6, 2), cd(2)),
  // ── Diddy Kong ──
  A('smPeanutPopgun', 'Peanut Popgun', s(6), 'Peanuts from the popguns.', shot('str', 4, 1, 4, {}, { hits: 2 })),
  A('smMonkeyFlip', 'Monkey Flip', s(8), 'He somersaults onto a foe.', hit(5, 1, 3, { move: true, ...st('stun', 1, 25) })),
  A('smRocketbarrelBoost', 'Rocketbarrel Boost', s(10), 'Jetpack up and over.', { target: 'tile', range: [2, 5], move: true }, cd(2)),
  A('smBananaPeel', 'Banana Peel', s(6), 'A banana peel on the ground.', { target: 'tile', range: [1, 3], radius: 0, ...st('stun', 1, 70) }, cd(2)),
  // ── King K. Rool ──
  A('smBlunderbuss', 'Blunderbuss', s(10), 'A cannonball from the blunderbuss, sucked back in on the way home.', shot('str', 8, 1, 3, {}, { hits: 1 })),
  A('smCrownerang', 'Crownerang', s(8), 'He throws his crown like a boomerang.', shot('str', 6, 1, 4, {}, { hits: 2 })),
  A('smPropellerpack', 'Propellerpack', s(8), 'A propeller backpack lifts him.', { target: 'tile', range: [2, 4], move: true }, cd(2)),
  A('smGutCheck', 'Gut Check', s(8), 'He braces his belly to bounce blows back.', self('smGutCheck', 'Gut Check', 1, { def: 10 }), cd(2)),
  // ── Samus ──
  A('smChargeShot', 'Charge Shot', m(10), 'A fully charged plasma ball.', shot('mag', 12, 1, 4), cd(1)),
  A('smMissile', 'Missile', s(8), 'A homing missile.', shot('str', 8, 2, 5)),
  A('smScrewAttack', 'Screw Attack', s(10), 'A spinning energy leap.', hit(4, 1, 1, { move: true }, { hits: 2 })),
  A('smMorphBallBomb', 'Morph Ball Bomb', s(8), 'She curls up and drops a bomb.', ring('str', 5, 1)),
  // ── Dark Samus ──
  A('smPhazonShot', 'Phazon Shot', m(10), 'A charged Phazon blast.', shot('mag', 12, 1, 4, { terrain: 'phazonPool', terrainTurns: 2 }, { element: 'dark' }), cd(1)),
  A('smPhazonMissile', 'Phazon Missile', m(8), 'A corrupted missile.', shot('mag', 8, 2, 5, st('poison', 2, 40), { element: 'dark' })),
  A('smPhazonSpiral', 'Phazon Spiral', m(10), 'A spinning Phazon vortex.', ring('mag', 5, 1, {}, { hits: 2, element: 'dark' }), cd(1)),
  A('smPhazonBomb', 'Phazon Bomb', m(10), 'A Phazon bomb that leaves a pool.', blast('mag', 6, 1, 3, 1, { terrain: 'phazonPool', terrainTurns: 3 }, { element: 'dark' }), cd(2)),
  // ── Zero Suit Samus ──
  A('smParalyzer', 'Paralyzer', m(8), 'A paralysing shot.', shot('mag', 4, 1, 4, st('stun', 1, 50), { element: 'lightning' }), cd(2)),
  A('smPlasmaWhip', 'Plasma Whip', s(8), 'The whip lashes 2 spaces.', hit(6, 1, 2, { pull: 1 })),
  A('smBoostKick', 'Boost Kick', s(10), 'A rising flurry of kicks.', hit(4, 1, 1, {}, { hits: 3 }), cd(1)),
  A('smFlipJump', 'Flip Jump', s(6), 'A huge flip over the field.', { target: 'tile', range: [2, 5], move: true }, cd(1)),
  // ── Ridley ──
  A('smPlasmaBreath', 'Plasma Breath', m(10), 'A spread of plasma fireballs.', blast('mag', 8, 1, 3, 1, st('burn', 2, 40), { element: 'fire' }), cd(1)),
  A('smSpacePirateRush', 'Space Pirate Rush', s(12), 'He grabs a foe and drags it along the ground.', hit(10, 1, 3, { move: true }), cd(2)),
  A('smWingBlitz', 'Wing Blitz', s(10), 'A wing-powered dive.', hit(8, 1, 4, { move: true })),
  A('smSkewer', 'Skewer', s(12), 'A tail-tip stab that pierces armour.', hit(10, 1, 2, st('bleed', 2), { pierce: 0.4 }), cd(2)),
  // ── Kirby ──
  A('smHammerFlip', 'Hammer Flip', s(10), 'A charged hammer swing.', hit(10, 1, 1, { push: 1 }), cd(1)),
  A('smFinalCutter', 'Final Cutter', s(8), 'Up with a blade, down with a shockwave.', hit(6, 1, 2)),
  A('smStone', 'Stone', s(6), 'Kirby turns to stone: nearly untouchable, and he lands hard.', self('smStoneForm', 'Stone', 1, { def: 15, res: 5 }), cd(2)),
  // ── Meta Knight ──
  A('smMachTornado', 'Mach Tornado', s(10), 'A whirlwind of sword strikes.', ring('str', 4, 1, {}, { hits: 2 }), cd(1)),
  A('smDrillRush', 'Drill Rush', s(10), 'A spinning, drilling dash.', hit(6, 1, 3, { move: true }, { hits: 1 })),
  A('smShuttleLoop', 'Shuttle Loop', s(8), 'A rising loop with the sword.', hit(6, 1, 1, { push: 1 })),
  A('smDimensionalCape', 'Dimensional Cape', s(8), 'He vanishes into the cape and reappears elsewhere.', { target: 'tile', range: [2, 5], move: true }, cd(2)),
  // ── King Dedede ──
  A('smDededeInhale', 'Inhale', s(10), 'He sucks a foe in and spits it out.', hit(6, 1, 2, { push: 2 }), cd(1)),
  A('smGordoThrow', 'Gordo Throw', s(8), 'He bats a spiked Gordo at a foe.', shot('str', 8, 1, 4)),
  A('smSuperDededeJump', 'Super Dedede Jump', s(14), 'A gigantic leap and a crash.', blast('str', 10, 2, 5, 1, { move: true }), cd(3)),
  A('smJetHammer', 'Jet Hammer', s(14), 'A jet-charged hammer.', hit(12, 1, 1, { push: 2 }), cd(2)),
  // ── Star Fox ──
  A('smBlaster', 'Blaster', m(4), 'Rapid laser fire.', shot('skl', 2, 1, 4, {}, { hits: 2 })),
  A('smFoxIllusion', 'Fox Illusion', s(8), 'A blur of speed through a foe.', hit(5, 1, 4, { move: true })),
  A('smFalcoPhantasm', 'Falco Phantasm', s(8), 'A blur of speed that kicks a foe aside.', hit(5, 1, 4, { move: true, push: 1 })),
  A('smWolfFlash', 'Wolf Flash', s(10), 'A diagonal claw dash.', hit(7, 1, 4, { move: true })),
  A('smFireFox', 'Fire Fox', s(10), 'He bursts into flame and launches.', hit(6, 1, 3, { move: true }, { element: 'fire' }), cd(1)),
  A('smFireBird', 'Fire Bird', s(10), 'He bursts into flame and launches.', hit(6, 1, 3, { move: true }, { element: 'fire' }), cd(1)),
  A('smFireWolf', 'Fire Wolf', s(10), 'He bursts into flame and launches.', hit(7, 1, 3, { move: true }, { element: 'fire' }), cd(1)),
  A('smReflector', 'Reflector', s(6), 'A reflector that bats energy back.', self('smReflector', 'Reflector', 1, { res: 10, def: 4 }), cd(2)),
  // ── Pokémon ──
  A('smThunderJolt', 'Thunder Jolt', m(6), 'A ball of electricity that rolls along the ground.', shot('mag', 6, 1, 4, st('shock', 1, 30), { element: 'lightning' })),
  A('smSkullBash', 'Skull Bash', s(10), 'A charged headbutt.', hit(8, 1, 3, { move: true })),
  A('smQuickAttack', 'Quick Attack', s(6), 'A zigzagging dash.', hit(3, 1, 4, { move: true })),
  A('smThunder', 'Thunder', m(14), 'A thunderbolt from the sky.', blast('mag', 10, 1, 4, 1, st('shock', 1, 40), { element: 'lightning' }), cd(2)),
  A('smAgility', 'Agility', s(6), 'A burst of speed.', self('smAgility', 'Agility', 2, { spd: 6, mov: 2 }), cd(2)),
  A('smRollout', 'Rollout', s(8), 'She rolls into a foe.', hit(6, 1, 4, { move: true })),
  A('smPoundAbility', 'Pound', s(6), 'A forward slap that breaks guards.', hit(4, 1, 1, st('exposed', 2))),
  A('smSing', 'Sing', m(10), 'A lullaby.', { target: 'foes', radius: 2, ...st('sleep', 2, 70) }, cd(3)),
  A('smRest', 'Rest', m(8), 'She falls asleep and heals.', { target: 'self', heal: { pct: 0.5 } }, { cooldown: 4 }),
  A('smShadowBall', 'Shadow Ball', m(12), 'A ball of shadow.', shot('mag', 12, 1, 4, {}, { element: 'dark' }), cd(1)),
  A('smConfusion', 'Confusion', m(8), 'A psychic twist.', shot('mag', 4, 1, 2, st('confuse', 2, 60))),
  A('smTeleport', 'Teleport', m(8), 'Gone, and back.', { target: 'tile', range: [2, 6], move: true }, cd(2)),
  A('smDisable', 'Disable', m(10), 'A gaze that freezes a foe.', { target: 'foe', range: [1, 3], ...st('stun', 1, 80) }, cd(3)),
  A('smPokemonCommand', 'Pokémon Command', m(8), 'The trainer calls out a command.', { target: 'allies', radius: 4, buff: { id: 'smPokeCommand', name: 'Pokémon Command', turns: 2, stats: { str: 5, mag: 5, mov: 1 } } }, cd(2)),
  A('smPotionAdministration', 'Potion Administration', m(6), 'A Potion for a partner.', { target: 'ally', range: [1, 2], heal: { pct: 0.4 } }, cd(1)),
  A('smWaterGun', 'Water Gun', m(6), 'A stream of water.', shot('mag', 6, 1, 3, { push: 1 }, { element: 'water' })),
  A('smWithdraw', 'Withdraw', s(6), 'Into the shell.', self('smWithdraw', 'Withdraw', 1, { def: 12 }), cd(2)),
  A('smWaterfall', 'Waterfall', s(8), 'A rising torrent.', hit(6, 1, 1, {}, { element: 'water' })),
  A('smBulletSeed', 'Bullet Seed', m(8), 'A spray of seeds.', shot('mag', 3, 1, 3, {}, { hits: 3, element: 'nature' })),
  A('smRazorLeaf', 'Razor Leaf', m(8), 'Spinning leaves.', shot('mag', 7, 1, 4, {}, { element: 'nature' })),
  A('smVineWhip', 'Vine Whip', s(8), 'Two vines lash out and reel a foe in.', hit(5, 1, 2, { pull: 1 }, { element: 'nature' })),
  A('smFlamethrower', 'Flamethrower', m(12), 'A blast of fire.', blast('mag', 10, 1, 2, 1, st('burn', 2, 50), { element: 'fire' }), cd(1)),
  A('smFlareBlitz', 'Flare Blitz', s(14), 'A burning charge (it hurts Charizard too).', hit(14, 1, 3, { move: true }, { element: 'fire' }), cd(2)),
  A('smFly', 'Fly', s(8), 'Up into the sky and down on a foe.', hit(6, 1, 4, { move: true })),
  A('smAuraSphere', 'Aura Sphere', m(10), 'A charged sphere of aura.', shot('mag', 10, 1, 4), cd(1)),
  A('smForcePalm', 'Force Palm', m(8), 'A palm strike that blasts a foe away.', shot('mag', 6, 1, 2, { push: 2 })),
  A('smExtremeSpeed', 'Extreme Speed', s(8), 'A dash faster than sight.', { target: 'tile', range: [2, 6], move: true }, cd(1)),
  A('smDoubleTeam', 'Double Team', s(8), 'A copy takes the hit; Lucario counters.', self('smDoubleTeam', 'Double Team', 1, { spd: 5 }), cd(2)),
  A('smWaterShuriken', 'Water Shuriken', m(6), 'A spinning shuriken of water.', shot('mag', 7, 1, 4, {}, { element: 'water' })),
  A('smShadowSneak', 'Shadow Sneak', s(8), 'Into the shadows, and out behind a foe.', hit(6, 1, 4, { move: true }, { element: 'dark' })),
  A('smHydroPump', 'Hydro Pump', m(10), 'A jet of water that launches Greninja.', { target: 'tile', range: [2, 5], move: true }, cd(1)),
  A('smSubstitute', 'Substitute', s(8), 'A log takes the hit.', self('smSubstitute', 'Substitute', 1, {}, { buff: { id: 'smSubstitute', name: 'Substitute', turns: 1, barrier: true } }), cd(3)),
  A('smDarkestLariat', 'Darkest Lariat', s(10), 'A spinning, clotheslining lariat.', ring('str', 6, 1, {}, { element: 'dark' }), cd(1)),
  A('smAlolanWhip', 'Alolan Whip', s(10), 'He grabs, throws into the ropes and lariats.', hit(10, 1, 1, st('stun', 1, 30)), cd(2)),
  A('smCrossChop', 'Cross Chop', s(10), 'Up, and down with crossed arms.', hit(8, 1, 1)),
  A('smRevenge', 'Revenge', s(6), 'He taunts, and stores the next blow.', self('smRevengeStance', 'Revenge', 1, { def: 6, str: 6 }), cd(2)),
  // ── Fire Emblem ──
  A('smShieldBreaker', 'Shield Breaker', s(10), 'A charged thrust that shatters guards.', hit(6, 1, 1, st('exposed', 2), { pierce: 0.5 }), cd(1)),
  A('smDancingBlade', 'Dancing Blade', s(10), 'A four-step dance of blows.', hit(2, 1, 1, {}, { hits: 3 }), cd(1)),
  A('smDolphinSlash', 'Dolphin Slash', s(8), 'A swift, rising slash.', hit(4, 1, 1, { move: true })),
  A('smCounter', 'Counter', s(6), 'A counter stance.', self('smCounterStance', 'Counter', 1, { def: 6, skl: 10 }), cd(2)),
  A('smFlareBlade', 'Flare Blade', s(12), 'A charged slash that explodes into flame.', hit(10, 1, 1, st('burn', 2, 40), { element: 'fire' }), cd(2)),
  A('smDoubleEdgeDance', 'Double-Edge Dance', s(10), 'A two-step combo.', hit(4, 1, 1, {}, { hits: 2 }), cd(1)),
  A('smBlazer', 'Blazer', s(10), 'A flaming, rising sword spin.', ring('str', 5, 1, {}, { element: 'fire' }), cd(1)),
  A('smSoaringSlash', 'Soaring Slash', s(10), 'A leap and a plunge.', blast('str', 8, 1, 3, 0, { move: true }), cd(1)),
  A('smEruption', 'Eruption', s(14), 'Ragnell into the ground: a fiery eruption.', ring('str', 10, 1, {}, { element: 'fire' }), cd(2)),
  A('smQuickDraw', 'Quick Draw', s(8), 'A lightning-fast dash and slash.', hit(6, 1, 4, { move: true })),
  A('smAether', 'Aether', s(12), 'Up with Ragnell, down with all his strength.', hit(10, 1, 1, { heal: { pct: 0.1 } }), cd(2)),
  A('smRobinThunder', 'Thunder', m(8), 'Thunder, Elthunder, Arcthunder, Thoron.', shot('mag', 8, 1, 5, {}, { element: 'lightning' })),
  A('smArcfire', 'Arcfire', m(10), 'A pillar of fire.', blast('mag', 8, 1, 3, 0, { terrain: 'flames', terrainTurns: 2 }, { element: 'fire' }), cd(1)),
  A('smElwind', 'Elwind', m(8), 'Twin blades of wind that lift Robin.', shot('mag', 5, 1, 3, { push: 1 }, { hits: 2 })),
  A('smNosferatu', 'Nosferatu', m(12), 'Dark magic that drains life.', shot('mag', 8, 1, 2, { heal: { pct: 0.2 } }, { element: 'dark' }), cd(2)),
  A('smDragonFangShot', 'Dragon Fang Shot', m(8), 'A dragon\'s maw fires a bolt.', shot('mag', 8, 1, 4, {}, { element: 'water' })),
  A('smDragonLunge', 'Dragon Lunge', s(10), 'A spear-arm lunge that pins a foe.', hit(6, 1, 3, { move: true, ...st('root', 1, 50) })),
  A('smDragonAscent', 'Dragon Ascent', s(8), 'Dragon wings carry Corrin up and away.', { target: 'tile', range: [2, 5], move: true }, cd(1)),
  A('smCounterSurge', 'Counter Surge', s(8), 'A counter that erupts in water spikes.', self('smCounterStance', 'Counter', 1, { def: 6, res: 6 }), cd(2)),
  A('smFailnaughtShot', 'Failnaught', s(10), 'A charged shot from the relic bow.', shot('skl', 10, 2, 5)),
  A('smAreadbhar', 'Areadbhar', s(10), 'A surging lance thrust.', hit(8, 1, 2, { move: true })),
  A('smSwordOfTheCreatorWhip', 'Sword of the Creator', s(8), 'The segmented blade lashes out and pulls Byleth along.', hit(6, 1, 3, { pull: 1 })),
  A('smAymr', 'Aymr', s(14), 'An overhead axe blow that shatters guards.', hit(12, 1, 1, {}, { pierce: 0.3 }), cd(2)),
  // ── Kid Icarus ──
  A('smPalutenaBowShot', 'Palutena Bow', s(6), 'A guided arrow of light.', shot('skl', 6, 1, 5, {}, { element: 'light', sacred: true })),
  A('smSilverBowShot', 'Silver Bow', s(6), 'A straight, heavy arrow.', shot('skl', 8, 1, 5)),
  A('smUpperdashArm', 'Upperdash Arm', s(10), 'A dashing uppercut that knocks foes skyward.', hit(8, 1, 3, { move: true, push: 1 })),
  A('smElectroshockArm', 'Electroshock Arm', s(10), 'A dashing, electrified punch.', hit(8, 1, 3, { move: true }, { element: 'lightning' })),
  A('smPowerOfFlight', 'Power of Flight', m(10), 'The goddess lets him fly.', self('smFlight', 'Power of Flight', 2, { mov: 2 }), cd(3)),
  A('smGuardianOrbitars', 'Guardian Orbitars', s(6), 'Twin shields of light.', self('smOrbitars', 'Guardian Orbitars', 1, { def: 8, res: 8 }), cd(2)),
  A('smAutoreticle', 'Autoreticle', m(8), 'Three homing shots.', shot('mag', 3, 1, 5, {}, { hits: 3, element: 'light' })),
  A('smExplosiveFlame', 'Explosive Flame', m(12), 'A pillar of fire.', blast('mag', 10, 2, 5, 1, {}, { element: 'fire' }), cd(1)),
  A('smWarp', 'Warp', m(8), 'She vanishes and reappears.', { target: 'tile', range: [2, 6], move: true }, cd(1)),
  A('smCounterAndReflect', 'Counter and Reflect', m(8), 'A barrier that turns blows and spells back.', { target: 'allies', radius: 2, buff: { id: 'smReflectBarrier', name: 'Reflect Barrier', turns: 1, stats: { def: 6, res: 10 } } }, cd(2)),
  // ── Mother ──
  A('smPkFlash', 'PK Flash', m(10), 'A green flash that explodes.', blast('mag', 10, 2, 4, 1), cd(1)),
  A('smPkFire', 'PK Fire', m(8), 'A bolt that bursts into a pillar of fire.', shot('mag', 6, 1, 4, st('burn', 2, 50), { element: 'fire' })),
  A('smPkThunder', 'PK Thunder', m(10), 'A guided ball of PSI lightning.', shot('mag', 8, 2, 5, st('shock', 1, 30), { element: 'lightning' }), cd(1)),
  A('smPsiMagnet', 'PSI Magnet', m(4), 'A field that drinks energy.', self('smPsiMagnet', 'PSI Magnet', 1, { res: 12 }), cd(2)),
  A('smPkFreeze', 'PK Freeze', m(10), 'A snowflake that freezes a foe.', shot('mag', 8, 2, 4, st('freeze', 1, 50), { element: 'ice' }), cd(1)),
  // ── Animal Crossing ──
  A('smPocket', 'Pocket', s(6), 'Pocket the next thing thrown at you.', self('smPocket', 'Pocket', 1, { res: 6, def: 6 }), cd(2)),
  A('smLloidRocket', 'Lloid Rocket', s(10), 'A gyroid rocket.', shot('str', 8, 2, 5, { push: 1 })),
  A('smBalloonTrip', 'Balloon Trip', s(8), 'Balloons lift them across the field.', { target: 'tile', range: [2, 5], move: true }, cd(2)),
  A('smTimber', 'Timber', s(12), 'Plant, water, chop: a tree falls on a foe.', hit(12, 1, 1), cd(2)),
  A('smFishingRod', 'Fishing Rod', s(8), 'She hooks a foe and reels it in.', hit(4, 1, 3, { pull: 2 })),
  A('smLloidTrap', 'Lloid Trap', s(10), 'A gyroid set as a trap.', blast('str', 8, 1, 3, 1, st('stun', 1, 30)), cd(2)),
  // ── Xenoblade ──
  A('smMonadoJump', 'Monado Arts: Jump', s(4), 'Jump.', self('smMonadoJump', 'Monado: Jump', 2, { mov: 3, def: -5 }), { perTurn: true, freeAction: true }),
  A('smMonadoSpeed', 'Monado Arts: Speed', s(4), 'Speed.', self('smMonadoSpeed', 'Monado: Speed', 2, { spd: 10, mov: 2, str: -5 }), { perTurn: true, freeAction: true }),
  A('smMonadoShield', 'Monado Arts: Shield', s(4), 'Shield.', self('smMonadoShield', 'Monado: Shield', 2, { def: 15, res: 15, mov: -3 }), { perTurn: true, freeAction: true }),
  A('smMonadoBuster', 'Monado Arts: Buster', s(4), 'Buster: +40% damage dealt, +25% damage taken.', self('smMonadoBuster', 'Monado: Buster', 2, {}), { perTurn: true, freeAction: true }),
  A('smMonadoSmash', 'Monado Arts: Smash', s(4), 'Smash: +20 Crit, hits knock foes back, −5 DEF and RES.', self('smMonadoSmash', 'Monado: Smash', 2, { def: -5, res: -5 }), { perTurn: true, freeAction: true }),
  A('smBackSlash', 'Back Slash', s(10), 'A leaping slash that hits hardest from behind.', hit(8, 1, 2, { move: true })),
  A('smAirSlash', 'Air Slash', s(10), 'A rising two-hit slash.', hit(4, 1, 1, {}, { hits: 2 })),
  A('smVision', 'Vision', m(8), 'He sees the blow coming.', self('smVision', 'Vision', 1, { skl: 5 }), cd(3)),
  A('smFlameNova', 'Flame Nova', m(16), 'A ring of fire around Pyra.', ring('mag', 8, 1, st('burn', 2, 50), { element: 'fire' }), cd(1)),
  A('smBlazingEnd', 'Blazing End', s(14), 'The sword is thrown and spins through foes.', shot('str', 10, 1, 3, {}, { element: 'fire' }), cd(1)),
  A('smProminenceRevolt', 'Prominence Revolt', m(16), 'A rising, plunging inferno.', blast('mag', 12, 1, 2, 1, { terrain: 'flames', terrainTurns: 2 }, { element: 'fire' }), cd(2)),
  A('smLightningBuster', 'Lightning Buster', s(10), 'A flurry of light-fast slashes.', hit(2, 1, 1, {}, { hits: 3, element: 'light' }), cd(1)),
  A('smPhotonEdge', 'Photon Edge', s(8), 'She vanishes and reappears with a slash.', hit(6, 1, 4, { move: true }, { element: 'light' })),
  A('smRayOfPunishment', 'Ray of Punishment', m(14), 'A rain of light.', blast('mag', 10, 1, 4, 1, {}, { element: 'light', sacred: true }), cd(2)),
  // ── Other Nintendo ──
  A('smFalconPunch', 'Falcon Punch', s(16), 'FALCON... PUNCH!', hit(16, 1, 1, { push: 2 }), cd(2)),
  A('smRaptorBoost', 'Raptor Boost', s(10), 'A dashing uppercut.', hit(6, 1, 3, { move: true })),
  A('smFalconDive', 'Falcon Dive', s(10), 'He grabs a foe and explodes off it.', hit(8, 1, 2, { move: true })),
  A('smFalconKick', 'Falcon Kick', s(10), 'A blazing flying kick.', hit(8, 1, 4, { move: true }, { element: 'fire' })),
  A('smIceShot', 'Ice Shot', m(6), 'A sliding chunk of ice.', shot('mag', 6, 1, 4, st('freeze', 1, 25), { element: 'ice' })),
  A('smSquallHammer', 'Squall Hammer', s(10), 'A spinning hammer squall.', ring('str', 5, 1, {}, { hits: 2 }), cd(1)),
  A('smBelay', 'Belay', s(8), 'One throws the other up the rope.', { target: 'tile', range: [2, 4], move: true }, cd(2)),
  A('smBlizzard', 'Blizzard', m(10), 'A freezing blizzard.', blast('mag', 6, 1, 2, 1, st('freeze', 1, 40), { element: 'ice' }), cd(1)),
  A('smChef', 'Chef', s(6), 'Hot food flipped out of a pan.', blast('str', 5, 1, 3, 1, st('burn', 1, 30))),
  A('smJudge', 'Judge', s(8), 'A hammer and a number from 1 to 9 (9 is very bad news).', hit(6, 1, 1, st('stun', 1, 11))),
  A('smGwFire', 'Fire', s(8), 'A fire escape trampoline launches him.', { target: 'tile', range: [2, 4], move: true }, cd(1)),
  A('smOilPanic', 'Oil Panic', m(10), 'A bucket of caught energy, thrown back.', shot('mag', 12, 1, 2), cd(2)),
  A('smPikminThrow', 'Pikmin Throw', s(6), 'A thrown Pikmin latches on.', shot('str', 6, 1, 3, {}, { hits: 2 })),
  A('smWingedPikmin', 'Winged Pikmin', s(8), 'Winged Pikmin carry Olimar up and away.', { target: 'tile', range: [2, 4], move: true }, cd(2)),
  A('smPikminOrder', 'Pikmin Order', s(4), 'He whistles: nearby allies regroup.', { target: 'allies', radius: 3, buff: { id: 'smPikminOrder', name: 'Pikmin Order', turns: 1, stats: { def: 4, res: 4 } }, cleanse: true }, cd(2)),
  A('smRoboBeam', 'Robo Beam', m(8), 'A laser from the eyes.', shot('mag', 8, 1, 5)),
  A('smArmRotor', 'Arm Rotor', s(10), 'Spinning arms.', ring('str', 5, 1, {}, { hits: 2 }), cd(1)),
  A('smRoboBurner', 'Robo Burner', m(8), 'Rocket thrusters lift him.', { target: 'tile', range: [2, 5], move: true }, cd(1)),
  A('smGyro', 'Gyro', s(8), 'A spinning top, launched along the ground.', shot('str', 8, 1, 4)),
  A('smSunSalutation', 'Sun Salutation', m(10), 'A charged ball of light that heals the trainer.', shot('mag', 8, 1, 4, { heal: { pct: 0.05 } }, { element: 'light' })),
  A('smHeader', 'Header', s(8), 'A soccer ball headed at a foe.', shot('str', 8, 1, 3)),
  A('smSuperHoop', 'Super Hoop', s(8), 'A hula-hoop spin up and away.', { target: 'tile', range: [2, 4], move: true }, cd(1)),
  A('smDeepBreathing', 'Deep Breathing', m(8), 'In through the nose.', self('smDeepBreath', 'Deep Breathing', 3, { str: 5, spd: 5, def: 5 }, { heal: { pct: 0.1 } }), cd(4)),
  A('smStraightLunge', 'Straight Lunge', s(12), 'A charged, lunging straight.', hit(10, 1, 2, { move: true, push: 1 }), cd(1)),
  A('smJoltHaymaker', 'Jolt Haymaker', s(10), 'A leaping haymaker (KO Uppercut at a full KO Meter).', hit(8, 1, 2, { move: true }), cd(1)),
  A('smRisingUppercut', 'Rising Uppercut', s(8), 'A spiralling uppercut.', hit(6, 1, 1, {}, { hits: 2 })),
  A('smSlipCounter', 'Slip Counter', s(6), 'He slips the blow and counters.', self('smCounterStance', 'Counter', 1, { spd: 5, skl: 10 }), cd(2)),
  A('smTrickShot', 'Trick Shot', s(8), 'A kicked can, shot until it explodes.', blast('skl', 6, 1, 4, 1)),
  A('smClayShooting', 'Clay Shooting', s(6), 'A clay pigeon flies out.', shot('skl', 6, 1, 4)),
  A('smDuckJump', 'Duck Jump', s(6), 'The duck carries the dog up.', { target: 'tile', range: [2, 4], move: true }, cd(1)),
  A('smWildGunman', 'Wild Gunman', s(8), 'An 8-bit gunman steps out and fires.', shot('skl', 8, 1, 4, {}, { hits: 1 }), cd(1)),
  A('smSplattershot', 'Splattershot', m(4), 'A spray of ink.', shot('skl', 4, 1, 3, st('exposed', 2, 70), { hits: 2 })),
  A('smSplatRoller', 'Splat Roller', s(10), 'A roller run that inks the ground.', hit(6, 1, 3, { move: true, terrain: 'inkedGround', terrainTurns: 3 })),
  A('smInkSuperJump', 'Super Jump', m(6), 'A super jump to the front line.', { target: 'tile', range: [2, 6], move: true }, cd(2)),
  A('smSplatBomb', 'Splat Bomb', m(8), 'A bomb that splashes ink.', blast('skl', 8, 1, 4, 1, { terrain: 'inkedGround', terrainTurns: 3 }), cd(1)),
  A('smDragonArmStrike', 'Dragon Arm', s(10), 'The dragon arm fires a laser.', shot('str', 8, 1, 4)),
  A('smRamramStrike', 'Ramram', s(8), 'A curving chakram punch.', shot('str', 6, 1, 3, {}, { hits: 2 })),
  A('smMegawattStrike', 'Megawatt', s(14), 'A huge, heavy, slow punch.', shot('str', 14, 1, 3, { push: 1 }), cd(2)),
  A('smArmJump', 'ARM Jump', s(6), 'A spring-legged jump.', { target: 'tile', range: [2, 4], move: true }, cd(1)),
  // ── Third party ──
  A('smGrenade', 'Grenade', s(8), 'A cooked grenade.', blast('skl', 8, 1, 4, 1)),
  A('smRemoteMissile', 'Remote Missile', s(10), 'A Nikita missile, steered to the target.', shot('skl', 10, 2, 6), cd(1)),
  A('smCypher', 'Cypher', s(8), 'A camera drone lifts him.', { target: 'tile', range: [2, 5], move: true }, cd(2)),
  A('smC4', 'C4', s(10), 'C4 planted and detonated.', blast('skl', 12, 1, 2, 1), cd(2)),
  A('smHomingAttack', 'Homing Attack', s(8), 'A homing spin into a foe.', hit(6, 1, 5, { move: true })),
  A('smSpinDash', 'Spin Dash', s(8), 'A rolling dash.', hit(5, 1, 5, { move: true, push: 1 })),
  A('smSpringJump', 'Spring Jump', s(6), 'A spring, up and away.', { target: 'tile', range: [2, 6], move: true }, cd(1)),
  A('smSpinCharge', 'Spin Charge', s(10), 'A revved-up spin.', hit(8, 1, 4, { move: true }), cd(1)),
  A('smMetalBlade', 'Metal Blade', m(6), 'A spinning saw blade.', shot('mag', 7, 1, 4)),
  A('smCrashBomber', 'Crash Bomber', m(8), 'A sticky bomb that explodes.', blast('mag', 8, 1, 4, 1), cd(1)),
  A('smRushCoil', 'Rush Coil', m(6), 'Rush the dog springs him up.', { target: 'tile', range: [2, 5], move: true }, cd(1)),
  A('smLeafShield', 'Leaf Shield', m(8), 'Leaves orbit and block.', self('smLeafShield', 'Leaf Shield', 2, { def: 8 }), cd(2)),
  A('smBonusFruit', 'Bonus Fruit', s(8), 'A thrown arcade fruit: cherry, strawberry, orange... each stronger than the last this battle.', shot('str', 6, 1, 4)),
  A('smPowerPellet', 'Power Pellet', s(10), 'A chomping charge.', hit(6, 1, 4, { move: true })),
  A('smPacJump', 'Pac-Jump', s(6), 'A trampoline.', { target: 'tile', range: [2, 5], move: true }, cd(1)),
  A('smFireHydrant', 'Fire Hydrant', s(8), 'A fire hydrant that sprays foes away.', blast('str', 4, 1, 2, 1, { push: 2 }), cd(2)),
  A('smHadoken', 'Hadoken', m(8), 'A fireball of ki.', shot('mag', 8, 1, 4)),
  A('smTatsumaki', 'Tatsumaki Senpukyaku', s(10), 'A spinning hurricane kick.', ring('str', 5, 1, {}, { hits: 2 }), cd(1)),
  A('smShoryuken', 'Shoryuken', s(12), 'The rising dragon fist.', hit(12, 1, 1), cd(2)),
  A('smFocusAttack', 'Focus Attack', s(8), 'He absorbs a blow and strikes back.', self('smFocusAttack', 'Focus Attack', 1, { def: 10 }), cd(2)),
  A('smBladeBeam', 'Blade Beam', s(8), 'A shockwave from the Buster Sword.', shot('str', 8, 1, 4)),
  A('smCrossSlash', 'Cross Slash', s(12), 'A five-strike cross of slashes.', hit(4, 1, 1, {}, { hits: 3 }), cd(1)),
  A('smClimhazzard', 'Climhazzard', s(12), 'An impaling, rising slash.', hit(10, 1, 1, { push: 1 }), cd(2)),
  A('smLimitCharge', 'Limit Charge', s(6), 'He gathers his Limit.', self('smLimitCharging', 'Limit Charge', 1, { def: 4 }), cd(1)),
  A('smBulletClimax', 'Bullet Climax', m(8), 'A storm of bullets from all four guns.', shot('skl', 3, 1, 4, {}, { hits: 3 })),
  A('smHeelSlide', 'Heel Slide', s(8), 'A sliding kick.', hit(6, 1, 3, { move: true })),
  A('smWitchTwist', 'Witch Twist', s(8), 'A twisting, rising spin.', ring('str', 4, 1, {}, { hits: 2 }), cd(1)),
  A('smWitchTime', 'Witch Time', m(10), 'Time slows for everyone else.', { target: 'foes', radius: 2, ...st('root', 1) }, cd(3)),
  A('smBelmontAxe', 'Axe', s(10), 'A sub-weapon axe hurled in an arc.', shot('str', 10, 1, 3)),
  A('smBelmontCross', 'Cross', m(10), 'A boomerang cross.', shot('mag', 8, 1, 4, {}, { element: 'light', sacred: true })),
  A('smBelmontUppercut', 'Uppercut', s(8), 'A rising uppercut.', hit(6, 1, 1)),
  A('smHolyWater', 'Holy Water', m(10), 'A flask of holy water that bursts into blue fire.', blast('mag', 8, 1, 3, 1, { terrain: 'flames', terrainTurns: 1 }, { element: 'light', sacred: true }), cd(1)),
  A('smJokerGun', 'Gun', m(6), 'A volley of pistol fire.', shot('skl', 4, 1, 4, {}, { hits: 2 })),
  A('smEiha', 'Eiha', m(10), 'A curse that eats at its victim.', shot('mag', 8, 1, 3, st('curse', 2, 40), { element: 'dark' })),
  A('smGrapplingHook', 'Grappling Hook', s(6), 'A hook, a rope, and he\'s across.', { target: 'tile', range: [2, 5], move: true }, cd(1)),
  A('smRebelsGuard', "Rebel's Guard", s(8), 'A guard that fills the Rebellion Gauge.', self('smRebelsGuard', "Rebel's Guard", 1, { def: 8, res: 8 }), cd(2)),
  A('smFrizz', 'Frizz', m(6), 'Frizz, Frizzle, Kafrizz.', shot('mag', 8, 1, 4, st('burn', 2, 30), { element: 'fire' })),
  A('smZap', 'Zap', m(8), 'Zap, Zapple, Kazap.', blast('mag', 8, 1, 4, 1, {}, { element: 'lightning' }), cd(1)),
  A('smWoosh', 'Woosh', m(6), 'Woosh, Swoosh, Kaswoosh.', shot('mag', 6, 1, 3, { push: 1 })),
  A('smEggFiring', 'Egg Firing', s(6), 'Eggs fired from Kazooie\'s beak.', shot('skl', 4, 1, 4, {}, { hits: 2 })),
  A('smWonderwing', 'Wonderwing', s(14), 'Golden feathers: an invincible charge.', hit(12, 1, 4, { move: true }), { cooldown: 3 }),
  A('smShockSpringJump', 'Shock Spring Jump', s(6), 'A spring pad launches the pair.', { target: 'tile', range: [2, 5], move: true }, cd(1)),
  A('smRearEgg', 'Rear Egg', s(8), 'An egg grenade, fired backwards.', blast('skl', 6, 1, 3, 1)),
  A('smPowerWave', 'Power Wave', m(8), 'A shockwave along the ground.', shot('str', 8, 1, 4)),
  A('smBurningKnuckle', 'Burning Knuckle', s(10), 'A flaming dash punch.', hit(8, 1, 3, { move: true }, { element: 'fire' })),
  A('smCrackShoot', 'Crack Shoot', s(8), 'A flipping overhead kick.', hit(6, 1, 1, st('exposed', 1))),
  A('smRisingTackle', 'Rising Tackle', s(10), 'An upside-down spinning tackle.', hit(6, 1, 1, {}, { hits: 2 })),
  A('smPowerDunk', 'Power Dunk', s(12), 'A jump and a slam.', blast('str', 10, 1, 3, 0, { move: true }), cd(1)),
  A('smPowerGeyser', 'Power Geyser', s(16), 'GO meter: an erupting geyser of energy.', ring('str', 14, 2, { belowHp: 0.35 }), cd(2)),
  A('smBusterWolf', 'Buster Wolf', s(16), 'GO meter: are you okay? BUSTER WOLF!', hit(18, 1, 3, { move: true, belowHp: 0.35 }), cd(2)),
  A('smCreateBlock', 'Create Block', s(6), 'A Crafted Block placed in the world.', { target: 'tile', range: [1, 2], terrain: 'craftedBlock', terrainTurns: 6 }, { cooldown: 1 }),
  A('smMinecart', 'Minecart', s(8), 'A minecart on fresh rails.', hit(6, 1, 4, { move: true })),
  A('smElytra', 'Elytra', s(8), 'Wings for a glide.', self('smElytra', 'Elytra', 2, { mov: 3 }), cd(2)),
  A('smTnt', 'TNT', s(10), 'A block of TNT, lit.', blast('str', 12, 1, 3, 1, { terrain: 'flames', terrainTurns: 1 }), cd(2)),
  A('smFlare', 'Flare', m(10), 'A slow orb of fire.', shot('mag', 10, 1, 4, st('burn', 2, 40), { element: 'fire' })),
  A('smShadowFlare', 'Shadow Flare', m(14), 'Orbs of darkness that circle a foe and detonate.', shot('mag', 6, 1, 4, st('curse', 2, 40), { hits: 2, element: 'dark' }), cd(1)),
  A('smBladeDash', 'Blade Dash', s(10), 'A lightning-fast lunge.', hit(8, 1, 4, { move: true })),
  A('smScintilla', 'Scintilla', s(10), 'A barrier of blade flashes.', ring('str', 6, 1, {}, { hits: 2 }), cd(2)),
  A('smDevilBlaster', 'Devil Blaster', m(10), 'A laser from the third eye.', shot('mag', 10, 1, 5, {}, { element: 'dark' }), cd(1)),
  A('smDevilFist', 'Devil Fist', s(10), 'A teleporting, demonic punch.', hit(10, 1, 2, { move: true })),
  A('smDevilWings', 'Devil Wings', s(10), 'Black wings and a rising strike.', hit(6, 1, 3, { move: true })),
  A('smHeavensDoor', "Heaven's Door", s(16), 'He flies up with a foe and drives it into the ground.', hit(14, 1, 1, st('stun', 1, 50)), cd(3)),
  A('smFiraga', 'Firaga', m(8), 'Fire, Fira, Firaga.', shot('mag', 8, 1, 4, st('burn', 2, 40), { element: 'fire' })),
  A('smThundaga', 'Thundaga', m(10), 'Thunder, Thundara, Thundaga.', blast('mag', 8, 1, 4, 1, st('shock', 1, 30), { element: 'lightning' }), cd(1)),
  A('smBlizzaga', 'Blizzaga', m(8), 'Blizzard, Blizzara, Blizzaga.', shot('mag', 6, 1, 4, st('freeze', 1, 40), { element: 'ice' })),
  A('smSonicBlade', 'Sonic Blade', s(10), 'A rapid string of thrusting dashes.', hit(6, 1, 4, { move: true }, { hits: 2 }), cd(1)),
  A('smAerialSweep', 'Aerial Sweep', s(8), 'A rising, spinning sweep.', hit(6, 1, 1, {}, { element: 'light' })),
  A('smCounterattack', 'Counterattack', s(6), 'A guard and a counter.', self('smCounterStance', 'Counter', 1, { def: 8, skl: 8 }), cd(2)),
  // ── Mii Fighters ──
  A('smShotPut', 'Shot Put', s(8), 'A heavy iron ball thrown in an arc.', shot('str', 10, 1, 3)),
  A('smFlashingMachPunch', 'Flashing Mach Punch', s(10), 'A blur of punches.', hit(2, 1, 1, {}, { hits: 3 })),
  A('smHelicopterKick', 'Helicopter Kick', s(8), 'A spinning, rising kick.', hit(6, 1, 1)),
  A('smHeadOnAssault', 'Head-On Assault', s(12), 'A flip and a head-first plunge.', blast('str', 10, 1, 3, 0, { move: true }), cd(2)),
  A('smGaleStrike', 'Gale Strike', s(8), 'A whirlwind from a sword swing.', shot('str', 6, 1, 4, { push: 1 })),
  A('smShurikenOfLight', 'Shuriken of Light', m(6), 'A spinning star of light.', shot('mag', 6, 1, 4, {}, { element: 'light' })),
  A('smStoneScabbard', 'Stone Scabbard', s(10), 'An upward slash and a stone-heavy plunge.', hit(8, 1, 1)),
  A('smPowerThrust', 'Power Thrust', s(10), 'A thrusting dash.', hit(6, 1, 3, { move: true })),
  A('smChargeBlast', 'Charge Blast', m(10), 'A charged energy shot.', shot('mag', 10, 1, 4), cd(1)),
  A('smGrenadeLaunch', 'Grenade Launch', s(8), 'A lobbed grenade.', blast('skl', 6, 1, 4, 1)),
  A('smLunarLaunch', 'Lunar Launch', s(6), 'A jump on cannon recoil.', { target: 'tile', range: [2, 4], move: true }, cd(1)),
  A('smEchoReflector', 'Echo Reflector', m(6), 'A reflecting shield.', self('smReflector', 'Reflector', 1, { res: 10, def: 4 }), cd(2)),
  // ── Companions and forms ──
  A('smPikminCharge', 'Fire Charge', s(4), 'A fiery little charge.', hit(2, 1, 1, st('burn', 1, 40), { element: 'fire' })),
  A('smPikminSpark', 'Spark Throw', s(4), 'Thrown far, crackling.', shot('str', 2, 1, 3, st('shock', 1, 30), { element: 'lightning' })),
  A('smPikminSplash', 'Bubble Splash', s(4), 'A wet slap that drenches.', hit(2, 1, 1, {}, { element: 'water' })),
  A('smPikminPoison', 'Poison Nip', s(4), 'A quick, poisonous nip.', hit(1, 1, 1, st('poison', 3))),
  A('smPikminSlam', 'Purple Slam', s(6), 'A heavy slam that pins.', hit(4, 1, 1, st('root', 1, 60))),
  A('smEigaon', 'Eigaon', m(12), 'A great curse of darkness.', blast('mag', 12, 1, 4, 1, st('curse', 2, 30), { element: 'dark' }), cd(1)),
  A('smTetrakarn', 'Tetrakarn', m(8), 'A barrier that turns blows back on the attacker.', ally('smTetrakarn', 'Tetrakarn', 1, { def: 12 }, 3), cd(2)),
  A('smArseneWing', 'Wing Slash', s(10), 'A sweep of black wings.', ring('str', 8, 1, {}, { element: 'dark' }), cd(1)),
];

// ───────────────────────── Special abilities (engine/smash.ts) ─────────────────────────

const SPECIALS: AbilityDef[] = [
  Q('smInhale', 'Inhale', s(8), 'Kirby inhales an adjacent foe (STR + 4) and copies one of its abilities for the rest of the battle (one at a time; never an ultimate or a deity\'s).', cd(1)),
  Q('smSuperInflate', 'Super Inflate', m(30), 'Kirby inflates into Gigantic Kirby (size 3) for 3 turns, if there is room. Once per battle.', { oncePerBattle: true }),
  Q('smShedSuit', 'Shed the Power Suit', m(10), 'Samus sheds her suit and fights on as Zero Suit Samus for the rest of the battle. Once per battle.', { oncePerBattle: true }),
  Q('smSuitUp', 'Suit Up', m(10), 'Wearing the Power Suit, Zero Suit Samus suits up and fights on as Samus for the rest of the battle. Once per battle.', { oncePerBattle: true }),
  Q('smMegaEvolveX', 'Mega Evolution', m(30), 'Charizard mega-evolves into Mega Charizard X for the rest of the battle, if there is room. Once per battle.', { oncePerBattle: true }),
  Q('smAegisSwap', 'Swap', s(6), 'Pyra and Mythra trade places in the Aegis: she becomes the other for the rest of the battle (or until she swaps back). Once a turn, without using her action.', { perTurn: true, freeAction: true }),
  Q('smOneWingedAngel', 'One-Winged Angel', m(20), 'Below 40% HP: Sephiroth takes his One-Winged form for the rest of the battle. Once per battle.', { oncePerBattle: true }),
  Q('smDevilGeneAwaken', 'Devil Gene', m(15), 'Below 50% HP: Kazuya becomes Devil Kazuya for the rest of the battle, if there is room. Once per battle.', { oncePerBattle: true }),
  Q('smPokemonSwitch', 'Pokémon Switch', m(8), 'Sends out the next of his Pokémon (Squirtle, Ivysaur, Charizard) to fight beside him for 3 turns (computer-controlled). One at a time (two with the Poké Ball Belt).', cd(2)),
  Q('smPikminPluck', 'Pikmin Pluck', s(6), 'Plucks a Pikmin (red, yellow, blue, white or purple) to fight beside him for 4 turns (computer-controlled). Up to three at once.', cd(1)),
  Q('smCallLuma', 'Call Luma', m(10), 'A Luma comes to Rosalina\'s side for the rest of the battle (computer-controlled). Only one at a time.', cd(3)),
  Q('smSummonArsene', 'Arsène', m(10), 'With a full Rebellion Gauge: Arsène appears beside Joker for 3 turns (computer-controlled). Once per battle.', { oncePerBattle: true }),
  Q('smCommandSelection', 'Command Selection', m(15), 'A spell drawn at random from twenty: Sizz, Sizzle, Bang, Kaboom, Flame Slash, Kacrackle Slash, Hatchet Man, Whack, Thwack, Heal, Oomph, Psyche Up, Acceleratle, Bounce, Snooze, Zoom, Kaclang, Metal Slash, Hocus Pocus, Magic Burst or Kamikazee (which defeats Hero; normal permadeath applies).', cd(1)),
  Q('smMine', 'Mine', s(6), 'Mines an adjacent wall, mountain, forest, Crafted Block or Mining Deposit: it becomes plain ground and Steve gets an Ore.', {}),
  Q('smCraft', 'Craft', s(8), 'Spends 2 Ore (or a Redstone) to craft: a Diamond Sword if he has none, otherwise +6 Might for this battle, or Diamond Armor (+8 DEF this battle).', cd(1)),
  Q('smSwarmTransformation', 'Swarm Transformation', m(15), 'Master Core becomes its next form (Core → Giant → Beast → Edges → Fortress → Core), keeping its level, if there is room.', cd(2)),
  Q('smShadowReplication', 'Shadow Replication', m(20), 'Master Shadow copies a unit within 6: its shape, kit and 90% of its stats (at least 40 HP), darkened, for the rest of the battle. Not deities.', { oncePerBattle: true }),
  Q('smPuppetCreation', 'Puppet Creation', m(30), 'A light puppet of a unit within 6 (not a deity, boss or commander) fights for Galeem for 3 turns at 60% strength.', cd(3)),
  Q('smDarkPuppetCreation', 'Dark Puppet Creation', m(30), 'A dark puppet of a unit within 6 (not a deity, boss or commander) fights for Dharkon for 3 turns at 60% strength.', cd(3)),
  Q('smConsumptionOfLight', 'Consumption of Light', m(25), 'Dharkon devours the light: every Radiant Ground and Divine Ground space on the field turns to Abyssal Ground, and he recovers 4% HP and MP for each.', cd(3)),
  Q('smDimensionalShift', 'Dimensional Shift', m(8), 'Tabuu teleports to an open space 2–8 away. Doesn\'t use his action.', { freeAction: true, perTurn: true }),
];

// ───────────────────────── Final Smashes ─────────────────────────

const FINALS: AbilityDef[] = [
  FS('smMarioFinale', 'Mario Finale', 'Sweeping twin waves of fire.', blast('mag', 22, 1, 4, 2, st('burn', 2), { element: 'fire' })),
  FS('smPoltergust', 'Poltergust G-00.0', 'It sucks foes in and blasts them away.', ring('mag', 18, 3, { pull: 1 })),
  FS('smPeachBlossom', 'Peach Blossom', 'Foes fall asleep; peaches heal the princess.', ring('mag', 12, 4, { ...st('sleep', 2), heal: { pct: 0.3 } })),
  FS('smDaisyBlossom', 'Daisy Blossom', 'Foes fall asleep; daisies heal the princess.', ring('mag', 12, 4, { ...st('sleep', 2), heal: { pct: 0.3 } })),
  Q('smGigaBowserPunch', 'Giga Bowser Punch', {}, 'Final Smash: Bowser becomes Giga Bowser (if there is room) for 2 turns and throws a colossal punch: STR + 28 to a foe within 3 (or every foe within 2 without the room to transform). Needs a full Final Smash gauge; once per battle.', { ultimate: true, oncePerBattle: true }),
  FS('smDoctorFinale', 'Doctor Finale', 'A sweeping barrage of giant Megavitamins.', blast('mag', 20, 1, 4, 2)),
  FS('smGrandStar', 'Grand Star', 'An expanding, damaging star.', ring('mag', 20, 3, {}, { element: 'light' })),
  FS('smShadowMarioPaint', 'Shadow Mario Paint', 'Persistent, damaging paint.', blast('str', 16, 1, 4, 2, { terrain: 'inkedGround', terrainTurns: 3 })),
  FS('smPeteyPiranha', 'Petey Piranha', 'Petey captures and pummels foes.', blast('str', 20, 1, 3, 1, st('root', 2))),
  FS('smStampede', 'Stampede!', 'A herd of charging Yoshis.', blast('str', 20, 1, 5, 2)),
  FS('smWarioMan', 'Wario-Man', 'Wario transforms and goes wild.', ring('str', 22, 2)),
  FS('smJungleRush', 'Jungle Rush', 'A devastating string of punches.', hit(26, 1, 1, { push: 3 })),
  FS('smHyperRocketbarrel', 'Hyper Rocketbarrel', 'A high-speed aerial barrage.', blast('str', 18, 1, 5, 1, { move: true })),
  FS('smBlastOMatic', 'Blast-O-Matic', 'A beam across the battlefield from Crocodile Isle.', blast('str', 22, 2, 7, 1)),
  FS('smZeroLaser', 'Zero Laser', 'A massive long-range beam.', blast('mag', 24, 1, 7, 1)),
  FS('smPhazonLaser', 'Phazon Laser', 'A corrupting Phazon beam.', blast('mag', 22, 1, 7, 1, { ...st('poison', 3), terrain: 'phazonPool', terrainTurns: 3 }, { element: 'dark' })),
  FS('smPlasmaScream', 'Plasma Scream', 'He captures a foe and blasts it at point-blank range.', shot('mag', 30, 1, 2, {}, { element: 'fire' })),
  FS('smUltraSword', 'Ultra Sword', 'Enormous sweeping sword strikes.', ring('str', 22, 3)),
  FS('smDarknessIllusion', 'Darkness Illusion', 'A high-speed aerial sword barrage.', hit(10, 1, 4, { move: true }, { hits: 3 })),
  FS('smDedeRush', 'Dede-Rush', 'Traps a foe in a cage and pounds it with the hammer.', hit(26, 1, 2, st('stun', 1))),
  FS('smTeamStarFox', 'Team Star Fox', 'An Arwing formation bombs the field.', blast('skl', 20, 2, 6, 2)),
  FS('smTeamStarWolf', 'Team Star Wolf', 'Wolfen fighters strafe the field.', blast('skl', 22, 2, 6, 2)),
  FS('smVoltTackle', 'Volt Tackle', 'A high-speed electrical charge.', blast('mag', 20, 1, 5, 1, st('shock', 1), { element: 'lightning' })),
  FS('smPuffUp', 'Puff Up', 'It swells enormously and shoves everyone away.', ring('mag', 16, 2, { push: 3 })),
  Q('smPsystrike', 'Psystrike', {}, 'Final Smash: Mewtwo mega-evolves into Mega Mewtwo Y for the rest of the battle (if there is room) and fires a psychic blast: MAG + 24 to every foe within 3 (vs RES), Stunned for a turn. Needs a full Final Smash gauge; once per battle.', { ultimate: true, oncePerBattle: true }),
  FS('smTripleFinish', 'Triple Finish', 'Squirtle, Ivysaur and Charizard combine Hydro Pump, Solar Beam and Fire Blast.', blast('mag', 24, 2, 6, 1, {}, { hits: 1 })),
  Q('smAuraStorm', 'Aura Storm', {}, 'Final Smash: Lucario mega-evolves into Mega Lucario for the rest of the battle (if there is room) and fires a massive Aura beam: MAG + 24 to every foe within 3 of a line toward the nearest foe (approximated: foes within 3). Needs a full Final Smash gauge; once per battle.', { ultimate: true, oncePerBattle: true }),
  FS('smSecretNinjaAttack', 'Secret Ninja Attack', 'A rapid sequence of unavoidable ninja strikes.', blast('skl', 22, 1, 4, 1, {}, { pierce: 0.3 })),
  FS('smMaxMaliciousMoonsault', 'Max Malicious Moonsault', 'A capture, a run off the ropes and a Moonsault.', hit(30, 1, 2, st('stun', 1))),
  FS('smCriticalHit', 'Critical Hit', 'An extremely powerful single sword strike.', hit(32, 1, 3, { move: true })),
  FS('smRoyCriticalHit', 'Critical Hit', 'A fiery, all-out sword assault.', hit(30, 1, 3, { move: true, ...st('burn', 2) }, { element: 'fire' })),
  FS('smAwakeningAether', 'Awakening Aether', 'A devastating leaping sword combination.', hit(14, 1, 3, { move: true }, { hits: 2 })),
  FS('smGreatAether', 'Great Aether', 'He launches foes into a massive sword assault.', blast('str', 24, 1, 2, 1)),
  FS('smPairUp', 'Pair Up', 'Robin and Chrom attack together.', blast('mag', 22, 1, 4, 1)),
  FS('smTorrentialRoar', 'Torrential Roar', 'Corrin transforms and floods the field.', ring('mag', 18, 3, { push: 1 }, { element: 'water' })),
  FS('smRupturedHeaven', 'Progenitor God Ruptured Heaven', 'A divine sword strike empowered by Sothis.', blast('str', 26, 1, 3, 1, {}, { sacred: true, element: 'light' })),
  FS('smLightningChariot', 'Lightning Chariot', 'The chariot of light charges through enemy lines.', blast('str', 22, 1, 6, 1, { move: true }, { element: 'light' })),
  FS('smDarkPitStaff', 'Dark Pit Staff', 'A powerful piercing beam.', shot('skl', 30, 2, 7, {}, { pierce: 0.4 })),
  FS('smBlackHoleLaser', 'Black Hole Laser', 'A black hole pulls foes together; a laser blasts them.', blast('mag', 26, 1, 5, 2, { pull: 1 }, { element: 'light', sacred: true })),
  FS('smPkStarstorm', 'PK Starstorm', 'Psychic meteors rain down.', blast('mag', 22, 1, 5, 2)),
  FS('smDreamHome', 'Dream Home', 'A dream house is built around foes and explodes.', blast('str', 24, 1, 2, 1)),
  FS('smDreamTownHall', 'Dream Town Hall', 'A town hall is built around foes and explodes.', blast('str', 24, 1, 2, 1)),
  FS('smChainAttack', 'Chain Attack', 'Dunban and Riki join in a coordinated assault.', hit(12, 1, 2, {}, { hits: 3 })),
  FS('smBurningSword', 'Burning Sword', 'A colossal fire strike.', blast('mag', 26, 1, 4, 1, st('burn', 2), { element: 'fire' })),
  FS('smSacredArrow', 'Sacred Arrow', 'Beams of light rain across an area.', blast('mag', 22, 1, 6, 2, {}, { element: 'light', sacred: true })),
  FS('smBlueFalcon', 'Blue Falcon', 'The Blue Falcon runs a foe down.', hit(28, 1, 5, { move: true, push: 2 })),
  FS('smIceberg', 'Iceberg', 'A gigantic, damaging iceberg.', ring('mag', 16, 3, st('freeze', 1), { element: 'ice' })),
  FS('smOctopus', 'Octopus', 'He becomes a giant octopus and grabs everything nearby.', ring('str', 18, 2, st('root', 1))),
  FS('smEndOfDay', 'End of Day', 'Olimar escapes into space; nocturnal creatures swarm the foes below.', ring('str', 18, 3)),
  FS('smGuidedRoboBeam', 'Guided Robo Beam', 'A devastating tracking laser.', shot('mag', 30, 1, 7)),
  FS('smWiiFit', 'Wii Fit', 'A barrage of energy silhouettes.', blast('mag', 20, 1, 6, 1)),
  FS('smGigaMacRush', 'Giga Mac Rush', 'Giga Mac\'s devastating combination.', hit(10, 1, 2, { move: true }, { hits: 3 })),
  FS('smZapperPosse', 'NES Zapper Posse', 'A posse of arcade gunmen opens fire.', blast('skl', 20, 1, 5, 2)),
  FS('smKillerWail', 'Killer Wail', 'A huge sonic beam.', blast('skl', 22, 1, 6, 1, st('exposed', 2))),
  FS('smArmsRush', 'ARMS Rush', 'A storm of stretching punches from every ARMS fighter.', shot('str', 10, 1, 4, {}, { hits: 3 })),
  FS('smCoveringFire', 'Covering Fire', 'A helicopter bombardment.', blast('skl', 22, 2, 7, 2)),
  Q('smSuperSonicFS', 'Super Sonic', {}, 'Final Smash: the seven Chaos Emeralds turn Sonic into Super Sonic for 3 turns (if there is room), and he blazes through every foe within 3: STR + 18. Needs a full Final Smash gauge; once per battle.', { ultimate: true, oncePerBattle: true }),
  FS('smMegaLegends', 'Mega Legends', 'Every Mega Man fires at once.', blast('mag', 22, 1, 6, 1)),
  Q('smSuperPacManFS', 'Super Pac-Man', {}, 'Final Smash: Pac-Man grows into Super Pac-Man for 3 turns (if there is room) and chomps every foe within 2: STR + 18. Needs a full Final Smash gauge; once per battle.', { ultimate: true, oncePerBattle: true }),
  FS('smShinkuHadoken', 'Shinku Hadoken', 'A gigantic fireball of ki.', blast('mag', 24, 1, 6, 1)),
  FS('smShinryuken', 'Shinryuken', 'A flaming, tornado-raising uppercut.', hit(30, 1, 1, st('burn', 2), { element: 'fire' })),
  FS('smOmnislash', 'Omnislash', 'A devastating storm of sword strikes.', hit(12, 1, 3, { move: true }, { hits: 3 })),
  FS('smInfernalClimax', 'Infernal Climax', 'Time stops for every foe, and Gomorrah devours them.', ring('mag', 20, 3, st('root', 1), { element: 'dark' })),
  FS('smGrandCross', 'Grand Cross', 'Foes are trapped in a sacred coffin that is then destroyed.', blast('mag', 24, 1, 3, 1, {}, { element: 'light', sacred: true })),
  FS('smAllOutAttack', 'All-Out Attack', 'The Phantom Thieves strike together.', ring('str', 22, 2)),
  FS('smGigaslash', 'Gigaslash', 'A massive, lightning-charged sword strike.', blast('str', 24, 1, 4, 1, {}, { element: 'lightning' })),
  FS('smMightyJinjonator', 'The Mighty Jinjonator', 'A giant Jinjo charges in.', hit(30, 1, 5, {})),
  FS('smTripleWolf', 'Triple Wolf', 'Three Power Waves and a Power Geyser.', blast('str', 22, 1, 5, 1)),
  FS('smHouseOfBoom', 'House of Boom', 'A house of TNT is built around foes and lit.', blast('str', 24, 1, 3, 1, { terrain: 'flames', terrainTurns: 2 })),
  FS('smSupernova', 'Supernova', 'A cataclysmic blast of magic with debilitating effects.', ring('mag', 22, 3, st('silence', 2), { element: 'dark' })),
  FS('smFinalBlaster', 'Final Blaster', 'A barrage of demonic lasers.', blast('mag', 24, 1, 7, 1, {}, { element: 'dark' })),
  FS('smSealingTheKeyhole', 'Sealing the Keyhole', 'Foes are sealed behind a magical door.', blast('mag', 22, 1, 4, 1, st('stun', 1), { element: 'light', sacred: true })),
  FS('smOmegaBlitz', 'Omega Blitz', 'A powerful physical combination.', hit(28, 1, 3, { move: true })),
  FS('smFinalEdge', 'Final Edge', 'Many blades of energy fly out.', blast('str', 20, 1, 5, 1)),
  FS('smFullBlast', 'Full Blast', 'A massive concentrated energy beam.', blast('mag', 22, 1, 6, 1)),
];

// ───────────────────────── Bosses (section 15) ─────────────────────────

const BOSS_KITS: AbilityDef[] = [
  // Master Hand
  A('smFingerGun', 'Finger Gun', s(8), 'Three shots from the fingertip.', shot('str', 4, 1, 6, {}, { hits: 3 })),
  A('smHandSlam', 'Hand Slam', s(12), 'The hand crushes a 3×3 area.', blast('str', 12, 1, 4, 1), cd(1)),
  A('smFingerWalk', 'Finger Walk', s(10), 'It walks across the field, crushing foes in its path.', hit(8, 1, 4, { move: true })),
  A('smFlyingPunch', 'Flying Punch', s(15), 'A charging punch across the battlefield.', hit(14, 1, 6, { move: true, push: 2 }), cd(2)),
  A('smCrushingGrip', 'Crushing Grip', s(12), 'It grabs and squeezes a foe.', hit(10, 1, 2, st('root', 2)), cd(2)),
  A('smFingerLaser', 'Finger Laser', m(15), 'Beams from every fingertip.', blast('mag', 10, 1, 6, 1, {}, { element: 'light' }), cd(1)),
  A('smPlatformCreation', 'Platform Creation', m(20), 'It raises temporary Smash Platforms.', { target: 'tile', range: [1, 6], radius: 1, terrain: 'smashPlatform', terrainTurns: 4 }, cd(3)),
  A('smMasterfulSweep', 'Masterful Sweep', s(25), 'A sweep across a wide area.', ring('str', 12, 2, { push: 2 }), cd(3)),
  ULT('smBattlefieldCreator', 'Battlefield Creator', m(50), 'It reshapes a section of the field, raising defensive Smash Platforms and crushing whoever stands there.',
    blast('str', 20, 1, 6, 2, { terrain: 'smashPlatform', terrainTurns: 4 })),
  // Crazy Hand
  A('smCrawlingFingers', 'Crawling Fingers', s(8), 'It scuttles erratically through foes.', hit(6, 1, 4, { move: true })),
  A('smFrenziedSlam', 'Frenzied Slam', s(12), 'It slams the ground again and again.', ring('str', 6, 2, {}, { hits: 2 }), cd(1)),
  A('smBombScatter', 'Bomb Scatter', m(15), 'Bombs rain across an area.', blast('mag', 10, 1, 6, 2), cd(2)),
  A('smCrushingSeizure', 'Crushing Seizure', s(15), 'It grabs a foe and crushes it.', hit(14, 1, 2), cd(2)),
  A('smChaoticLaser', 'Chaotic Laser', m(18), 'Lasers in every direction.', ring('mag', 10, 4), cd(2)),
  A('smViolentTremor', 'Violent Tremor', s(20), 'It shakes the ground until walls crack.', ring('str', 10, 3, st('stun', 1, 30)), cd(3)),
  A('smSpatialDistortion', 'Spatial Distortion', m(25), 'Space folds: unstable Subspace Rifts open.', { target: 'tile', range: [1, 6], radius: 1, terrain: 'subspaceRift', terrainTurns: 4 }, cd(3)),
  ULT('smTotalDisorder', 'Total Disorder', m(50), 'Destruction across a large area: structures fall, the ground is rearranged.', ring('mag', 20, 4, st('confuse', 2))),
  // Giga Bowser
  A('smGigaFlameBreath', 'Giga Flame Breath', m(15), 'A huge cone of fire.', blast('mag', 12, 1, 3, 2, st('burn', 2, 50), { element: 'fire' }), cd(1)),
  A('smColossalClaw', 'Colossal Claw', s(10), 'A sweeping claw.', ring('str', 8, 1)),
  A('smGigaBowserBomb', 'Giga Bowser Bomb', s(20), 'He leaps and crushes a 5×5 area.', blast('str', 14, 1, 4, 2, { move: true }), cd(3)),
  A('smWhirlingFortressGiga', 'Whirling Fortress', s(15), 'His spinning shell batters everything around him.', ring('str', 10, 2), cd(2)),
  A('smGiganticBite', 'Gigantic Bite', s(12), 'A crushing bite.', hit(14, 1, 1), cd(1)),
  A('smTyrantsRoar', "Tyrant's Roar", s(15), 'A roar that terrifies.', { target: 'foes', radius: 3, ...st('fear', 2) }, cd(3)),
  A('smFrozenSmash', 'Frozen Smash', m(15), 'A heavy, freezing blow.', hit(12, 1, 1, st('freeze', 1), { element: 'ice' }), cd(2)),
  ULT('smGigaDestruction', 'Giga Destruction', s(40), 'A devastating punch across a large section of the field.', blast('str', 24, 1, 5, 2)),
  // Tabuu
  A('smChainOfLight', 'Chain of Light', m(12), 'A chain of light drags a distant foe in.', shot('mag', 6, 2, 7, { pull: 3 }, { element: 'light' }), cd(1)),
  A('smSubspaceBlade', 'Subspace Blade', m(10), 'A great blade of energy.', hit(10, 1, 3, {}, { element: 'light' })),
  A('smGoldenBracket', 'Golden Bracket', m(15), 'A golden frame traps and crushes a foe.', shot('mag', 12, 1, 6, st('root', 2), { element: 'light' }), cd(2)),
  A('smEyeLaser', 'Eye Laser', m(20), 'A beam across a long line of spaces.', blast('mag', 14, 1, 8, 1), cd(2)),
  A('smSubspaceImprisonment', 'Subspace Imprisonment', m(25), 'A foe is turned into an immobile trophy.', { target: 'foe', range: [1, 5], ...st('stun', 2) }, cd(4)),
  A('smWingedBarrage', 'Winged Barrage', m(25), 'Wings of light launch a storm of projectiles.', ring('mag', 10, 4, {}, { element: 'light' }), cd(3)),
  ULT('smOffWaves', 'Off Waves', m(80), 'Three expanding waves of destructive energy cross the battlefield (fliers and barriers fare better: they are part of the hit).',
    ring('mag', 10, 8, {}, { hits: 3 })),
  // Master Core
  A('smCorePulse', 'Core Pulse', m(12), 'A pulse of energy from the nucleus.', ring('mag', 8, 2, {}, { element: 'dark' }), cd(1)),
  A('smGiantsCrush', "Giant's Crush", s(20), 'Massive area damage from the giant\'s fists.', blast('str', 14, 1, 4, 2), cd(2)),
  A('smBeastsRampage', "Beast's Rampage", s(18), 'It charges through the enemy formation.', hit(12, 1, 6, { move: true, push: 1 }), cd(2)),
  A('smBladedTempest', 'Bladed Tempest', s(16), 'Floating swords strike many targets.', ring('str', 8, 3, {}, { hits: 2 }), cd(2)),
  A('smLivingFortress', 'Living Fortress', m(20), 'Swarm walls rise and Swarm Terrain spreads.', { target: 'tile', range: [1, 5], radius: 1, terrain: 'swarmTerrain', terrainTurns: 5 }, cd(2)),
  ULT('smSwarmUnleashed', 'Swarm Unleashed', m(75), 'Swarm manifestations of the Master Giant, Beast and Edges fight for Master Core for 3 turns.'),
  // Galeem
  A('smRadiantBeams', 'Radiant Beams', m(15), 'Countless sacred projectiles.', blast('mag', 10, 1, 7, 1, {}, { element: 'light', sacred: true }), cd(1)),
  A('smWingsOfLight', 'Wings of Light', m(20), 'The wings sweep a huge area.', ring('mag', 10, 3, { push: 1 }, { element: 'light', sacred: true }), cd(2)),
  A('smRadiantOrbs', 'Radiant Orbs', m(18), 'Explosive orbs of light.', blast('mag', 12, 1, 6, 1, { terrain: 'radiantGround', terrainTurns: 4 }, { element: 'light', sacred: true }), cd(2)),
  A('smDivineCrossfire', 'Divine Crossfire', m(25), 'Intersecting beams across the battlefield.', blast('mag', 14, 1, 8, 2, {}, { element: 'light', sacred: true }), cd(3)),
  A('smSacredDomination', 'Sacred Domination', m(25), 'Holy control seizes a weakened foe.', shot('mag', 4, 1, 6, st('confuse', 2), { element: 'light' }), cd(3)),
  A('smLightRestoration', 'Light Restoration', m(20), 'Galeem draws on Radiant Ground.', { target: 'self', heal: { pct: 0.15 } }, cd(3)),
  ULT('smWorldConsumedByLight', 'World Consumed by Light', m(100), 'An enormous barrage of light across the field; darkness is purified and Radiant Ground spreads.',
    ring('mag', 22, 8, { terrain: 'radiantGround', terrainTurns: 5 }, { element: 'light', sacred: true })),
  // Dharkon
  A('smAbyssalTendrils', 'Abyssal Tendrils', m(12), 'Dark appendages strike many foes.', ring('mag', 8, 3, {}, { element: 'dark' }), cd(1)),
  A('smDarkEyeBeam', 'Dark Eye Beam', m(20), 'A powerful beam from the eye.', shot('mag', 18, 2, 8, {}, { element: 'dark' }), cd(2)),
  A('smDimensionalTear', 'Dimensional Tear', m(25), 'Damaging rifts open in space.', blast('mag', 12, 1, 6, 1, { terrain: 'abyssalGround', terrainTurns: 4 }, { element: 'dark' }), cd(2)),
  A('smShadowOrbs', 'Shadow Orbs', m(18), 'Explosive orbs of darkness.', blast('mag', 12, 1, 6, 1, {}, { element: 'dark' }), cd(1)),
  A('smAbyssalGrasp', 'Abyssal Grasp', m(15), 'Every foe in an area is held fast.', blast('mag', 4, 1, 6, 1, st('root', 2), { element: 'dark' }), cd(2)),
  ULT('smWorldConsumedByDarkness', 'World Consumed by Darkness', m(100), 'Massive darkness across the field: sacred ground turns abyssal, foes lose their blessings and are Weakened.',
    ring('mag', 22, 8, { ...st('weaken', 3), terrain: 'abyssalGround', terrainTurns: 5 }, { element: 'dark' })),
  // The combined ultimate (Eternal Conflict)
  Q('smEndOfEverything', 'The End of Everything', m(100), 'With Galeem and Dharkon within 5 of each other (Eternal Conflict): waves of light and darkness hit every foe for MAG + 30 (mixed light and dark, vs RES), destroy temporary summons and barriers, strip foes\' blessings, spread Radiant and Abyssal Ground, and give both +10 MAG and RES for 3 turns. Costs 100 MP from each. Ultimate: once per battle.', { ultimate: true, oncePerBattle: true }),
];

export const ABILITIES: AbilityDef[] = [...SIGNATURE, ...SPECIALS, ...FINALS, ...BOSS_KITS];
/** Final Smash ids (they need a full gauge). */
export const FINAL_SMASHES = new Set(FINALS.map((a) => a.id));
/** Boss ultimates (no gauge needed). */
export const BOSS_ULTIMATES = new Set(BOSS_KITS.filter((a) => a.ultimate).map((a) => a.id));
