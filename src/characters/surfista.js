import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Surfista: Surfista: ola gigante y tabla veloz.
export default defineCharacter({
  id: 'surfista',
  name: 'Surfista',
  shortName: 'SURF',
  powers: ['Ola gigante que empuja (E)', 'Tabla: corre y golpea (Q)'],
  buttons: ['OLA', 'TABLA'],
  colors: { body: '#1ab0a0', bodyBack: '#108a7a', accent: '#ffd84a', accent2: '#ff7a3a', glasses: '#ff2a8a' },
  accessories: ['glasses'],
  stats: { walkSpeed: 180 },
  moves: {
    e: power('OLA', 360, (f, w) => pushWave(f, w, { radius: 170, force: 600, damage: 7, color: '#6ac8ff' })),
    q: power('TABLA', 260, (f, w) => dashStrike(f, w, { distance: 240, damage: 10, color: '#6ac8ff' }), { anim: 'dash', startup: 4 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
