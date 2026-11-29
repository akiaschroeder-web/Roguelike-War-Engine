# Terrain and map objects

Generated from the game code. Every battle tile is one of these types. Today each tile is drawn as a flat colour plus a glyph; nothing uses images yet.

## The 7 basic terrain types
Every region renames and recolours these. There are 242 regions; the full per-region table is in the reference page.

- **Plain** (`plain`)
- **Forest** (`forest`)
- **Mountain** (`mountain`)
- **Water** (`water`)
- **Wall** (`wall`)
- **Fort** (`fort`)
- **Lava** (`lava`)

## Special spaces (279)

Kind: **ground** = a full-tile texture, **object** = a sprite standing on a tile, **effect** = a see-through overlay.


### Core (all campaigns)

| Name | id | Kind | Walking |
|---|---|---|---|
| Cracked Wall | `cracked` | ground | blocked |
| Time Block | `timeBlock` | object | blocked |
| Time Block Slot | `timeGap` | ground | normal |
| Bridge | `bridge` | ground | normal |

### Majora's Mask (Termina)

| Name | id | Kind | Walking |
|---|---|---|---|
| Deku Flower | `dekuFlower` | object | normal |
| Golden Deku Flower | `goldFlower` | object | normal |
| Owl Statue | `owlStatue` | object | blocked |
| Poisoned Water | `poisonWater` | ground | blocked |
| Frozen Mechanism | `frozenMech` | object | blocked |
| Rolling Ramp | `rollingRamp` | object | normal |
| Underwater Current | `current` | ground | blocked |
| Waterwheel | `waterwheel` | object | blocked |
| Sun Block | `sunBlock` | object | blocked |
| Weighted Switch | `weightedSwitch` | object | normal |
| Inversion Switch | `inversionSwitch` | object | normal |
| Mailbox | `mailbox` | object | blocked |

### Wind Waker (Great Sea)

| Name | id | Kind | Walking |
|---|---|---|---|
| Whirlpool | `whirlpool` | ground | blocked |
| Wind Updraft | `updraft` | effect | normal |
| Rope Swing | `ropeSwing` | object | blocked |
| Grappling Post | `grapplePost` | object | blocked |
| Hanging Vine | `hangingVine` | object | blocked |
| Planting Soil | `plantingSoil` | ground | normal |
| Grown Tree | `grownTree` | object | slow (2) |
| Ship Deck | `shipDeck` | ground | normal |
| Boarding Point | `boardingPoint` | object | normal |
| Cannon Emplacement | `cannonEmplacement` | object | normal |
| Submerged Treasure | `submergedTreasure` | object | blocked |
| Sand Vortex | `sandVortex` | ground | slow (2) |
| Spiked Barrel | `spikedBarrel` | object | blocked |
| Watchtower | `watchtower` | object | slow (2) |
| Searchlight | `searchlight` | object | blocked |
| Command Statue | `commandStatue` | object | blocked |

### Twilight Princess

| Name | id | Kind | Walking |
|---|---|---|---|
| Twilight Fog | `twilightFog` | effect | normal |
| Twilight Barrier | `twilightBarrier` | ground | blocked |
| Sacred Light | `sacredLight` | effect | normal |
| Spinner Rail | `spinnerRail` | ground | slow (2) |
| Spinner Gear | `spinnerGear` | object | blocked |
| Clawshot Grate | `clawshotGrate` | object | blocked |
| Hanging Peahat | `hangingPeahat` | object | blocked |
| Magnetic Surface | `magneticSurface` | ground | blocked |
| Magnetic Crane | `magneticCrane` | object | blocked |
| Dominion Statue | `dominionStatue` | object | blocked |
| Sinking Sand | `sinkingSand` | ground | slow (2) |
| Breakable Ice Wall | `iceWall` | ground | blocked |
| Ice Block | `iceBlock` | object | blocked |
| Buried Passage | `buriedPassage` | ground | normal |
| Howling Stone | `howlingStone` | object | blocked |
| Wind Vent | `windVent` | effect | normal |
| Cannon Transport | `cannonTransport` | object | normal |
| Burning Ground | `flames` | ground | slow (2) |

### Skyward Sword

