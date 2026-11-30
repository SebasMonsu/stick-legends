import { defineCharacter } from './base.js';
import { power, use, shoot, blink } from '../powers/kit.js';

// Mago Azul: misiles mágicos que persiguen y teletransporte.
export default defineCharacter({
  id: 'mago',
  name: 'Mago Azul',
  shortName: 'MAGO',
  powers: ['3 misiles mágicos que persiguen (E)', 'Teletransporte adelante (Q)'],
  buttons: ['MAGIA', 'TELEPORT'],
  colors: { body: '#3a5ad0', bodyBack: '#2a3f9a', accent: '#1a2a6a', accent2: '#ffe84a', smear: '#c78bff' },
  accessories: ['wizardHat'],
  stats: { walkSpeed: 155 },
  moves: {
    magic: power('MAGIA', 240, (f, w) => shoot(f, w, {
      count: 3, spread: 0.18, speed: 420, homing: 500, size: 4, color: '#c78bff', color2: '#ffffff', damage: 4, trail: '#c78bff', life: 110,
    })),
    teleport: power('TELEPORT', 180, (f, w) => blink(f, w, 170), { startup: 4 }),
  },
  special: use('magic'),
  specialDown: use('teleport'),
});
