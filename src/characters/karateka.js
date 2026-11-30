import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Karateka: Karateka: patada voladora y ráfaga de golpes.
export default defineCharacter({
  id: 'karateka',
  name: 'Karateka',
  shortName: 'KARATEKA',
  powers: ['Patada voladora (E)', 'Ráfaga de golpes (Q)'],
  buttons: ['PATADA', 'RAFAGA'],
  colors: { body: '#f4f4f4', bodyBack: '#c8c8d0', accent: '#111111', accent2: '#d61f1f', outline: '#5a5a6a' },
  accessories: ['headband'],
  stats: { walkSpeed: 175, strength: 1.1 },
  moves: {
    e: power('PATADA', 240, (f, w) => dashStrike(f, w, { distance: 180, damage: 12, color: '#ffffff' }), { anim: 'attack3', startup: 6 }),
    q: flurryMove('RAFAGA', 300, { damage: 2 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