| Name | id | Kind | Walking |
|---|---|---|---|
| Timeshift Field | `timeshiftField` | effect | normal |
| Timeshift Stone | `timeshiftStone` | object | blocked |
| Timeshift Orb | `timeshiftOrb` | object | normal |
| Ancient Rail | `ancientRail` | ground | slow (2) |
| Minecart | `minecart` | object | normal |
| Sand Pile | `sandPile` | ground | slow (2) |
| Burrowing Tunnel | `burrowingTunnel` | object | normal |
| Water Fruit Plant | `waterFruitPlant` | object | blocked |
| Solidified Lava | `solidifiedLava` | ground | normal |
| Wind Pinwheel | `windPinwheel` | object | blocked |
| Sky Island Edge | `skyIslandEdge` | ground | normal |
| Goddess Cube | `goddessCube` | object | blocked |
| Trial Gate | `trialGate` | object | normal |
| Waking Water | `wakingWater` | ground | normal |
| Light Fruit | `lightFruit` | object | normal |
| Sealing Spike | `sealingSpike` | object | blocked |
| Ancient Power Socket | `powerSocket` | object | blocked |
| Sacred Tear | `sacredTear` | object | normal |
| Dried Waterway | `driedWaterway` | ground | slow (2) |

### Era of the Wild (BotW/TotK)

| Name | id | Kind | Walking |
|---|---|---|---|
| Climbable Cliff | `climbableCliff` | ground | slow (2) |
| Wet Cliff | `wetCliff` | ground | slow (3) |
| Burning Grass | `burningGrass` | ground | slow (2) |
| Dry Grass | `dryGrass` | ground | normal |
| Tall Tree | `tallTree` | object | slow (2) |
| Fallen Log | `fallenLog` | object | normal |
| Ore Deposit | `oreDeposit` | object | blocked |
| Rare Ore Deposit | `rareOre` | object | blocked |
| Luminous Ore Deposit | `luminousOre` | object | blocked |
| Cooking Pot | `cookingPot` | object | blocked |
| Monster Camp | `monsterCamp` | object | normal |
| Monster Lookout | `monsterLookout` | object | slow (2) |
| Explosive Barrel | `explosiveBarrel` | object | blocked |
| Sludge | `sludge` | ground | slow (2) |
| Korok Puzzle | `korokPuzzle` | object | normal |
| Stable | `stable` | object | normal |
| Shrine Entrance | `shrineEntrance` | object | normal |
| Sheikah Tower | `sheikahTower` | object | slow (2) |
| Skyview Tower | `skyviewTower` | object | slow (2) |
| Floating Island | `floatingIsland` | ground | normal |
| Falling Ruin | `fallingRuin` | object | blocked |
| Zonai Device Dispenser | `deviceDispenser` | object | blocked |
| Launch Platform | `launchPlatform` | object | normal |
| Floating Water Sphere | `waterSphere` | object | blocked |
| Low-Gravity Zone | `lowGravity` | effect | normal |
| Zonai Terminal | `zonaiTerminal` | object | blocked |
| Crystal Shrine Pedestal | `crystalPedestal` | object | normal |
| Floating Platform | `floatingPlatform` | ground | normal |
| Gloom | `gloom` | effect | normal |
| Gloom Pool | `gloomPool` | ground | slow (2) |
| Lightroot | `lightroot` | object | blocked |
| Darkness | `darkness` | effect | normal |
| Poe | `poeSpirit` | object | normal |
| Bargainer Statue | `bargainerStatue` | object | blocked |
| Zonaite Deposit | `zonaiteDeposit` | object | blocked |
| Abandoned Mine | `abandonedMine` | object | normal |
| Ascend Pillar | `ascendPillar` | object | normal |
| Yiga Hideout | `yigaHideout` | object | normal |
| Chasm | `chasm` | ground | blocked |
| Pristine Weapon Pedestal | `pristinePedestal` | object | normal |
| Frozen Water | `frozenWater` | ground | normal |

### Original Hyrule (Zelda 1)

| Name | id | Kind | Walking |
|---|---|---|---|
| Burnable Bush | `burnableBush` | object | slow (2) |
| Movable Boulder | `boulder` | object | blocked |
| Hidden Staircase | `hiddenStairs` | object | normal |
| Raft Dock | `raftDock` | object | normal |
| Ladder Crossing | `ladderGap` | object | blocked |
| Push Block | `pushBlock` | object | blocked |
| Shutter Door | `shutterDoor` | object | blocked |
| Blade Trap | `bladeTrap` | object | blocked |
| Hungry Goriya | `goriyaCheckpoint` | object | blocked |
| Secret Cave | `secretCave` | object | normal |
| Gravestone | `gravestone` | object | blocked |
| Locked Door | `lockedDoor` | object | blocked |

