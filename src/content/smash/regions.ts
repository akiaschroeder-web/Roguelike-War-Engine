import type { WorldDef } from '../../engine/types';
import { REGIONS as OCARINA_REGIONS } from '../ocarina/regions';
import { REGIONS as MAJORA_REGIONS } from '../majora/regions';
import { REGIONS as TP_REGIONS } from '../twilight/regions';
import { REGIONS as SS_REGIONS } from '../skyward/regions';
import { REGIONS as WILD_REGIONS } from '../wild/regions';
import { REGIONS as LEGEND_REGIONS } from '../legend/regions';
import { REGIONS as WW_REGIONS } from '../windwaker/regions';

// Section 23's Smash stages, plus the three boss campaigns' extra regions (section 24). They are their own region set,
// reached only through Wormholes (engine/smashRun.ts): never offered as an ordinary campaign region, never in the
// Random campaign, never on the World Tour. Each borrows an existing region's terrain names, colours and map
// generation; the Smash battlefield spaces are laid on top in battle (engine/smashRun.ts smashBattleSetup).
const BASES = [...OCARINA_REGIONS, ...MAJORA_REGIONS, ...TP_REGIONS, ...SS_REGIONS, ...WILD_REGIONS, ...LEGEND_REGIONS, ...WW_REGIONS];
const like = (base: string, id: string, name: string, genre: string, blurb: string, color?: string): WorldDef => {
  const s = BASES.find((r) => r.id === base);
  if (!s) throw new Error(`smash region base ${base} missing`);
  return { id, name, genre, blurb, color: color ?? s.color, terrainNames: { ...s.terrainNames }, terrainColors: { ...s.terrainColors }, map: { ...s.map }, campaign: 'smash' };
};

