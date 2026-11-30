import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Tiburón: Tiburón: mordida feroz y embestida.
export default defineCharacter({
  id: 'tiburon',
  name: 'Tiburón',
  shortName: 'TIBURON',
  powers: ['Mordida feroz que roba vida (E)', 'Embestida (Q)'],
  buttons: ['MORDIDA', 'EMBESTIDA'],
  colors: { body: '#6a8aa8', bodyBack: '#4a6a88', accent: '#ffffff', accent2: '#ffffff' },
  accessories: ['fin', 'fangs'],
  stats: { walkSpeed: 170, strength: 1.1 },
  moves: {
    e: biteMove('MORDIDA', 240, 12, 6),
    q: power('EMBESTIDA', 240, (f, w) => dashStrike(f, w, { distance: 200, damage: 11, color: '#6ac8ff' }), { anim: 'dash', startup: 5 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
