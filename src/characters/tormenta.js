import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Tormenta: Señor de la tormenta: rayo y ráfaga de viento.
export default defineCharacter({
  id: 'tormenta',
  name: 'Tormenta',
  shortName: 'TORMENTA',
  powers: ['Rayo del cielo (E)', 'Ráfaga de viento (Q)'],
  buttons: ['RAYO', 'VIENTO'],
  colors: { body: '#6a7a8a', bodyBack: '#4a5a6a', accent: '#ffffff', accent2: '#ffe84a' },
  accessories: ['boltHead'],
  stats: { walkSpeed: 165 },
  moves: {
    e: power('RAYO', 300, (f, w) => lightning(f, w, { damage: 14 })),
    q: power('VIENTO', 300, (f, w) => pushWave(f, w, { radius: 160, force: 620, damage: 5, color: '#d8f0ff' })),
  },
  special: use('e'),
  specialDown: use('q'),
});
