import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Pingüino: Pingüino: se desliza y tira bolas de nieve.
export default defineCharacter({
  id: 'pinguino',
  name: 'Pingüino',
  shortName: 'PINGUINO',
  powers: ['Deslizarse (E)', 'Bola de nieve que ralentiza (Q)'],
  buttons: ['DESLIZAR', 'NIEVE'],
  colors: { body: '#1a1a24', bodyBack: '#f4f4f4', accent: '#ffa21a', accent2: '#ffffff' },
  accessories: [],
  stats: { walkSpeed: 150 },
  moves: {
    e: power('DESLIZAR', 200, (f, w) => dashStrike(f, w, { distance: 220, damage: 9, color: '#bff6ff' }), { anim: 'dash', startup: 3 }),
    q: power('NIEVE', 180, (f, w) => shoot(f, w, { speed: 420, up: 0.15, gravity: 400, size: 5, color: '#ffffff', color2: '#9ab8d8', damage: 4, onHitTarget: (a, t, world) => slow(t, world, 150, 0.5) }), { anim: 'throw' }),
  },
  special: use('e'),
  specialDown: use('q'),
});
