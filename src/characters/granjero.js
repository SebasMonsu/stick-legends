import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Granjero: Granjero: tira huevos y ataca con la horquilla.
export default defineCharacter({
  id: 'granjero',
  name: 'Granjero',
  shortName: 'GRANJERO',
  powers: ['3 huevos (E)', 'Horquilla veloz (Q)'],
  buttons: ['HUEVOS', 'HORQUILLA'],
  colors: { body: '#4a7ad8', bodyBack: '#3a5ab0', accent: '#c8a050', accent2: '#e0a828' },
  accessories: ['strawHat'],
  stats: { walkSpeed: 160 },
  moves: {
    e: power('HUEVOS', 180, (f, w) => shoot(f, w, { count: 3, spread: 0.15, speed: 380, up: 0.3, gravity: 800, size: 3, color: '#fff8e8', color2: '#c8b890', damage: 4, life: 100 }), { anim: 'throw' }),
    q: power('HORQUILLA', 240, (f, w) => dashStrike(f, w, { distance: 160, damage: 11, color: '#c8c8c8' }), { anim: 'dash', startup: 5 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