### Zelda II

| Name | id | Kind | Walking |
|---|---|---|---|
| Palace Statue | `palaceStatue` | object | blocked |
| Collapsing Floor | `collapsingFloor` | ground | normal |
| Falling Block | `fallingBlock` | object | normal |
| Elevator | `elevator` | object | normal |
| Narrow Passage | `narrowPassage` | ground | blocked |
| Falling Boulder Zone | `fallingBoulderZone` | effect | normal |
| River Devil | `riverDevil` | object | blocked |

### Era of Legend

| Name | id | Kind | Walking |
|---|---|---|---|
| Crystal Switch | `crystalSwitch` | object | blocked |
| Crystal Barrier | `crystalBarrier` | ground | blocked |
| Lowered Barrier | `loweredBarrier` | ground | normal |
| Wooden Stake | `woodenStake` | object | blocked |
| Light World Portal | `lightPortal` | object | normal |
| Dark World Portal | `darkPortal` | object | normal |
| Somaria Block | `somariaBlock` | object | blocked |
| Invisible Floor | `invisibleFloor` | ground | normal |
| Magnetic Orb | `magneticOrb` | object | blocked |
| Magnetic Rail | `magneticRail` | ground | slow (2) |
| Soft Soil | `softSoil` | ground | normal |
| Mystical Seed Tree | `seedTree` | object | blocked |
| Tree Stump | `treeStump` | object | normal |
| Time Portal | `timePortal` | object | normal |
| Switch Hook Target | `switchHookTarget` | object | blocked |
| Underwater Floor | `underwaterFloor` | ground | blocked |
| Seasonal Flower | `seasonalFlower` | object | normal |
| Seasonal Snowbank | `seasonalSnowbank` | object | blocked |
| Seasonal Mushroom | `seasonalMushroom` | object | blocked |

### Phantom Hourglass

| Name | id | Kind | Walking |
|---|---|---|---|
| Sacred Safe Zone | `sacredSafeZone` | effect | normal |
| Phantom Patrol Route | `phantomPatrol` | effect | normal |
| Phantom Alarm | `phantomAlarm` | object | normal |
| Tightrope Post | `tightropePost` | object | blocked |
| Tightrope | `tightrope` | ground | normal |
| Whirlwind | `whirlwind` | effect | normal |
| Crystal Pedestal | `spiritPedestal` | object | blocked |
| Bombchu Tunnel | `bombchuTunnel` | object | slow (2) |
| Hammer Launch Pad | `hammerPad` | object | normal |
| Sun Crest | `sunCrest` | object | blocked |
| Cyclone Warp Point | `cycloneWarp` | object | blocked |

### Spirit Tracks

| Name | id | Kind | Walking |
|---|---|---|---|
| Railway Track | `railTrack` | ground | normal |
| Railway Junction | `railJunction` | ground | normal |
| Railway Switch | `railSwitch` | object | blocked |
| Train Station | `trainStation` | object | normal |
| Railway Crossing | `railCrossing` | ground | normal |
| Broken Track | `brokenTrack` | ground | normal |
| Spirit Track | `spiritTrack` | ground | normal |
| Sand Pillar | `sandPillar` | object | blocked |
| Sand Bridge | `sandBridge` | ground | normal |
| Whip Post | `whipPost` | object | blocked |
| Light Statue | `lightStatue` | object | blocked |
| Tear of Light | `tearOfLight` | object | normal |
| Floor Spike Trap | `floorSpikes` | object | normal |
| Rolling Boulder | `rollingBoulder` | object | blocked |

### The Minish Cap

