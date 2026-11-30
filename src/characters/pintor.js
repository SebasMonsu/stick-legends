import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';
import { createThing } from '../powers/pencil.js';

// Pintor: Pintor: balde de pintura que ralentiza y pinta paredes.
export default defineCharacter({
  id: 'pintor',
  name: 'Pintor',
  shortName: 'PINTOR',
  powers: ['Balde de pintura: ralentiza (E)', 'Pintar una pared (Q)'],
  buttons: ['PINTURA', 'PARED'],
  colors: { body: '#f4f0e8', bodyBack: '#d0c8b8', accent: '#3a8aff', accent2: '#ff4a8a', outline: '#6a6050', capColor: '#d61f1f' },
  accessories: ['cap'],
  stats: { walkSpeed: 165 },
  moves: {
    e: power('PINTURA', 220, (f, w) => shoot(f, w, { speed: 400, up: 0.2, gravity: 500, size: 6, color: '#3a8aff', color2: '#ff4a8a', damage: 4, onHitTarget: (a, t, world) => slow(t, world, 150, 0.5) }), { anim: 'throw' }),
    q: power('PARED', 300, (f, w) => createThing(f, w, 'muro')),
  },
  special: use('e'),
  specialDown: use('q'),
});
