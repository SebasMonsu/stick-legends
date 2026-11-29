import { defineCharacter } from './base.js';
import { fireLaser } from '../powers/laser.js';

// Héroe negro con capa roja: láser, vuelo y súper fuerza.
export default defineCharacter({
  id: 'heroe-capa',
  name: 'Héroe de Capa',
  shortName: 'HÉROE',
  powers: ['Láser de los ojos (E, recarga 4s)', 'Súper golpe (abajo+E)', 'Vuelo', 'Súper fuerza'],
  buttons: ['LASER', 'SUPER GOLPE'],
  colors: { body: '#0d0d0d', bodyBack: '#2a2a2a', accent: '#d61f1f', accent2: '#8e1010', smear: '#ffe2a0' },
  accessories: ['cape'],
  stats: { strength: 1.25, canFly: true, flySpeed: 250 },
  moves: {
    laser: {
      anim: 'laser', startup: 12, active: 28, recovery: 14, hitbox: null, float: true,
      cost: 25, cooldown: 240, label: 'LASER', onActive: fireLaser, // recarga: 4 segundos
    },
    superPunch: {
      anim: 'superPunch', startup: 14, active: 4, recovery: 20, cost: 40, cooldown: 180, label: 'SUPER GOLPE',
      damage: 14, knockback: { x: 560, y: 300 }, hitstun: 40, hitstop: 12, shake: 7, lunge: 170,
      hitbox: { x: 4, y: -54, w: 36, h: 26 }, smearColor: '#ffd84a',
      onActive(f, world) { const p = f.localToWorld(f.facing * 26, -42); world.effects.ring(p.x, p.y, '#ffd84a', 34); },
    },
  },
  special: (f, world) => f.startMove('laser', world),
  specialDown: (f, world) => f.startMove('superPunch', world),
});
