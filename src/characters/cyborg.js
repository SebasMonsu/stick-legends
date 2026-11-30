import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Cyborg: Mitad robot: misil teledirigido y propulsión.
export default defineCharacter({
  id: 'cyborg',
  name: 'Cyborg',
  shortName: 'CYBORG',
  powers: ['Misil que persigue (E)', 'Propulsión veloz (Q)'],
  buttons: ['MISIL', 'PROPULSION'],
  colors: { body: '#6a6a7a', bodyBack: '#4a4a5a', accent: '#c0c8d0', accent2: '#ff2a2a' },
  accessories: ['eyes', 'antenna'],
  stats: { walkSpeed: 160, damageTaken: 0.9 },
  moves: {
    e: power('MISIL', 300, (f, w) => shoot(f, w, { speed: 320, homing: 900, size: 5, color: '#d9dee6', color2: '#ff2a2a', damage: 9, explode: true, life: 150, trail: '#9aa0a8' }), { anim: 'shoot' }),
    q: power('PROPULSION', 200, (f, w) => dashStrike(f, w, { distance: 200, damage: 9, color: '#ff8a2a' }), { anim: 'dash', startup: 4 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
