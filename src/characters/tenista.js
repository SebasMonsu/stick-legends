import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Tenista: Tenista: pelota que rebota y saque potente.
export default defineCharacter({
  id: 'tenista',
  name: 'Tenista',
  shortName: 'TENISTA',
  powers: ['Pelota que rebota (E)', 'Saque potente (Q)'],
  buttons: ['PELOTA', 'SAQUE'],
  colors: { body: '#f4f4f4', bodyBack: '#c8c8d0', accent: '#5dd62a', accent2: '#ffe84a', outline: '#5a5a6a' },
  accessories: ['headband'],
  stats: { walkSpeed: 175 },
  moves: {
    e: power('PELOTA', 120, (f, w) => shoot(f, w, { speed: 440, up: 0.25, gravity: 600, size: 3, color: '#e8ff4a', color2: '#5a8a1a', damage: 5, life: 120 }), { anim: 'throw' }),
    q: power('SAQUE', 300, (f, w) => shoot(f, w, { speed: 820, size: 4, color: '#e8ff4a', color2: '#ffffff', damage: 11, trail: '#e8ff4a', kb: { x: 400, y: 160 } }), { anim: 'superPunch', startup: 10 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
