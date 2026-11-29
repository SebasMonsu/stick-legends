import { defineCharacter } from './base.js';

// Personaje azul multi-extremidades
export default defineCharacter({
  id: 'azul',
  name: 'Azul Multi-Extremidades',
  shortName: 'AZUL',
  powers: ['Golpes rápidos (4 brazos)', 'Poder especial: ¡por definir!'],
  colors: { body: '#1ea7ff', bodyBack: '#1480c8', accent: '#1ea7ff', accent2: '#1480c8' },
  accessories: ['extraArms'],
  stats: { walkSpeed: 175 },
  moves: {
    // más brazos = golpes más rápidos
    jab1: { startup: 3, recovery: 8 },
    jab2: { startup: 3, recovery: 9 },
  },
});
