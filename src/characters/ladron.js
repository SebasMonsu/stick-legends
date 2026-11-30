import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Ladrón: Ladrón enmascarado: roba la energía y se esconde.
export default defineCharacter({
  id: 'ladron',
  name: 'Ladrón',
  shortName: 'LADRON',
  powers: ['Robar energía al rival (E)', 'Esconderse: invisible 3 s (Q)'],
  buttons: ['ROBAR', 'ESCONDER'],
  colors: { body: '#5a5a66', bodyBack: '#3a3a44', accent: '#111111', accent2: '#ffd84a' },
  accessories: ['banditMask'],
  stats: { walkSpeed: 185 },
  moves: {
    e: power('ROBAR', 360, (f, w) => { drainEnergy(f, w); f.energy = 100; }),
    q: power('ESCONDER', 600, (f, w) => goInvisible(f, w, 180), { startup: 3 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
