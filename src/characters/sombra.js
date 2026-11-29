import { defineCharacter } from './base.js';

// Entidad oscura con garras / tentáculos: EL ENEMIGO.
// Ataca con sus 4 manos, muy rápido.
export default defineCharacter({
  id: 'sombra',
  name: 'Entidad Oscura',
  shortName: 'ENTIDAD',
  role: 'enemigo',
  powers: ['Ataca con 4 manos', 'Golpes muy rápidos', 'Ráfaga de garras (E, recarga 4s)'],
  buttons: ['RAFAGA', null],
  colors: { body: '#2a2a31', bodyBack: '#1b1b21', accent: '#5c5c68', accent2: '#ff2626', smear: '#ff6a6a' },
  accessories: ['bigTentacle', 'clawArms', 'claws', 'eyes'],
  stats: { maxHealth: 120, walkSpeed: 150, weight: 1.15, jumpVelocity: 610, dashSpeed: 520 },
  moves: {
    jab1: { startup: 2, recovery: 6, damage: 5, hitbox: { w: 30 } },
    jab2: { startup: 2, recovery: 7, damage: 6, hitbox: { w: 31 } },
    jab3: { startup: 4, recovery: 14 },
    air: { startup: 3 },
    flurry: {
      anim: 'flurry', startup: 3, active: 30, recovery: 10, hitInterval: 3, smear: false,
      damage: 2, knockback: { x: 40, y: 0 }, hitstun: 10, hitstop: 1, shake: 0.4, lunge: 80,
      hitbox: { x: 4, y: -56, w: 32, h: 32 }, cost: 25, cooldown: 240, label: 'RAFAGA', // recarga: 4 segundos
    },
  },
  special: (f, world) => f.startMove('flurry', world),
});
