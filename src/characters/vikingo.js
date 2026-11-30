import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Vikingo: Guerrero vikingo: hacha giratoria y furia.
export default defineCharacter({
  id: 'vikingo',
  name: 'Vikingo',
  shortName: 'VIKINGO',
  powers: ['Hacha giratoria (E)', 'Furia vikinga 5 s (Q)'],
  buttons: ['HACHA', 'FURIA'],
  colors: { body: '#b87a4a', bodyBack: '#8a5a32', accent: '#d9dee6', accent2: '#ffd84a', beard: '#e89a2a' },
  accessories: ['horns', 'beard'],
  stats: { walkSpeed: 155, weight: 1.25, strength: 1.1 },
  moves: {
    e: power('HACHA', 180, (f, w) => shoot(f, w, { speed: 400, up: 0.3, gravity: 700, size: 6, color: '#d9dee6', color2: '#5a3a1a', damage: 10, life: 100 }), { anim: 'throw' }),
    q: power('FURIA', 840, (f, w) => selfBuff(f, w, 'FURIA', 300, (b) => ({ strength: 1.5, walkSpeed: b.walkSpeed * 1.2 }), '#ff4a1a')),
  },
  special: use('e'),
  specialDown: use('q'),
});
