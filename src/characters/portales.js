import { defineCharacter } from './base.js';

// Rojo con una mira en la cabeza: crea portales.
export default defineCharacter({
  id: 'portales',
  name: 'Rojo Portal',
  shortName: 'ROJO',
  powers: ['Poner portal A / B (E)', 'Todo lo que entra sale por el otro', 'Borrar portales (abajo+E)'],
  colors: { body: '#f08876', bodyBack: '#c9624f', accent: '#8f2f24', accent2: '#2ad1ff' },
  accessories: ['crosshair'],
  stats: { walkSpeed: 170 },
  special: (f, world) => { world.portals.place(f, world); return true; },
  specialDown: (f, world) => { world.portals.clear(f, world); return true; },
});
