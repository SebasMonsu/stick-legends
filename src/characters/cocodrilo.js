import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Cocodrilo: Cocodrilo: mordida tremenda y coletazo.
export default defineCharacter({
  id: 'cocodrilo',
  name: 'Cocodrilo',
  shortName: 'COCODRILO',
  powers: ['Mordida tremenda (E)', 'Coletazo que empuja (Q)'],
  buttons: ['MORDIDA', 'COLETAZO'],
  colors: { body: '#3a6a3a', bodyBack: '#2a4a2a', accent: '#ffffff', accent2: '#ffd84a' },
  accessories: ['fangs', 'tail'],
  stats: { walkSpeed: 145, weight: 1.4, damageTaken: 0.9 },
  moves: {
    e: biteMove('MORDIDA', 280, 15, 0),
    q: power('COLETAZO', 300, (f, w) => pushWave(f, w, { radius: 100, force: 600, damage: 8, color: '#5a8a3a' })),
  },
  special: use('e'),
  specialDown: use('q'),
});
