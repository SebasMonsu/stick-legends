import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Magma: Hecho de lava: roca ardiente y erupción.
export default defineCharacter({
  id: 'magma',
  name: 'Magma',
  shortName: 'MAGMA',
  powers: ['Roca de lava que explota (E)', 'Erupción alrededor (Q)'],
  buttons: ['LAVA', 'ERUPCION'],
  colors: { body: '#5a1a10', bodyBack: '#3a0a08', accent: '#ff7a1a', accent2: '#ffd84a' },
  accessories: ['flameHead'],
  stats: { walkSpeed: 150, damageTaken: 0.9 },
  moves: {
    e: power('LAVA', 240, (f, w) => shoot(f, w, { speed: 380, up: 0.4, gravity: 900, size: 6, color: '#ff7a1a', color2: '#5a1a10', damage: 10, explode: true, life: 120, trail: '#ff4a1a' }), { anim: 'throw' }),
    q: power('ERUPCION', 420, (f, w) => areaBlast(f, w, { radius: 95, damage: 14, color: '#ff4a1a' })),
  },
  special: use('e'),
  specialDown: use('q'),
});
