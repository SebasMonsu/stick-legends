import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Diablito: Diablito rojo: tridente de fuego y aparece por detrás.
export default defineCharacter({
  id: 'diablo',
  name: 'Diablito',
  shortName: 'DIABLITO',
  powers: ['3 bolas de fuego (E)', 'Aparecer detrás del rival (Q)'],
  buttons: ['TRIDENTE', 'APARECER'],
  colors: { body: '#c81e1e', bodyBack: '#8a1414', accent: '#2a0a0a', accent2: '#ffd84a', tailTip: '#2a0a0a' },
  accessories: ['horns', 'tail'],
  stats: { walkSpeed: 175, airJumps: 2 },
  moves: {
    e: power('TRIDENTE', 260, (f, w) => shoot(f, w, { count: 3, spread: 0.2, speed: 440, size: 4, color: '#ff4a1a', color2: '#ffd84a', damage: 4, trail: '#ff7a1a' })),
    q: power('APARECER', 300, teleportBehind, { startup: 5 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
