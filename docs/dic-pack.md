# The Legend of Zelda — DiC Animated Series Micro Pack (user spec, condensed)

Based on the 1989 DiC animated series: the central characters and the series' own versions of Link, Zelda and Ganon.
- No new ordinary monsters, generics or campaign mechanics.
- King Harkinian reuses his CD-i entry (`kingHarkinian`, from docs/cdi-pack.md), with an animated-series alternate look. No art was supplied for that look, so the CD-i art stays until the user sends some.
- Every unit is recruitable (the standing rule). Stats and abilities are custom adaptations.
- Build it together with the CD-i pack: same era, and it depends on Harkinian and the CD-i Link/Zelda/Ganon for supports.
- The Evil Jar is a character-specific mechanic, not a new system.

## Units (5)
| Character | Size | Rarity | Class |
|---|---|---|---|
| Link (DiC) | 1 | Legendary | Reckless Swordsman |
| Zelda (DiC) | 1 | Legendary | Warrior Princess |
| Spryte | 0 (Micro) | Epic | Fairy Companion |
| Ganon (DiC) | 2 | Mythic | Evil Sorcerer |
| Sing | 1 | Rare | Royal Bard |

- **Link.** "Well, Excuse Me, Princess!": when an adjacent ally misses, Link gets +3 STR/SKL until the end of his next turn (doesn't stack).
  - Sword Zap (4 MP): magic projectile from his sword, range 2–5.
  - Reckless Charge (6 STA): moves up to 3 and attacks for 150%, lowering his DEF for a while.
  - Shield Deflection (4 STA): reflects compatible projectiles.
  - Heroic Rescue (8 STA): moves toward an endangered ally and intercepts the next attack on them.
- **Zelda.** Independent Princess: +4 STR/SKL/SPD when no allied Link unit is within 3.
  - Royal Bow Shot (4 STA): high-Hit ranged attack.
  - Acrobatic Strike (6 STA): leaps over an adjacent enemy, then attacks.
  - Royal Counter (5 STA): counters the next melee strike.
  - Wisdom's Protection (12 MP): a magical barrier on nearby allies.
  - Royal Rescue (8 STA): frees an immobilised or captured ally.
- **Spryte** (Micro, natural flier; uses the existing Micro system). Fairy Affection: an allied Link sharing her space gets +3 SPD, +3 LCK and 3 HP a turn.
  - Fairy Dust (5 MP): heals an ally.
  - Fairy Flash (6 MP): blinds an adjacent enemy.
  - Fairy Lift (8 MP): helps a size-1 ally across a small gap.
  - Protective Spark (10 MP): negates the next attack on her current host.
  - Fairy Distraction (4 MP): an enemy −25 Hit.
- **Ganon.** Evil Jar: allied ordinary monsters that are defeated have a 25% chance of being stored in the jar, and can be redeployed mid-battle at reduced HP.
  - Dark Zap (6 MP): magic projectile.
  - Sorcerer's Teleport (5 MP): teleports up to 5 spaces.
  - Monster Summoning (15 MP): summons an existing ordinary monster.
  - Evil Jar Release (12 MP): redeploys a stored monster at 50% HP.
  - Magical Imprisonment (15 MP): traps an enemy for 2 turns.
  - Triforce of Power (25 MP): +8 STR/MAG/DEF/RES for a while.
- **Sing.** Royal Performer: her music gives nearby allies +2 LCK and a little STA.
  - Bard's Melody (5 MP): restores allied STA.
  - Distracting Performance (6 MP): lowers enemy SKL.
  - Inspiring Song (8 MP): nearby allies +3 STR/MAG.
  - Lute Strike (3 STA): basic melee.

## Stats (HP STR MAG SKL SPD DEF RES LCK CON MOV STA MP)
- Link 34 20 14 17 19 12 10 14 10 7 45 40
- Zelda 30 16 20 24 22 10 18 17 8 7 40 55
- Spryte 15 1 24 17 25 2 20 23 1 9 15 65
- Ganon 95 25 38 20 14 23 30 6 25 6 40 110
- Sing 24 7 15 18 14 5 12 20 6 5 25 40

## Equipment
| Item | Slot | Rarity | Effect |
|---|---|---|---|
| Magical Zap Sword | Main | Legendary | 21 Might; sword projectiles at any HP |
| Princess's Bow | Main | Epic | 18 Might; +20 Hit |
| Princess's Adventuring Clothes | Body | Epic | +4 SPD, +3 DEF, +2 RES |
| Ganon's Sorcerer Robes | Body | Legendary | +8 MAG, +6 RES |
| Evil Jar | Accessory | Mythic | Stores and redeploys defeated allied monsters |
| Spryte's Fairy Wand | Main | Epic | Micro-compatible magic weapon; better healing |
| Sing's Lute | Main | Rare | Stronger musical support |

The Triforce of Wisdom and of Power, shields, bombs, boomerangs and the rest reuse existing entries.

## Returning units in its encounters
King Harkinian, Moblins, Goriya, Stalfos, Gibdo, Octoroks, Tektites, Keese, Rope, Aquamentus, Gleeok.

There's no campaign of its own: put its units into the CD-i campaign's pools and events, or a few DiC-themed nodes there.

## Supports
Pairs:
- DiC Link × DiC Zelda S
- DiC Link × Spryte S
- DiC Zelda × Spryte S
- DiC Zelda × Harkinian S
- DiC Zelda × Sing A
- DiC Link × Sing A
- DiC Link × CD-i Link S
- DiC Zelda × CD-i Zelda S
- DiC Zelda × EoW Zelda S
- Spryte × Navi S
- Spryte × Tatl S
- Spryte × Ciela S
- Sing × Kass S
- Sing × Octavo A
- DiC Ganon × CD-i Ganon S
- DiC Ganon × Wizzro A

Groups:

| Group | Bonus |
|---|---|
| DiC Link, Zelda, Spryte | Adventures in Hyrule: +3 STR/MAG/SPD within 3 |
| DiC Link, CD-i Link, Hero of Hyrule | Classic Heroes: sword projectiles −25% MP. "Hero of Hyrule" is the Original Hyrule / Zelda II Link; find his id. |
| Spryte, Navi, Tatl | Fairy Companions: fairy support abilities +30% |
| DiC Ganon, CD-i Ganon | Evil Incarnate: monster summoning −25% MP |

## Commanders
| Commander | Starting army | Bonus |
|---|---|---|
| DiC Link | Link, Zelda, Spryte | Sword projectile damage +25% |
| DiC Zelda | Zelda, Spryte, Hyrule Archer | Ranged attacks +15 Hit, +10 Avoid |
| DiC Ganon | Ganon, Moblin, Goriya | Higher Evil Jar restore chance |

## Art (art_sources/dic/)
- linkDiC.jpg, zeldaDiC.png, spryte.webp, ganonDiC.jpg, sing.webp: Sing is the black-haired princess.
- These are TV screen captures with full painted backgrounds, not cut-outs. Cut each character out cleanly with Pillow and NumPy (rembg is not allowed). Mask from colour and edges, with hand-tuned polygons where needed, as was done for earlier screenshots. If a clean cut-out isn't possible, keep the scene but crop tightly and vignette it, and say so.
- harkinianDiC_alt.webp: the animated King Harkinian, an alt art for `kingHarkinian` (screenshot with a background; cut out the same way).
