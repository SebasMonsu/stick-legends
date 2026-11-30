import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Reina de Hielo: Reina de hielo: dardo que congela y tormenta de nieve.
export default defineCharacter({
  id: 'reina',
  name: 'Reina de Hielo',
  shortName: 'REINA',
  powers: ['Dardo que congela (E)', 'Tormenta de nieve: daña y ralentiza (Q)'],
  buttons: ['CONGELAR', 'TORMENTA'],
  colors: { body: '#bfe8ff', bodyBack: '#8ac8e8', accent: '#ffffff', accent2: '#6ac8ff', outline: '#3a6a8a' },
  accessories: ['crown'],
  stats: { walkSpeed: 160 },
  moves: {
    e: power('CONGELAR', 300, (f, w) => shoot(f, w, { speed: 540, size: 4, color: '#ffffff', color2: '#6ac8ff', damage: 5, onHitTarget: (a, t, world) => { t.frozen = t.def.boss ? 25 : 50; } }), { anim: 'shoot' }),
    q: power('TORMENTA', 420, (f, w) => areaBlast(f, w, { radius: 110, damage: 8, size: 12, color: '#ffffff', onHitTarget: (a, t, world) => slow(t, world, 150, 0.5) })),
  },
  special: use('e'),
  specialDown: use('q'),
});
