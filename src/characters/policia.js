import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';
import { throwRope } from '../powers/rope.js';

// Policía: Policía: esposas que atrapan y silbato que empuja.
export default defineCharacter({
  id: 'policia',
  name: 'Policía',
  shortName: 'POLICIA',
  powers: ['Esposas: atrapa y trae al rival (E)', 'Silbato que empuja (Q)'],
  buttons: ['ESPOSAS', 'SILBATO'],
  colors: { body: '#2a3a8a', bodyBack: '#1a2a6a', accent: '#ffd84a', accent2: '#c0c0c0', capColor: '#1a1a3a' },
  accessories: ['cap'],
  stats: { walkSpeed: 170 },
  moves: {
    e: power('ESPOSAS', 300, (f, w) => throwRope(f, w, 'lasso'), { anim: 'shoot', startup: 5 }),
    q: power('SILBATO', 300, (f, w) => pushWave(f, w, { radius: 120, force: 500, damage: 4, color: '#ffd84a' })),
  },
  special: use('e'),
  specialDown: use('q'),
});