| Name | id | Kind | Walking |
|---|---|---|---|
| Minish Portal | `minishPortal` | object | normal |
| Micro Passage | `microPassage` | ground | blocked |
| Micro Bridge | `microBridge` | ground | blocked |
| Micro Tunnel | `microTunnel` | ground | normal |
| Minish Door | `minishDoor` | object | blocked |
| Giant Grass | `giantGrass` | ground | normal |
| Water Droplet | `waterDroplet` | object | normal |
| Floating Leaf | `floatingLeaf` | object | blocked |
| Internal Weak Point | `internalWeakPoint` | object | normal |
| Soft Earth Wall | `softEarthWall` | ground | blocked |
| Pacci Hole | `pacciHole` | object | normal |
| Duplication Tile | `duplicationTile` | object | normal |
| Wind Crest | `windCrest` | object | normal |
| Giant Mushroom | `giantMushroom` | object | normal |
| Minish Vine | `minishVine` | ground | slow (2) |
| Spiderweb | `spiderweb` | object | normal |
| Gust Current | `gustCurrent` | effect | normal |

### Minish Cap: size-dependent (looks different to Micro units)

| Name | id | Kind | Walking |
|---|---|---|---|
| Puddle | `puddle` | ground | normal |
| Flower | `giantFlower` | object | normal |
| Fallen Twig | `fallenTwig` | object | normal |
| Bookshelf | `bookshelf` | object | blocked |
| Table | `minishTable` | object | blocked |
| Tall Grass | `tallGrass` | ground | normal |
| Raindrop | `raindrop` | object | normal |
| House | `ordinaryHouse` | object | blocked |

### Four Swords

| Name | id | Kind | Walking |
|---|---|---|---|
| Force Gem Deposit | `forceGemDeposit` | object | normal |
| Force Barrier | `forceBarrier` | effect | blocked |
| Four-Person Switch | `fourPersonSwitch` | object | normal |
| Formation Switch | `formationSwitch` | object | normal |
| Cooperative Block | `cooperativeBlock` | object | blocked |
| Item Pedestal | `itemPedestal` | object | normal |
| Great Fairy Upgrade Pedestal | `fairyPedestal` | object | normal |
| Magnetic Pillar | `magneticPillar` | object | blocked |
| Dark World Portal | `fsDarkPortal` | object | normal |
| Shadow Mirror Gate | `shadowMirrorGate` | object | blocked |
| Giant Bomb Zone | `giantBombZone` | effect | normal |
| Royal Jewel Pedestal | `royalJewelPedestal` | object | normal |
| Sanctuary Seal | `sanctuarySeal` | object | blocked |

### A Link Between Worlds

| Name | id | Kind | Walking |
|---|---|---|---|
| Mergeable Wall | `mergeWall` | ground | blocked |
| Wall Crack | `wallCrack` | object | normal |
| Portrait Frame | `portraitFrame` | object | normal |
| Tornado Lift | `tornadoLift` | effect | normal |
| Ice Platform | `icePlatform` | ground | normal |
| Maiamai Hiding Spot | `maiamaiSpot` | object | normal |
| Rupees | `rupeeTrap` | object | normal |
| Gemstone Barrier | `gemBarrier` | effect | blocked |
| Darkness Switch | `darknessSwitch` | object | normal |
| Energy Orb | `energyOrb` | object | normal |

### Echoes of Wisdom

| Name | id | Kind | Walking |
|---|---|---|---|
| Unstable Rift | `unstableRift` | effect | normal |
| Rift Boundary | `riftBoundary` | ground | blocked |
| Rotated Terrain | `rotatedTerrain` | ground | slow (2) |
| Tri's Friend | `triFriend` | object | normal |
| Echo Learning Point | `echoLearningPoint` | object | normal |
| Bind Handle | `bindHandle` | object | blocked |
| Water Column | `verticalWaterColumn` | object | blocked |
| Stamp Station | `stampStation` | object | normal |
| Energy Orb | `glowingEnergyOrb` | object | normal |
| Rift Corruption Source | `riftCorruptionSource` | object | normal |
| Table (Echo) | `eoTable` | object | normal |
| Wooden Box (Echo) | `eoBox` | object | slow (2) |
| Old Bed (Echo) | `eoOldBed` | object | normal |
| Soft Bed (Echo) | `eoSoftBed` | object | normal |
| Zelda's Bed (Echo) | `eoZeldaBed` | object | normal |
| Boulder (Echo) | `eoBoulder` | object | blocked |
| Small Rock (Echo) | `eoRock` | object | normal |
| Pot (Echo) | `eoPot` | object | normal |
| Ice Block (Echo) | `eoIceBlock` | object | blocked |
| Torch (Echo) | `eoTorch` | object | normal |
| Flying Tile (Echo) | `eoFlyingTile` | object | normal |
| Cloud (Echo) | `eoCloud` | object | normal |
| Trampoline (Echo) | `eoTrampoline` | object | normal |
| Wind Cannon (Echo) | `eoWindCannon` | object | blocked |
| Wooden Sign (Echo) | `eoSign` | object | normal |
| Carrot (Echo) | `eoCarrot` | object | normal |
| Meat (Echo) | `eoMeat` | object | normal |
| Grilled Fish (Echo) | `eoFish` | object | normal |

