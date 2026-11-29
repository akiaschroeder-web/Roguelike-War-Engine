# The Legend of Zelda — Tingle Micro Pack (+ Tingle Island add-on) (user spec, condensed)

Sources: Freshly-Picked Tingle's Rosy Rupeeland, Ripened Tingle's Balloon Trip of Love, Tingle's Balloon Fight DS (equipment), and The Wind Waker (the add-on).
- Tingle himself is the existing `tingle` (Majora pack), with his balloon and existing equipment. Spin-off appearances don't get new entries.
- No generic bodyguards or ordinary monsters, and no new campaign-wide systems. The content plugs into the existing systems through special encounters.
- Every unit is recruitable (the standing rule). Stats and abilities are custom adaptations.

## Units (9)
| Character | Size | Rarity | Class | Origin |
|---|---|---|---|---|
| Uncle Rupee | 2 | Mythic | Rupee Demon | Rosy Rupeeland |
| Pinkle | 1 | Epic | Rupee Assistant | Rosy Rupeeland |
| Barkle | 1 | Rare | Treasure Hound | Rosy Rupeeland |
| Kakashi | 1 | Rare | Scarecrow Adventurer | Balloon Trip |
| Buriki | 1 | Epic | Mechanical Guardian | Balloon Trip |
| Lion | 2 | Epic | Beast Warrior | Balloon Trip |
| Ankle | 1 | Rare | Tower Worker | Wind Waker |
| Knuckle | 1 | Rare | Island Explorer | Wind Waker |
| David Jr. | 1 | Uncommon | Reluctant Laborer | Wind Waker (not related to Tingle) |

- **Uncle Rupee** (economic manipulation and offensive magic). Strong in a rich army, weak in a poor one.
  - Rupee-Driven Existence:
    - He can pay Rupees instead of MP, at ₹10 per MP.
    - +1 MAG/RES per ₹1,000 in the treasury, up to +15.
    - Enemies give +50% Rupees, and he's immune to theft.
  - Abilities:
    - Rupee Blast (₹100): concentrated magic projectile.
    - Golden Barrier (₹200): absorbs the next 2 attacks.
    - Rupee Drain (10 MP): damages and generates Rupees.
    - Greed's Influence (₹300): charms an eligible enemy for a while.
    - Golden Offering (₹500): an ally +8 STR/MAG/DEF for 3 turns.
    - Wrath of Rupeeland (₹1,500): golden energy over a 5×5 area.
- **Pinkle.** Rupee Advisor: nearby allies earn +25% Rupees; merchants and repairs are 15% cheaper while she's in the army.
  - Pink Magic (5 MP): basic projectile.
  - Helpful Advice (4 MP): an ally +5 SKL/LCK.
  - Rupee Recovery (8 MP): recovers extra Rupees from a defeated enemy's space.
  - Golden Healing (₹100): heals 40% HP.
  - Emergency Funds (15 MP, once per battle): a few Rupees.
- **Kakashi** (evasion, distraction, crowd control). Stuffed with Straw: immune to bleed and poison; takes +50% fire; physical projectiles deal −30%.
  - Straw Strike (3 STA): basic melee.
  - Play Dead (5 STA): enemies ignore him for a while.
  - Scarecrow Stance (6 STA): frightens nearby ordinary beasts and fliers.
  - Straw Scatter (8 STA): blinds enemies within 2.
  - Restuff (10 STA): heals 30% HP.
- **Buriki** (mechanical tank). Mechanical Body: immune to poison, bleed, sleep and disease; −20% physical damage; repaired with existing mechanical repair items.
  - Mechanical Punch (4 STA): heavy strike.
  - Iron Guard (5 STA): double DEF until his next turn.
  - Mechanical Charge (8 STA): charges and displaces smaller enemies.
  - Emergency Repair (10 STA): heals 25% HP.
  - Overclock (12 STA): +6 STR/SPD for 3 turns.
