import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Gamer: Gamer: combo de botones y power-up.
export default defineCharacter({
  id: 'gamer',
  name: 'Gamer',
  shortName: 'GAMER',
  powers: ['Combo de golpes (E)', 'Power-up 5 s: todo mejor (Q)'],
  buttons: ['COMBO', 'POWERUP'],
  colors: { body: '#2a2a3a', bodyBack: '#1a1a2a', accent: '#5dff9a', accent2: '#ff2a8a', glasses: '#5dff9a' },
  accessories: ['headphones', 'glasses'],
  stats: { walkSpeed: 170 },
  moves: {
    e: flurryMove('COMBO', 240, { damage: 2 }),
    q: power('POWERUP', 840, (f, w) => selfBuff(f, w, 'POWER-UP', 300, (b) => ({ strength: 1.35, walkSpeed: b.walkSpeed * 1.35, jumpVelocity: b.jumpVelocity * 1.1 }), '#5dff9a')),
  },
  special: use('e'),
  specialDown: use('q'),
});
