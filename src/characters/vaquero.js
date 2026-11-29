import { defineCharacter } from './base.js';

// Vaquero marrón con aro
export default defineCharacter({
  id: 'vaquero',
  name: 'Vaquero del Aro',
  colors: { body: '#8a7b6c', bodyBack: '#6b5e51', accent: '#6b5442', accent2: '#cfc6bb' },
  accessories: ['hat', 'hoop'],
  stats: { walkSpeed: 105, weight: 1.2, jumpVelocity: 420 },
  moves: {
    jab3: { damage: 12, knockback: { x: 340 } },
  },
});
