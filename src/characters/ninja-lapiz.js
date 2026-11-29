import { defineCharacter } from './base.js';
import { createThing } from '../powers/pencil.js';

// Ninja negro con un lápiz: puede crear cosas, pero pocas.
// Las creaciones están en src/powers/pencil.js (por ahora: muro y plataforma).
export default defineCharacter({
  id: 'ninja-lapiz',
  name: 'Ninja del Lápiz',
  shortName: 'NINJA',
  powers: ['Dibuja un muro (E)', 'Dibuja una plataforma (abajo+E)', 'Máximo 2 a la vez'],
  colors: { body: '#0b0b0b', bodyBack: '#262626', accent: '#5a5a5a', accent2: '#f2c230' },
  accessories: ['pencil'],
  stats: { walkSpeed: 195, weight: 0.85, airJumps: 2, dashSpeed: 550, dashCooldown: 22 },
  moves: {
    jab1: { hitbox: { w: 31 }, damage: 4 },
    jab2: { hitbox: { w: 32 }, damage: 5 },
    drawWall: { anim: 'attack1', startup: 6, active: 1, recovery: 8, hitbox: null, onActive: (f, w) => createThing(f, w, 'muro') },
    drawPlatform: { anim: 'throw', startup: 6, active: 1, recovery: 8, hitbox: null, onActive: (f, w) => createThing(f, w, 'plataforma') },
  },
  special: (f, world) => f.startMove('drawWall', world),
  specialDown: (f, world) => f.startMove('drawPlatform', world),
});
