import type { BossDef, EnemyArchetype } from '../../engine/types';
import { st } from '../cdi/units';

// No new monsters: Moblins, Goriya, Stalfos, Gibdos, Octoroks, Tektites, Keese, Ropes, Aquamentus and the Gleeok return.
export const ENEMIES: EnemyArchetype[] = [];

/** The DiC Ganon is his recruitable entry (the CD-i campaign's Gamelon boss and an elite in its pools). */
export const BOSSES: BossDef[] = [
  { id: 'ganonDiC', name: 'Ganon (DiC)', title: 'Evil Sorcerer', home: 'gamelonCDI', race: 'demon', classId: 'evilSorcerer', size: 2, glyph: 'GD',
    weapons: ['dicGanonZap', 'dicGanonClaws'], skill: 'evilJar', abilities: ['darkZap', 'sorcerersTeleport', 'monsterSummoning', 'evilJarRelease', 'magicalImprisonment', 'triforceOfPower'],
    stats: st(95, 25, 38, 20, 14, 23, 30, 6, 25, 6, 40, 110),
    quote: '"Ha! The Triforce of Wisdom will be mine — and you will be back in the Evil Jar where you belong!"', drops: ['ganonsSorcererRobes', 'evilJar'] },
];
