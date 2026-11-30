import { defineCharacter } from './base.js';
import { flipOwnGravity, flipRivalGravity } from '../powers/gravity.js';

// Vaquero marrón con aro: poder de la gravedad.
export default defineCharacter({
  id: 'vaquero',
  name: 'Vaquero del Aro',
  shortName: 'VAQUERO',
  powers: ['Camina por paredes y techo (máx. 5 s)', 'Invertir su gravedad (E)', 'Invertir la del rival (Q)'],
  buttons: ['GRAVEDAD', 'GRAV. RIVAL'],
  colors: { body: '#8a7b6c', bodyBack: '#6b5e51', accent: '#6b5442', accent2: '#c78bff' },
  accessories: ['hat', 'hoop'],
  stats: { walkSpeed: 150, weight: 1.2, jumpVelocity: 610, wallWalk: true },
  moves: {
    jab3: { damage: 12, knockback: { x: 490 } },
  },
  special: flipOwnGravity,
  specialDown: flipRivalGravity,
});
