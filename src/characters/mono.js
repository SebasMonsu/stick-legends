import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Mono: Mono travieso: tira bananas y salta lejos.
export default defineCharacter({
  id: 'mono',
  name: 'Mono',
  shortName: 'MONO',
  powers: ['2 bananas (E)', 'Gran salto (Q)'],
  buttons: ['BANANAS', 'SALTO'],
  colors: { body: '#8a5a2a', bodyBack: '#6a4218', accent: '#f0c890', accent2: '#ffe84a' },
  accessories: ['tail'],
  stats: { walkSpeed: 185, airJumps: 2 },
  moves: {
    e: power('BANANAS', 150, (f, w) => shoot(f, w, { count: 2, spread: 0.2, speed: 400, up: 0.3, gravity: 800, size: 4, color: '#ffe84a', color2: '#8a6a1a', damage: 5, life: 100 }), { anim: 'throw' }),
    q: power('SALTO', 180, (f, w) => { f.vy = -860; f.onGround = false; f.setState('jump'); w.effects.dust(f.x, f.y, 6); }, { startup: 2, recovery: 2 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
