import { defineCharacter } from './base.js';
import { fireLaser } from '../powers/laser.js';

// PERSONAJE SECRETO (se desbloquea con el código INMORTAL):
// no le hacen daño (se pone blanco al recibir un golpe), pega muy fuerte,
// vuela sin gastar energía y atraviesa plataformas y bloques.
export default defineCharacter({
  id: 'inmortal',
  name: 'El Inmortal',
  shortName: 'INMORTAL',
  secret: true,
  immortal: true,
  ghost: true,
  powers: ['No le hacen daño', 'Atraviesa todo', 'Vuela sin cansarse', 'Láser (E)', 'Súper golpe (Q)'],
  buttons: ['LASER', 'SUPER GOLPE'],
  colors: { body: '#f4f4ff', bodyBack: '#b8bce0', accent: '#ffd84a', accent2: '#c79a10', smear: '#fff6c8' },
  accessories: ['cape'],
  stats: { strength: 3, canFly: true, flySpeed: 340, flyCost: 0, energyRegen: 60, walkSpeed: 230 },
  moves: {
    laser: {
      anim: 'laser', startup: 8, active: 30, recovery: 10, hitbox: null, float: true,
      cost: 20, cooldown: 90, label: 'LASER', onActive: fireLaser,
    },
    superPunch: {
      anim: 'superPunch', startup: 10, active: 4, recovery: 16, cost: 25, cooldown: 90, label: 'SUPER GOLPE',
      damage: 18, knockback: { x: 700, y: 380 }, hitstun: 44, hitstop: 12, shake: 8, lunge: 200,
      hitbox: { x: 4, y: -54, w: 40, h: 28 }, smearColor: '#ffd84a',
      onActive(f, world) { const p = f.localToWorld(f.facing * 26, -42); world.effects.ring(p.x, p.y, '#ffd84a', 40); },
    },
  },
  special: (f, world) => f.startMove('laser', world),
  specialDown: (f, world) => f.startMove('superPunch', world),
});
