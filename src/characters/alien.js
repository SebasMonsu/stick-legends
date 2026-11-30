import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Alien: Alien: rayo abductor y ataque desde su platillo.
export default defineCharacter({
  id: 'alien',
  name: 'Alien',
  shortName: 'ALIEN',
  powers: ['Rayo abductor: trae al rival (E)', 'Rayo del platillo desde el cielo (Q)'],
  buttons: ['ABDUCIR', 'PLATILLO'],
  colors: { body: '#7ae87a', bodyBack: '#4ab84a', accent: '#111111', accent2: '#111111' },
  accessories: ['antenna', 'eyes'],
  stats: { walkSpeed: 165, airJumps: 2 },
  moves: {
    e: power('ABDUCIR', 240, (f, w) => pullIn(f, w, { color: '#7ae87a' })),
    q: power('PLATILLO', 360, (f, w) => lightning(f, w, { damage: 13, color: '#7ae87a' })),
  },
  special: use('e'),
  specialDown: use('q'),
});