export const REGIONS: WorldDef[] = [
  like('hyruleField', 'mushroomKingdom', 'Mushroom Kingdom', 'Bowser · Mario\'s friends and rivals', 'Warp Pipes, ? Blocks and Brick Blocks, and a castle where the princess is never home.', '#d8443a'),
  like('faronWoods', 'kongoJungle', 'Kongo Jungle', 'King K. Rool · the Kongs', 'A jungle of barrels and vines over a waterfall, where the banana hoard is always under threat.'),
  like('eldinVolcano', 'brinstar', 'Brinstar', 'Ridley · the Space Pirates', 'The acid-soaked caverns of planet Zebes, crawling with Space Pirates and worse. Phazon seeps up through the rock.', '#a0402a'),
  like('mabeVillage', 'dreamLand', 'Dream Land', 'King Dedede · Pop Star', 'Green hills, a whispering tree and a king who has decided all the food is his.'),
  like('cityInTheSky', 'halberd', 'Halberd', 'Meta Knight · the battleship', 'Meta Knight\'s flying battleship, its deck a battlefield of moving platforms and cannon fire.'),
  like('hyruleCastle', 'corneria', 'Corneria', 'Wolf · Star Fox and Star Wolf', 'The capital of the Lylat System, with the Great Fox parked overhead and Star Wolf circling.'),
  like('hyruleFieldTP', 'pokemonStadium', 'Pokémon Stadium', 'Mewtwo · the trainers and their Pokémon', 'A stadium that changes its field between rounds: fire, water, grass, rock.'),
  like('hyruleCastle', 'castleSiege', 'Castle Siege', 'the Fire Emblem army', 'A besieged castle with its walls and its throne room, held by an army of lords.', '#7a6a9a'),
  like('gerudoDesert', 'arenaFerox', 'Arena Ferox', 'Chrom and Lucina · the Shepherds', 'The great coliseum of Regna Ferox, where the khans settle disputes with duels.'),
  like('skyloft', 'skyworld', 'Skyworld', 'Palutena · the angels', 'Palutena\'s realm of floating marble temples above the clouds.'),
  like('clockTown', 'onett', 'Onett', 'Ness and Lucas · PSI', 'A small town in Eagleland, with a drugstore, a hamburger stand and a meteorite on the hill.'),
  like('hyruleFieldTP', 'gaurPlain', 'Gaur Plain', 'Shulk · the Homs', 'A vast plain on the leg of the Bionis, under the frozen sword of the Mechonis.'),
  like('kakarikoGraveyard', 'mementos', 'Mementos', 'Joker and Arsène · the Phantom Thieves', 'The collective Palace of Tokyo\'s public, a twisting subway of the heart.', '#9a2030'),
  like('ganonsTower', 'midgar', 'Midgar', 'Sephiroth · SOLDIER', 'The great plate city of Shinra, drinking the planet\'s lifeblood through its reactors.'),
  like('ikana', 'draculasCastle', "Dracula's Castle", 'the Belmont trial', 'The castle that rises every hundred years, full of the undead, with Death in the clock tower.'),
  like('hyruleField', 'greenHillZone', 'Green Hill Zone', 'Sonic · the speedsters', 'Checkered hills, loops and springs, palm trees and a bright blue sky.'),
  like('towerOfTheGods', 'wilyCastle', 'Wily Castle', 'Mega Man · the robots', 'Dr. Wily\'s skull-faced fortress, its halls full of moving platforms and Robot Masters.'),
  like('greatPlateau', 'minecraftWorld', 'Minecraft World', 'Steve · the crafters', 'A world of blocks, every one of them mineable, every night full of creepers.'),
  like('snowpeak', 'northernCave', 'Northern Cave', 'Sephiroth, one-winged', 'The crater at the top of the world, where the Calamity fell and Sephiroth sleeps in the Lifestream.'),
  like('hyruleCastleWild', 'hollowBastion', 'Hollow Bastion', 'Sora · the Keyblade', 'A castle of the heart, its stairs and lifts hanging in the void, stalked by the Heartless.'),
  like('theSky', 'battlefield', 'Battlefield', 'Master Hand and Crazy Hand', 'Three floating platforms over a stone stage in the void, and the two Hands that made it.', '#5a6ab0'),
  like('twilightRealm', 'finalDestination', 'Final Destination', 'the Master Core Trial', 'A single flat stage in the cosmos, and the trial at the end of the Classic road: the Master Core.', '#2a2a6a'),
  like('hyruleField', 'subspaceInvasion', 'The Subspace Invasion', 'the Subspace Army · captured fighters', 'Subspace Bombs are swallowing the land and fighters are falling as trophies: rescue them before they are carried off.', '#6a3a8a'),
  like('darkWorld', 'subspaceGateway', 'The Subspace Gateways', 'Giga Bowser · the gateways', 'Dimensional gateways torn in the world, guarded by a monstrous Koopa. Somewhere beyond, Master Hand is chained.', '#4a2a6a'),
  like('twilightRealm', 'subspace', 'Subspace', 'Tabuu · the labyrinth', 'The world beyond the gateways: a labyrinth of stolen places, and the Great Maze\'s ruler at its heart.', '#3a2a7a'),
  like('sealedGrounds', 'worldOfLight', 'The World of Light', 'Galeem · the light puppets', 'A world remade by light: every fighter here is a puppet with a spirit inside.', '#f0e8b0'),
  like('demonsRealm', 'worldOfDarkness', 'The World of Darkness', 'Dharkon · the dark puppets', 'The world the darkness took back: the same puppets, seen through black glass.', '#3a1a3a'),
  like('gloomsOrigin', 'finalBattleSmash', 'The Final Battle', 'Galeem and Dharkon', 'Where light and darkness meet and fight over what is left: the true final battle.', '#8a6aa0'),
];

/** Every Smash region. */
export const SMASH_REGIONS = REGIONS.map((r) => r.id);
/** Stages a Wormhole can open onto (the boss campaigns open later: engine/smashRun.ts). */
export const SMASH_STAGES = ['mushroomKingdom', 'kongoJungle', 'brinstar', 'dreamLand', 'halberd', 'corneria', 'pokemonStadium', 'castleSiege', 'arenaFerox', 'skyworld', 'onett',
  'gaurPlain', 'mementos', 'midgar', 'draculasCastle', 'greenHillZone', 'wilyCastle', 'minecraftWorld', 'northernCave', 'hollowBastion'];
/** The three boss campaigns, as region chains. */
export const SMASH_CHAINS: Record<string, string[]> = {
  masterCoreTrial: ['battlefield', 'finalDestination'],
  subspaceEmissary: ['subspaceInvasion', 'subspaceGateway', 'subspace'],
  worldOfLight: ['worldOfLight', 'worldOfDarkness', 'finalBattleSmash'],
};
/** Display names for the boss campaigns. */
export const CHAIN_NAMES: Record<string, string> = { masterCoreTrial: 'The Master Core Trial', subspaceEmissary: 'The Subspace Emissary', worldOfLight: 'World of Light and Darkness' };
