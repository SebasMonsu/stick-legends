import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Lobo: Lobo: aullido que lo hace más fuerte y mordida.
export default defineCharacter({
  id: 'lobo',
  name: 'Lobo',
  shortName: 'LOBO',
  powers: ['Aullido: más fuerte y rápido 5 s (E)', 'Mordida (Q)'],
  buttons: ['AULLIDO', 'MORDIDA'],
  colors: { body: '#8a8a96', bodyBack: '#6a6a76', accent: '#ffffff', accent2: '#ffd84a' },
  accessories: ['catEars', 'tail'],
  stats: { walkSpeed: 180 },
  moves: {
    e: power('AULLIDO', 720, (f, w) => selfBuff(f, w, 'AULLIDO', 300, (b) => ({ strength: 1.4, walkSpeed: b.walkSpeed * 1.3 }), '#ffd84a')),
    q: biteMove('MORDIDA', 200, 11, 0),
  },
  special: use('e'),
  specialDown: use('q'),
});
