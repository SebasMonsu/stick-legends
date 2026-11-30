import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Mecánico: Mecánico: llave inglesa que vuelve y torreta de misiles.
export default defineCharacter({
  id: 'mecanico',
  name: 'Mecánico',
  shortName: 'MECANICO',
  powers: ['Llave inglesa que vuelve (E)', 'Mini-misil que persigue (Q)'],
  buttons: ['LLAVE', 'MISIL'],
  colors: { body: '#e8782a', bodyBack: '#b8581a', accent: '#3a4a6a', accent2: '#ffd84a', capColor: '#3a4a6a' },
  accessories: ['cap'],
  stats: { walkSpeed: 160 },
  moves: {
    e: power('LLAVE', 150, (f, w) => boomerang(f, w, { flag: 'wrenchOut', damage: 7, color: '#c0c8d0', color2: '#5a6070' }), { anim: 'throw' }),
    q: power('MISIL', 300, (f, w) => shoot(f, w, { speed: 300, homing: 900, size: 4, color: '#d9dee6', color2: '#e8782a', damage: 8, explode: true, life: 150, trail: '#9aa0a8' }), { anim: 'shoot' }),
  },
  special: use('e'),
  specialDown: use('q'),
});
