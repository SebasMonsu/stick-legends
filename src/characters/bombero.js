import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Bombero: Bombero: chorro de agua y hachazo.
export default defineCharacter({
  id: 'bombero',
  name: 'Bombero',
  shortName: 'BOMBERO',
  powers: ['Chorro de agua que empuja (E)', 'Hachazo veloz (Q)'],
  buttons: ['AGUA', 'HACHA'],
  colors: { body: '#d62a1a', bodyBack: '#9a1a10', accent: '#ffd84a', accent2: '#3a3a3a', capColor: '#ffd84a' },
  accessories: ['cap'],
  stats: { walkSpeed: 160, weight: 1.15 },
  moves: {
    e: power('AGUA', 200, (f, w) => shoot(f, w, { count: 4, spread: 0.06, speed: 560, size: 3, color: '#6ac8ff', color2: '#ffffff', damage: 2, pierce: true, life: 40, kb: { x: 300, y: 40 } }), { anim: 'shoot' }),
    q: power('HACHA', 260, (f, w) => dashStrike(f, w, { distance: 150, damage: 13, color: '#c0c0c0' }), { anim: 'dash', startup: 6 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
