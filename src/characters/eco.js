import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';
import { rewind, recordHistory } from '../powers/time.js';

// Eco: Eco: sonar que atraviesa y rebobina como el Reloj.
export default defineCharacter({
  id: 'eco',
  name: 'Eco',
  shortName: 'ECO',
  powers: ['Sonar que atraviesa (E)', 'Rebobinar 2 s y recuperar vida (Q)'],
  buttons: ['SONAR', 'REBOBINAR'],
  colors: { body: '#2ab0b0', bodyBack: '#1a8080', accent: '#bff6ff', accent2: '#ffffff' },
  accessories: ['timeOrbs'],
  stats: { walkSpeed: 170 },
  update: recordHistory,
  moves: {
    e: power('SONAR', 200, (f, w) => shoot(f, w, { speed: 500, size: 8, color: '#bff6ff', color2: '#2ab0b0', damage: 5, pierce: true, life: 70 })),
    q: power('REBOBINAR', 60, rewind, { startup: 2, recovery: 4 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
