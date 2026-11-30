import { defineCharacter } from './base.js';
import { openBlackHole } from '../powers/blackhole.js';

// Rojo con una mira en la cabeza: crea portales.
export default defineCharacter({
  id: 'portales',
  name: 'Rojo Portal',
  shortName: 'ROJO',
  powers: ['Poner portal A / B (E): lo que entra sale por el otro', 'Agujero negro (Q): atrae a todos menos a él. 1 vez por partido'],
  buttons: ['PORTAL', 'AGUJERO'],
  colors: { body: '#f08876', bodyBack: '#c9624f', accent: '#8f2f24', accent2: '#2ad1ff' },
  accessories: ['crosshair'],
  stats: { walkSpeed: 170 },
  moves: {
    blackHole: {
      anim: 'throw', startup: 10, active: 1, recovery: 14, hitbox: null, float: true,
      cost: 50, oncePerMatch: true, label: 'AGUJERO', onActive: openBlackHole, // solo 1 vez por partido
    },
  },
  special: (f, world) => { world.portals.place(f, world); return true; },
  specialDown: (f, world) => f.startMove('blackHole', world),
});
