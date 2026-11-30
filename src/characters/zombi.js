import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Zombi: Zombi hambriento: mordida que roba vida y se levanta.
export default defineCharacter({
  id: 'zombi',
  name: 'Zombi',
  shortName: 'ZOMBI',
  powers: ['Mordida que roba vida (E)', 'Levantarse: se cura 25 (Q)'],
  buttons: ['MORDIDA', 'REVIVIR'],
  colors: { body: '#7a9a6a', bodyBack: '#5a7a4a', accent: '#ffffff', accent2: '#c81e1e' },
  accessories: ['fangs'],
  stats: { walkSpeed: 135, maxHealth: 115 },
  moves: {
    e: biteMove('MORDIDA', 240, 10, 8),
    q: power('REVIVIR', 900, (f, w) => heal(f, w, 25)),
  },
  special: use('e'),
  specialDown: use('q'),
});
