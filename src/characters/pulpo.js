import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Pulpo: Pulpo de 8 brazos: tinta que ralentiza y ráfaga de tentáculos.
export default defineCharacter({
  id: 'pulpo',
  name: 'Pulpo',
  shortName: 'PULPO',
  powers: ['Tinta que ralentiza (E)', 'Ráfaga de tentáculos (Q)'],
  buttons: ['TINTA', 'TENTACULOS'],
  colors: { body: '#b04ad0', bodyBack: '#8a2ab0', accent: '#b04ad0', accent2: '#8a2ab0' },
  accessories: ['extraArms'],
  stats: { walkSpeed: 150 },
  moves: {
    e: power('TINTA', 240, (f, w) => shoot(f, w, { count: 3, spread: 0.12, speed: 420, size: 4, color: '#1a1a1a', color2: '#4a2a5a', damage: 3, onHitTarget: (a, t, world) => slow(t, world, 150, 0.5) })),
    q: flurryMove('TENTACULOS', 300, { damage: 2, active: 30 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