### Tri Force Heroes

| Name | id | Kind | Walking |
|---|---|---|---|
| Elevated Switch | `elevatedSwitch` | object | normal |
| Totem Platform | `totemPlatform` | object | normal |
| Triforce Gateway | `triforceGateway` | object | blocked |
| Gripshot Target | `gripshotTarget` | object | blocked |
| Water Pillar | `waterPillar` | object | normal |
| Outfit Pedestal | `outfitPedestal` | object | normal |

### Gods & Goddesses

| Name | id | Kind | Walking |
|---|---|---|---|
| Divine Ground | `divineGround` | ground | normal |
| Sacred Grove | `sacredGrove` | ground | normal |
| Sacred Sand | `sacredSand` | ground | slow (2) |
| Stasis Field | `stasisField` | effect | blocked |
| Essence Well | `essenceWell` | object | normal |
| Divine Barrier | `divineBarrier` | effect | blocked |
| Golden Sanctuary | `goldenSanctuary` | object | normal |

### Super Smash Bros.

| Name | id | Kind | Walking |
|---|---|---|---|
| Smash Platform | `smashPlatform` | ground | normal |
| Moving Platform | `movingPlatform` | ground | normal |
| Breakable Platform | `breakablePlatform` | ground | normal |
| Launch Spring | `launchSpring` | object | normal |
| Warp Pipe | `warpPipe` | object | normal |
| ? Block | `questionBlock` | object | blocked |
| Brick Block | `brickBlock` | object | blocked |
| Inked Ground | `inkedGround` | ground | normal |
| Phazon Pool | `phazonPool` | ground | normal |
| Mining Deposit | `miningDeposit` | object | blocked |
| Crafted Block | `craftedBlock` | object | blocked |
| Subspace Rift | `subspaceRift` | effect | normal |
| Radiant Ground | `radiantGround` | ground | normal |
| Abyssal Ground | `abyssalGround` | ground | normal |
| Swarm Terrain | `swarmTerrain` | ground | slow (2) |
| Trophy Prison | `trophyPrison` | object | normal |
| Blast Zone | `blastZone` | effect | slow (2) |

## Things drawn on top of tiles

- Fire (spreading flames that burn out)
- Dropped weapon or item (scavenging)
- Magic Bean sprout
- Revealed trap
- Dig spot (buried treasure; shown only with Dampé)
- Objective markers: seize point, defend point, escape tile, capture point
- Fog of war
- Weather over the whole map: rain, sandstorm
- Movement, attack and danger-zone highlights
- Unit badges: status icons, mounted, VIP, captive chains, ship cargo, damaged ship

Ships (Small Raft, Sailing Boat, Bokoblin Raft, Gunboat, Pirate Ship, Ghost Ship, Submarine), summons and fixed units such as the Great Deku Tree are units with their own art, not map objects.

## Textures
- **Ground textures:** all 77 ground textures (the 7 basic types plus the 70 ground spaces) are in `art_sources/textures/<Pack>/<Name>.png`. They're 512 px copies of the user's 1254 px originals.
- **Building them:** `python3 scripts/pack_textures.py` bundles them at 192 px into `public/textures/textures.json`, kept outside `public/packs`, because `pack_art.py` deletes anything there it doesn't know. The game loads that file at startup (`ui/media.ts` `loadTextures`).
- **File names:** each file is named after the terrain's display name. When objects and effects arrive, drop them in the same way and re-run the script.
- **Region colours:** each basic type has one texture. When a region's colour is far from the texture's colour, the tile keeps the texture's detail but takes the region's colour, so a desert's Plain is sand-coloured.
- **Rotation:** path textures (rails, bridges, the tightrope, Narrow Passage) get a rotated copy, used wherever the path runs sideways.