- **Lion** (mobile physical attacker). Courage Within: each kill gives a Courage charge worth +2 STR/SPD, up to 5 per battle.
  - Claw Swipe (4 STA): adjacent attack.
  - Pounce (6 STA): leaps up to 3, then attacks.
  - Frightened Retreat (4 STA): retreats without provoking counters.
  - Courageous Roar (8 STA): removes fear from allies; frightens enemies.
  - King of Beasts (15 STA): spends Courage charges on a powerful finisher.
- **Barkle** (scouting and treasure). Treasure Sniffer: reveals buried treasure within 4 and hidden enemies within 2; more treasure from exploration encounters.
  - Bite (3 STA): basic attack.
  - Dig (4 STA): uncovers buried items.
  - Tracking Scent (5 STA): reveals a hidden enemy, which can't hide for 3 turns.
  - Fetch (4 STA): retrieves an unclaimed item within 4.
  - Protective Bark (6 STA): nearby enemies −Hit; allies +10 Avoid.
- **Ankle** (support, restoration, construction). Hardworking Brother: adjacent allies regain 5 STA a turn; repairs and construction +30%.
  - Hammer Strike (4 STA): basic attack.
  - Maintenance (6 STA): repairs an adjacent structure or mechanical unit.
  - Helping Hand (5 STA): an ally +15 STA.
  - Emergency Construction (10 STA): temporary wooden barricade.
  - Brotherly Encouragement (8 STA): nearby allies +3 DEF/LCK.
- **Knuckle** (exploration and treasure). Island Explorer: reveals hidden treasure within 3; exploration encounters +25% rewards.
  - Explorer's Strike (4 STA): basic attack.
  - Treasure Search (5 STA): reveals nearby hidden items.
  - Island Navigation (6 STA): no difficult-terrain penalties for 2 turns.
  - Hidden Shortcut (8 STA): moves through eligible obstacles.
  - Buried Fortune (10 STA, once per battle): a random treasure.
- **David Jr.** (utility, resource conservation). Unwilling Employee: +5 SPD/LCK below 50% HP; non-combat actions −25% STA.
  - Laborer's Strike (3 STA): basic attack.
  - Reluctant Assistance (4 STA): gives 10 STA to an adjacent ally.
  - Desperate Escape (5 STA): retreats up to 4 without provoking counters.
  - Heavy Lifting (6 STA): moves an eligible battlefield object.
  - Overworked (10 STA): an extra non-combat action this turn.

## Stats (HP STR MAG SKL SPD DEF RES LCK CON MOV STA MP)
- Uncle Rupee 100 15 40 25 12 24 32 40 25 5 40 100
- Pinkle 25 4 20 18 16 5 19 30 5 6 20 60
- Kakashi 28 10 0 15 18 5 12 18 4 6 35 0
- Buriki 48 22 0 14 7 26 12 10 18 5 55 0
- Lion 55 25 0 18 23 14 9 15 22 8 55 0
- Barkle 22 9 0 20 24 5 8 28 4 8 35 0
- Ankle 28 10 2 16 10 12 7 17 9 5 45 10
- Knuckle 26 9 3 19 18 7 8 24 7 7 35 15
- David Jr. 25 8 0 12 15 8 5 10 7 6 40 0

## Equipment
- Weapons:
  - Uncle Rupee's Scepter: main, Mythic; 32 magical Might; combat generates Rupees.
  - Pinkle's Wand: main, Epic; 16 magical Might; stronger healing and economic abilities.
  - Buriki's Iron Fists: two-handed, Epic; 24 Might; more structure damage.
  - Lion's Claws: main, Epic; 22 Might; more crit damage.
  - Tower Maintenance Hammer: main, Rare; 14 Might; repairs structures.
- Head:
  - Scarecrow Hat: Rare; +5 Avoid, fear immunity.
  - Lion's Mane: Epic; +4 STR/RES, fear resistance.
  - Rupee Crown: Legendary; +8 LCK, more Rupees.
- Body:
  - Straw Body: Rare; less projectile damage, more fire vulnerability.
  - Buriki's Metal Shell: Epic; +12 DEF, −2 SPD.
  - Ankle's Pink Suit: Rare; +3 DEF, repairs +20%.
  - Knuckle's Blue Suit: Rare; +3 SPD/LCK.
  - David Jr.'s White Suit: Uncommon; non-combat actions −15% STA.
