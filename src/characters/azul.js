import { defineCharacter } from './base.js';

// Personaje azul multi-extremidades
export default defineCharacter({
  id: 'azul',
  name: 'Azul Multi-Extremidades',
  shortName: 'AZUL',
  powers: ['Puño gigante (E): la mano crece, golpea lejos y vuelve', 'Golpes rápidos'],
  buttons: ['PUÑO', null],
  colors: { body: '#1ea7ff', bodyBack: '#1480c8', accent: '#1ea7ff', accent2: '#1480c8' },
  accessories: ['extraArms', 'giantFist'],
  stats: { walkSpeed: 175 },
  moves: {
    // más brazos = golpes más rápidos
    jab1: { startup: 3, recovery: 8 },
    jab2: { startup: 3, recovery: 9 },
    // la mano crece, sale disparada, golpea y vuelve (se dibuja en accessories.js: giantFist)
    giantPunch: {
      anim: 'giantPunch', startup: 14, active: 10, recovery: 22, smear: false,
      damage: 20, knockback: { x: 620, y: 330 }, hitstun: 44, hitstop: 14, shake: 8,
      hitbox: { x: 16, y: -56, w: 84, h: 26 }, cost: 40, cooldown: 300, label: 'PUÑO', // recarga: 5 segundos
    },
  },
  special: (f, world) => f.startMove('giantPunch', world),
});
