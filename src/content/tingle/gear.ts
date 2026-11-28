import type { GearDef, GearSlotKind, ItemDef, Rarity } from '../../engine/types';

const PRICE: Record<Rarity, number> = { common: 100, uncommon: 250, rare: 450, epic: 800, legendary: 1400, mythic: 3000 };
const g = (id: string, name: string, slot: GearSlotKind, rarity: Rarity, stats: GearDef['stats'], desc: string, tg: string[] = [], extra: Partial<GearDef> = {}): GearDef =>
  ({ id, name, slot, rarity, price: PRICE[rarity], stats, desc, unique: true, ...(tg.length ? { tg } : {}), ...extra });

// The spec's armour, accessories and balloon mounts (effects tagged `tg` live in engine/tingle.ts). Anyone who can
// ride can take a balloon, the Tingle Island workers included.
export const GEAR: GearDef[] = [
  // ── Heads ──
  g('scarecrowHat', 'Scarecrow Hat', 'head', 'rare', { avoid: 5 }, '+5 Avoid; immune to Fear.', ['fearImmune']),
  g('lionsMane', "Lion's Mane", 'head', 'epic', { str: 4, res: 4 }, '+4 STR and RES; resists Fear (it lasts 1 turn at most).', ['fearResist']),
  g('rupeeCrown', 'Rupee Crown', 'head', 'legendary', { lck: 8 }, '+8 LCK; battles yield 20% more Rupees.', ['rupees20']),
  // ── Bodies ──
  g('strawBody', 'Straw Body', 'body', 'rare', { def: 2 }, '+2 DEF; physical projectiles deal 30% less to the wearer, fire 50% more.', ['straw']),
  g('burikisMetalShell', "Buriki's Metal Shell", 'body', 'epic', { def: 12, spd: -2 }, '+12 DEF, −2 SPD.'),
  g('anklesPinkSuit', "Ankle's Pink Suit", 'body', 'rare', { def: 3 }, '+3 DEF; the wearer\'s repairs restore 20% more.', ['repair20']),
  g('knucklesBlueSuit', "Knuckle's Blue Suit", 'body', 'rare', { spd: 3, lck: 3 }, '+3 SPD and LCK.'),
  g('davidJrsWhiteSuit', "David Jr.'s White Suit", 'body', 'uncommon', {}, 'Non-combat abilities cost the wearer 15% less STA.', ['laborThrift']),
  // ── Accessories ──
  g('barklesCollar', "Barkle's Collar", 'accessory', 'rare', {}, 'Treasure and hidden-enemy detection reaches 2 spaces further.', ['detect2']),
  g('rupeePouch', 'Rupee Pouch', 'accessory', 'rare', {}, 'Battles yield 15% more Rupees.', ['rupees15']),
  g('islandTreasureChart', 'Island Treasure Chart', 'accessory', 'rare', { lck: 2 }, '+2 LCK; the wearer finds hidden enemies and traps within 4 (more with a nose or a map already).', ['detect4']),
  g('tingleStatue', 'Tingle Statue', 'accessory', 'epic', { lck: 5 }, '+5 LCK; battles yield 15% more Rupees. Kooloo-Limpah!', ['rupees15']),
  // ── The five Wind Waker Tingle Statues (rare treasures; all five in one run pay out at camp) ──
  g('dragonTingleStatue', 'Dragon Tingle Statue', 'accessory', 'rare', { str: 3 }, '+3 STR. One of the five Tingle Statues.', ['tingleStatue5']),
  g('forbiddenTingleStatue', 'Forbidden Tingle Statue', 'accessory', 'rare', { res: 3 }, '+3 RES. One of the five Tingle Statues.', ['tingleStatue5']),
  g('goddessTingleStatue', 'Goddess Tingle Statue', 'accessory', 'rare', { mag: 3 }, '+3 MAG. One of the five Tingle Statues.', ['tingleStatue5']),
  g('earthTingleStatue', 'Earth Tingle Statue', 'accessory', 'rare', { def: 3 }, '+3 DEF. One of the five Tingle Statues.', ['tingleStatue5']),
  g('windTingleStatue', 'Wind Tingle Statue', 'accessory', 'rare', { spd: 3 }, '+3 SPD. One of the five Tingle Statues.', ['tingleStatue5']),
  // ── The scarecrow add-on ──
  g('wanderingScarecrowCharm', 'Wandering Scarecrow Charm', 'accessory', 'rare', { mov: 1, avoid: 10 }, '+1 MOV, +10 Avoid.'),
  g('melodyKeepersCharm', "Melody Keeper's Charm", 'accessory', 'epic', {}, 'The wearer\'s music buffs last 1 turn longer.', ['melodyKeeper']),
  // ── Balloon mounts (alternatives to Tingle's Balloon) ──
  g('loveBalloon', 'Love Balloon', 'mount', 'epic', { mov: 2, avoid: 10 }, 'Flight, +2 MOV and +10 Avoid, but bows and slings deal double damage.', [],
    { effects: ['balloon', 'flight'], art: 'tingle', size: 1, unique: false }),
  g('twinBalloons', 'Twin Balloons', 'mount', 'rare', { mov: 2 }, 'Flight and +2 MOV. A spare balloon: bows and slings deal only 50% more (not double).', ['twinBalloons'],
    { effects: ['flight'], art: 'tingle', size: 1, unique: false }),
];

export const TINGLE_STATUES = ['dragonTingleStatue', 'forbiddenTingleStatue', 'goddessTingleStatue', 'earthTingleStatue', 'windTingleStatue'];

const it = (d: ItemDef): ItemDef => d;

// The spec's pack items (the specials resolved in engine/tingle.ts useTingleItem).
export const ITEMS: ItemDef[] = [
  it({ id: 'rupeeTonic', name: 'Rupee Tonic', kind: 'special', rarity: 'uncommon', price: 120, power: 0, uses: 1, desc: 'Restores 25% HP and MP.' }),
  it({ id: 'premiumRupeeTonic', name: 'Premium Rupee Tonic', kind: 'special', rarity: 'rare', price: 320, power: 0, uses: 1, desc: 'Restores 75% HP and MP.' }),
  it({ id: 'strawBundle', name: 'Straw Bundle', kind: 'special', rarity: 'common', price: 60, power: 0, uses: 2, desc: 'Restuffs a straw unit (the user or one next to it): +40% HP.' }),
  it({ id: 'tinScrap', name: 'Tin Scrap', kind: 'special', rarity: 'common', price: 60, power: 0, uses: 2,
    desc: 'Mechanical repair: a mechanical unit (the user or one next to it) recovers 40% HP.' }),
  it({ id: 'dogTreat', name: 'Dog Treat', kind: 'special', rarity: 'common', price: 40, power: 0, uses: 2, desc: 'A canine (the user or one next to it) recovers 30% HP and 15 STA.' }),
  it({ id: 'loveLetter', name: 'Love Letter', kind: 'special', rarity: 'uncommon', price: 150, power: 0, uses: 1, desc: 'Hand it to an adjacent ally: a big boost to your support with them.' }),
];
