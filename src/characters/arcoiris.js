import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Arcoíris: Lleno de colores: rayo arcoíris y curación.
export default defineCharacter({
  id: 'arcoiris',
  name: 'Arcoíris',
  shortName: 'ARCOIRIS',
  powers: ['Rayo arcoíris que atraviesa (E)', 'Curarse 18 (Q)'],
  buttons: ['ARCOIRIS', 'CURAR'],
  colors: { body: '#ff4a8a', bodyBack: '#4a8aff', accent: '#ffe84a', accent2: '#5dff9a' },
  accessories: ['star'],
  stats: { walkSpeed: 170 },
  moves: {
    e: power('ARCOIRIS', 200, (f, w) => shoot(f, w, { count: 3, spread: 0.0, speed: 520, size: 4, color: '#ff4a8a', color2: '#5dff9a', damage: 3, pierce: true, life: 60, trail: '#ffe84a' })),
    q: power('CURAR', 720, (f, w) => heal(f, w, 18)),
  },
  special: use('e'),
  specialDown: use('q'),
});
