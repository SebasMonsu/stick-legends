import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Dragón: Dragón: vuela, escupe fuego y explota en llamas.
export default defineCharacter({
  id: 'dragon',
  name: 'Dragón',
  shortName: 'DRAGON',
  powers: ['Vuela', 'Aliento de fuego (E)', 'Explosión de llamas (Q)'],
  buttons: ['FUEGO', 'LLAMAS'],
  colors: { body: '#2a8a4a', bodyBack: '#1a6a3a', accent: '#ffd84a', accent2: '#ff4a1a', wingShade: '#1a5a2a', tailTip: '#ff4a1a' },
  accessories: ['wings', 'horns', 'tail'],
  stats: { canFly: true, flySpeed: 230, flyCost: 16, walkSpeed: 150, weight: 1.2 },
  moves: {
    e: power('FUEGO', 200, (f, w) => shoot(f, w, { count: 5, spread: 0.08, speed: 420, size: 4, color: '#ff7a1a', color2: '#ffd84a', damage: 3, life: 50, trail: '#ff4a1a' })),
    q: power('LLAMAS', 420, (f, w) => areaBlast(f, w, { radius: 90, damage: 13, color: '#ff4a1a' })),
  },
  special: use('e'),
  specialDown: use('q'),
});