- Accessories:
  - Barkle's Collar: Rare; treasure detection +2 range.
  - Rupee Pouch: Rare; Rupees +15%.
  - Island Treasure Chart: Rare; longer treasure detection.
  - Tingle Statue: Epic; +5 LCK, Rupees +15%.
- Mounts (alternatives to Tingle's existing balloon):
  - Love Balloon: Epic; size-1 flying mount, +2 MOV, +10 Avoid.
  - Twin Balloons: Rare; size-1 flying mount that survives one balloon-popping hit before losing flight.
- All three Tingle Island workers can use Tingle's balloon mounts.
- Pack items:
  - Rupee Tonic: restores 25% HP and MP.
  - Premium Rupee Tonic: restores 75% HP and MP.
  - Straw Bundle: repairs straw units.
  - Tin Scrap: repairs mechanical units, using the existing mechanical repair.
  - Dog Treat: restores HP and STA to canine units.
  - Love Letter: support EXP between two compatible units.
- The five Wind Waker Tingle Statues are rare treasures:
  - Dragon: +3 STR.
  - Forbidden: +3 RES.
  - Goddess: +3 MAG.
  - Earth: +3 DEF.
  - Wind: +3 SPD.
  - Collecting all five in a run gives ₹1,000 and a permanent +5 LCK to one chosen unit.

## New learnable abilities for the existing Tingle
Unlocked through Tingle-themed encounters and progression:
- Rupee Negotiation (5 STA): tries to recruit an eligible weakened enemy by paying Rupees.
- Bodyguard Contract (₹300): briefly summons an existing generic mercenary or soldier.
- Balloon Bump (4 STA): knocks an adjacent flier back.
- Balloon Escape (6 STA): moves up to 5 without provoking counters.
- Love Advice (5 MP): nearby allies gain more support EXP.
- Kooloo-Limpah! (10 MP): nearby allies +5 LCK for 3 turns.

## Special encounters (in existing campaigns; no new campaign)
- **Uncle Rupee's Tower:** a rare investment encounter where you donate Rupees for rewards.
  - ₹250: random consumables.
  - ₹750: rare equipment.
  - ₹1,500: epic equipment.
  - ₹3,000: legendary equipment.
  - ₹5,000: the Uncle Rupee boss fight. Beating him unlocks his recruitment.
- **The Balloon Trip:** protect Kakashi, Buriki and Lion through a battle; success unlocks all three.
- **Barkle's Treasure Hunt:** an exploration encounter that gives treasure and the chance to recruit Barkle.
- **Pinkle's Assistance:** a merchant encounter with discounted consumables, tips about upcoming encounters, and a chance to recruit Pinkle.
- **Tingle Island:** a rare island encounter in Great Sea campaigns.
  - Recruit Ankle, Knuckle or David Jr.; with Tingle in the army, one recruitment is guaranteed.
  - Treasure charts deciphered.
  - Buy balloon mounts.
  - Trade Tingle Statues for Rupees.
  - Repair equipment and ships.
  - Buy tips about upcoming treasure.

## Supports
Pairs:
- Tingle × Uncle Rupee S
- Tingle × Pinkle S
- Tingle × Kakashi S
- Tingle × Buriki S
- Tingle × Lion S
- Tingle × Barkle S
- Kakashi × Buriki S
- Kakashi × Lion S
- Buriki × Lion S
- Pinkle × Uncle Rupee A
- Uncle Rupee × Horned Demon S
- Uncle Rupee × Morshu S
- Uncle Rupee × Ravio S
- Pinkle × Great Fairy A
- Pinkle × Queen of Fairies S
- Kakashi × Pierre S
- Kakashi × Bonooru S
- Buriki × Terrako S
- Buriki × Knight Construct S
- Buriki × Scrapper S
- Lion × Wolf Link A
- Lion × Ricky S
- Barkle × BowWow S
- Barkle × Wolf Link S
- Tingle × Ankle S
- Tingle × Knuckle S
- Tingle × David Jr. S
- Ankle × Knuckle S
- Ankle × David Jr. S
- Knuckle × David Jr. S
- Ankle × Pinkle A
- Ankle × Buriki A
- Knuckle × Barkle S
- Knuckle × Linebeck S
- Knuckle × Salvatore A
- David Jr. × Uncle Rupee A
- David Jr. × Morshu A
- David Jr. × Hero of Winds S

Pierre and Bonooru don't exist in the game, so those pairs are skipped. Pairs with the Horned Demon (Gods pack), Morshu (CD-i) and Terrako or Knight Construct (Warriors) wait for those packs; defer them if the packs aren't built yet.

Groups:

| Group | Bonus |
|---|---|
| Tingle, Pinkle, Barkle | Rosy Rupeeland: treasure and Rupees +30% |
| Tingle, Kakashi, Buriki, Lion | Balloon Trip of Love: +3 all core stats within 4 of another member |
| Kakashi, Buriki, Lion | Unlikely Companions: +5 SKL/DEF/LCK |
| Uncle Rupee, Horned Demon | Everything Has a Price: resource abilities −25% |
| Uncle Rupee, Morshu, Ravio | Rupee Monopoly: Rupees +50% |
| Buriki, Terrako, Scrapper | Mechanical Companions: repairs +40% |
| Barkle, BowWow, Wolf Link | Faithful Hounds: +2 MOV, longer enemy detection |
| Tingle, Ankle, Knuckle | Tingle Brothers: +5 LCK, +2 MOV, Rupees +25%, balloon movement +1 |
| Tingle, Ankle, Knuckle, David Jr. | Tingle Island Crew: +5 SKL/LCK, non-combat actions −30% STA, treasure +50%. Unlocks the Kooloo-Limpah Quartet: nearby allies +10 LCK, +20 Avoid for 3 turns |
| Ankle, Knuckle, David Jr. | Underpaid Employees: +3 STR/DEF/SPD, +5 STA a turn, construction and repair +50% |

## Commanders
Tingle's options are alternative starting loadouts for the one Tingle entry, like ALBW Link in Tri Force Heroes.

| Commander | Starting army | Bonus |
|---|---|---|
| Tingle, Rosy Rupeeland | Tingle, Pinkle, Barkle | +₹1,000 at the start |
| Tingle, Balloon Trip | Tingle, Kakashi, Buriki, Lion | Support EXP +50% |
| Tingle, Island Crew | Tingle, Ankle, Knuckle, David Jr. | Family Business: more Rupees, cheaper repairs, better treasure detection |
| Uncle Rupee | Uncle Rupee, Hyrule Soldier, Hyrule Knight | Rupees +50%; starts with ₹2,000 |

## Art (art_sources/tingle/)
- tingle_alt1_balloon.png, tingle_alt2.webp, tingle_alt3_balloon.webp: alt arts for the existing `tingle`.
- uncleRupee.webp: the glowing sage on a cloud.
- pinkle.webp
- kakashi.webp: scarecrow.
- buriki.png: silver robot.
- lion.webp
- barkle.webp: dog in a green hood.
- ankle.webp: pink suit.
- knuckle.webp: blue suit.
- davidJr.webp: white suit.
- All art is in.

# Ocarina of Time Scarecrow Add-On (built with the Tingle pack)
Pierre and Bonooru are now real units, so the Kakashi × Pierre and Kakashi × Bonooru pairs are no longer skipped. Pierre also covers his Majora's Mask appearance. Both are utility units, not strong fighters.

## Units (both size 1, Rare, ground, nature)
- **Pierre**, Wandering Scarecrow (mobility and battlefield utility).
  - Personal skill, Wandering Scarecrow:
    - Counts as a valid Hookshot, Longshot, Clawshot and Gripshot target for allies; allies grappling toward him spend −50% STA.
    - Immune to poison, bleeding and sleep; takes +50% fire.
  - Straw Strike (3 STA): basic attack.
  - Scarecrow's Song (5 MP): an allied instrument user summons Pierre to a free space within 6 of themselves.
  - Pop-Up (5 STA): burrows and emerges up to 4 spaces away.
  - Grappling Assistance (4 STA): pulls a compatible ally to him without using their action.
  - Scarecrow Dance (6 STA): nearby allies +4 SPD, +15 Avoid for 2 turns.
  - Dance the Night Away (12 MP): advances allied status durations and cooldowns by 1 turn, without advancing the battle clock.
  - Restuff (8 STA): heals 30% HP.
  - Best on maps with gaps, height changes and otherwise unreachable platforms.
- **Bonooru**, Musical Scarecrow (musical support and ability enhancement).
  - Personal skill, Unforgettable Melody:
    - Allied music within 4 costs −20% MP; music buffs on Bonooru last 2 more turns.
    - Immune to poison, bleeding and sleep; takes +50% fire.
  - Straw Swing (3 STA): basic attack.
  - Memorize Melody (8 MP): memorises the last compatible musical ability an ally within 4 performed. He holds one melody at a time, and can't memorise ultimates or abilities that copy other abilities.
  - Repeat Melody (variable): performs the memorised ability at 75%.
  - Musical Instruction (6 MP): an ally +5 MAG/SKL on music abilities for 3 turns.
  - Familiar Tune (5 MP): removes confusion, fear and silence from an ally.
  - Scarecrow Chorus (12 MP): extends positive music effects on nearby allies by 2 turns.
  - Restuff (8 STA): heals 30% HP.

## Stats (HP STR MAG SKL SPD DEF RES LCK CON MOV STA MP)
- Pierre 28 8 12 16 19 6 10 20 4 7 35 40
- Bonooru 30 7 18 21 9 8 15 22 5 4 30 65

## Equipment
Both can use Kakashi's Scarecrow Hat, Straw Body and Straw Bundles.
- Pierre's Straw Arms: main, Rare; 12 Might; grappling assistance +2 range.
- Bonooru's Straw Arms: main, Rare; 10 Might; music support +1 range.
- Wandering Scarecrow Charm: accessory, Rare; +1 MOV, +10 Avoid.
- Melody Keeper's Charm: accessory, Epic; music buffs +1 turn.

## Scarecrow's Song (learnable musical ability)
- Usable with ocarinas and other melodic instruments; costs 5 MP.
- Moves Pierre to a free space within 6 of the performer. Pierre must be deployed and alive, and the song can be used once per turn across the whole army.
- Learned in the encounter with Bonooru or Pierre.

## Encounter: Lakeside Scarecrows (Lake Hylia)
- Performing a song with an eligible instrument unlocks Bonooru.
- Learning the Scarecrow's Song unlocks Pierre.
- Coming back with the song already learned guarantees both.

## Supports
Pairs:
- Pierre × Bonooru S
- Pierre × Hero of Time S
- Pierre × Young Link S
- Pierre × Termina Link S
- Pierre × Kakashi S
- Pierre × Tingle A
- Pierre × Dampé A
- Bonooru × Hero of Time S
- Bonooru × Young Link S
- Bonooru × Kakashi S
- Bonooru × Saria S
- Bonooru × Kass S
- Bonooru × Octavo S (Warriors pack)
- Bonooru × Sharp A
- Bonooru × Flat A
- Bonooru × Fado A

Groups:
- **Scarecrow Brothers** (Pierre, Bonooru): +3 MAG/SKL/LCK; Scarecrow's Song costs no MP; both regain 5 STA a turn.
- **Men of Straw** (Pierre, Bonooru, Kakashi): +5 SPD/RES; projectile damage taken −40%; Restuff heals double; Straw Bundles have a 50% chance not to be used up.
- **Unforgettable Performance** (Pierre, Bonooru, Hero of Time): ocarina abilities −25% MP; grappling +2 range; music buffs +1 turn.

## Art
- pierre.webp: transparent.
- bonooru_patternbg.png: the same scarecrow model on a navy, crest-patterned background. Key out the navy, keeping only the scarecrow. Both images were given in the list's order.

## User decisions after the build
The user approved everything as built; no changes to the open questions.
