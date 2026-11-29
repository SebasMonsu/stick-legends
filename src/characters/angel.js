import { defineCharacter } from './base.js';

// Ángel dorado con alas y aureola
export default defineCharacter({
  id: 'angel',
  name: 'Ángel Dorado',
  colors: { body: '#f6eedb', bodyBack: '#d9ccae', accent: '#e9c25a', accent2: '#ffd84a', wingShade: '#b88a2e', outline: '#7a5a1a' },
  accessories: ['wings', 'halo'],
  stats: { airJumps: 2, weight: 0.9, jumpVelocity: 620 },
  moves: {
    air: { damage: 8, active: 9 },
  },
});
