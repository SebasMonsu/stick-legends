import { defineCharacter } from './base.js';
import { power, use, shoot, shield } from '../powers/kit.js';

// Robot X: misil teledirigido y escudo de energía. Es resistente.
export default defineCharacter({
  id: 'robot',
  name: 'Robot X',
  shortName: 'ROBOT',
  powers: ['Misil que persigue al rival (E)', 'Escudo de energía 2 s (Q)', 'Resiste más los golpes'],
  buttons: ['MISIL', 'ESCUDO'],
  colors: { body: '#8a93a3', bodyBack: '#5a6070', accent: '#ff4a4a', accent2: '#4fe3ff' },
  accessories: ['antenna', 'visor'],
  stats: { walkSpeed: 150, damageTaken: 0.85, weight: 1.2 },
  moves: {
    missile: power('MISIL', 360, (f, w) => shoot(f, w, {
      speed: 300, homing: 900, size: 5, color: '#d9dee6', color2: '#ff4a4a', damage: 10, explode: true, trail: '#9aa0a8', life: 160,
    }), { anim: 'shoot' }),
    energy: power('ESCUDO', 600, (f, w) => shield(f, w, 120, '#4fe3ff')),
  },
  special: use('missile'),
  specialDown: use('energy'),
});
