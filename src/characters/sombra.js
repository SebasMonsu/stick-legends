import { defineCharacter } from './base.js';

// Entidad oscura con garras / tentáculos
export default defineCharacter({
  id: 'sombra',
  name: 'Entidad Oscura',
  colors: { body: '#2a2a31', bodyBack: '#1b1b21', accent: '#5c5c68', accent2: '#ff2626' },
  accessories: ['bigTentacle', 'claws', 'eyes'],
  stats: { walkSpeed: 100, weight: 1.15, jumpVelocity: 420, dashSpeed: 360 },
  moves: {
    // las garras dan un poco más de alcance y daño
    jab1: { damage: 6, hitbox: { w: 20 } },
    jab2: { damage: 7, hitbox: { w: 21 } },
  },
});
