import { defineCharacter } from './base.js';

// Ninja negro con un lápiz normal
export default defineCharacter({
  id: 'ninja-lapiz',
  name: 'Ninja del Lápiz',
  colors: { body: '#0b0b0b', bodyBack: '#262626', accent: '#5a5a5a', accent2: '#f2c230' },
  accessories: ['pencil'],
  stats: { walkSpeed: 195, weight: 0.85, airJumps: 2, dashSpeed: 550, dashCooldown: 22 },
  moves: {
    jab1: { hitbox: { w: 31 }, damage: 4 },
    jab2: { hitbox: { w: 32 }, damage: 5 },
  },
});
