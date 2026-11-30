import { defineCharacter } from './base.js';
import { applyHit } from '../combat/combat.js';

// Rojo con un brazo gigante: súper fuerza.
// - E: golpe de fuerza (con explosión).
// - En el aire, sin saltos restantes, saltar de nuevo: cae con fuerza y golpea el piso.
function slamLand(f, world) {
  world.effects.groundSlam(f.x, f.y, 80);
  world.effects.explosion(f.x, f.y - 6, 26);
  world.camera.addShake(9);
  world.impact = { x: f.x, y: f.y - 20, ticks: 4 };
  for (const o of world.fighters) {
    if (o.team === f.team || o.isKO) continue;
    const c = o.center;
    if (Math.abs(c.x - f.x) < 110 && Math.abs(o.y - f.y) < 50) {
      applyHit(f, o, { damage: 14, knockback: { x: 300, y: 420 }, hitstun: 36, hitstop: 10, shake: 6 }, world, c.x, c.y, Math.sign(c.x - f.x) || f.facing);
    }
  }
}

export default defineCharacter({
  id: 'fuerte',
  name: 'Rojo Fuerte',
  shortName: 'FUERTE',
  powers: ['Súper fuerza: golpes muy fuertes', 'Golpe de fuerza (E)', 'Saltar 3 veces: cae con fuerza al piso'],
  buttons: ['GOLPE FUERTE', null],
  colors: { body: '#ff5a36', bodyBack: '#d13f20', accent: '#ff8a6a', accent2: '#ffb08a', smear: '#ffd0a0' },
  accessories: ['bigArm'],
  stats: { strength: 1.35, weight: 1.4, walkSpeed: 145, airJumps: 1, jumpVelocity: 620 },
  moves: {
    powerPunch: {
      anim: 'superPunch', startup: 16, active: 4, recovery: 20, cost: 30, cooldown: 240, label: 'FUERZA',
      damage: 16, knockback: { x: 640, y: 340 }, hitstun: 44, hitstop: 14, shake: 8, lunge: 150,
      hitbox: { x: 4, y: -56, w: 40, h: 30 }, smearColor: '#ffd84a', explode: true,
    },
    slam: {
      anim: 'slam', startup: 8, active: 600, recovery: 12, smear: false,
      damage: 10, knockback: { x: 200, y: 260 }, hitstun: 26, hitstop: 8, shake: 4,
      hitbox: { x: -16, y: -30, w: 32, h: 32 },
      onTick(f, world, tick) {
        if (tick < 8) f.setLocalVel(0, -60);             // se frena un instante arriba
        else f.setLocalVel(f.lvx * 0.9, Math.max(f.lvy, 950)); // y cae con todo
      },
      onLand: slamLand,
    },
  },
  special: (f, world) => f.startMove('powerPunch', world),
  groundPound: (f, world) => f.startMove('slam', world),
});
