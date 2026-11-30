import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Gato Negro: Ágil y rápido: ráfaga de arañazos y salto felino.
export default defineCharacter({
  id: 'gato',
  name: 'Gato Negro',
  shortName: 'GATO',
  powers: ['Ráfaga de arañazos (E)', 'Salto felino: teletransporte (Q)'],
  buttons: ['ARAÑAZOS', 'SALTO'],
  colors: { body: '#1a1a1e', bodyBack: '#2e2e36', accent: '#ff8ab0', accent2: '#ffd84a' },
  accessories: ['catEars', 'tail'],
  stats: { walkSpeed: 200, airJumps: 2, weight: 0.85 },
  moves: {
    e: flurryMove('ARAÑAZOS', 240, { damage: 2 }),
    q: power('SALTO', 150, (f, w) => blink(f, w, 150), { startup: 3 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
