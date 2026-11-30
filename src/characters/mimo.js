import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';
import { createThing } from '../powers/pencil.js';

// Mimo: Mimo: arma paredes invisibles y una caja que lo protege.
export default defineCharacter({
  id: 'mimo',
  name: 'Mimo',
  shortName: 'MIMO',
  powers: ['Pared invisible (E)', 'Caja invisible: bloquea 2 s (Q)'],
  buttons: ['PARED', 'CAJA'],
  colors: { body: '#f4f4f4', bodyBack: '#1a1a1a', accent: '#1a1a1a', accent2: '#d61f1f', outline: '#2a2a2a', capColor: '#1a1a1a' },
  accessories: ['cap'],
  stats: { walkSpeed: 165 },
  moves: {
    e: power('PARED', 240, (f, w) => createThing(f, w, 'muro')),
    q: power('CAJA', 600, (f, w) => shield(f, w, 120, '#ffffff')),
  },
  special: use('e'),
  specialDown: use('q'),
});
