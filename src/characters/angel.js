import { defineCharacter } from './base.js';
import { throwHalo } from '../powers/halo.js';

// Ángel dorado con alas y aureola: vuela y lanza su aureola.
export default defineCharacter({
  id: 'angel',
  name: 'Ángel Dorado',
  shortName: 'ÁNGEL',
  powers: ['Lanzar la aureola (E)', 'Vuelo'],
  buttons: ['AUREOLA', null],
  colors: { body: '#f6eedb', bodyBack: '#d9ccae', accent: '#e9c25a', accent2: '#ffd84a', wingShade: '#b88a2e', outline: '#7a5a1a' },
  accessories: ['wings', 'halo'],
  stats: { airJumps: 1, weight: 0.9, jumpVelocity: 620, canFly: true, flySpeed: 260, flyCost: 16 },
  moves: {
    air: { damage: 8, active: 9 },
    haloThrow: {
      anim: 'throw', startup: 8, active: 1, recovery: 14, hitbox: null, cost: 15, float: true,
      onActive: throwHalo,
    },
  },
  special: (f, world) => !f.haloOut && f.startMove('haloThrow', world),
});
