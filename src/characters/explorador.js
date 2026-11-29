import { defineCharacter } from './base.js';

// Explorador verde con visor
export default defineCharacter({
  id: 'explorador',
  name: 'Explorador Verde',
  colors: { body: '#2f6f5a', bodyBack: '#1f4a3d', accent: '#4aa8ff', accent2: '#d8f0ff' },
  accessories: ['helmet', 'visor'],
  stats: { jumpVelocity: 690, airAccel: 1600 },
});
