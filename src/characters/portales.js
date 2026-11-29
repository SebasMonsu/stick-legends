import { defineCharacter } from './base.js';
import { openBlackHole } from '../powers/blackhole.js';

// Rojo con una mira en la cabeza: crea portales.
export default defineCharacter({
  id: 'portales',
  name: 'Rojo Portal',
  shortName: 'ROJO',
  powers: ['Poner portal A / B (E): lo que entra sale por el otro', 'Agujero negro (abajo+E): atrae a todos menos a él'],
  buttons: ['PORTAL', 'AGUJERO'],
  colors: { body: '#f08876', bodyBack: '#c9624f', accent: '#8f2f24', accent2: '#2ad1ff' },
  accessories: ['crosshair'],
  stats: { walkSpeed: 170 },
  moves: {
    blackHole: {
      anim: 'throw', startup: 10, active: 1, recovery: 14, hitbox: null, float: true,
      cost: 50, cooldown: 480, label: 'AGUJERO', onActive: openBlackHole, // recarga: 8 segundos
    },
  },
  special: (f, world) => { world.portals.place(f, world); return true; },
  specialDown: (f, world) => f.startMove('blackHole', world),
});
