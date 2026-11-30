import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Princesa Estrella: Princesa mágica: estrellas que persiguen y curación.
export default defineCharacter({
  id: 'princesa',
  name: 'Princesa Estrella',
  shortName: 'PRINCESA',
  powers: ['3 estrellas que persiguen (E)', 'Curarse 18 (Q)'],
  buttons: ['ESTRELLAS', 'CURAR'],
  colors: { body: '#ff8ad8', bodyBack: '#d86ab8', accent: '#ffd84a', accent2: '#ffd84a' },
  accessories: ['crown', 'star'],
  stats: { walkSpeed: 165 },
  moves: {
    e: power('ESTRELLAS', 240, (f, w) => shoot(f, w, { count: 3, spread: 0.2, speed: 400, homing: 600, size: 4, color: '#ffd84a', color2: '#ffffff', damage: 4, life: 110 })),
    q: power('CURAR', 720, (f, w) => heal(f, w, 18)),
  },
  special: use('e'),
  specialDown: use('q'),
});
