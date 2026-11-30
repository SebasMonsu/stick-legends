import { defineCharacter } from './base.js';
import sombra from './sombra.js';
import { applyHit } from '../combat/combat.js';

// EL JEFE: la Entidad Oscura, pero gigante, más fuerte y con mucha más vida.
// Tiene un ataque propio: el "latigazo de tentáculo" (barre todo el piso adelante suyo).
function tentacleSlam(f, world) {
  const start = f.localToWorld(f.facing * 30, -6);
  world.effects.groundSlam(start.x + f.facing * 60, f.y, 90);
  world.camera.addShake(7);
  for (const o of world.fighters) {
    if (o.team === f.team || o.isKO) continue;
    const dx = (o.x - f.x) * f.facing;
    if (dx > -10 && dx < 220 && Math.abs(o.y - f.y) < 60) {
      applyHit(f, o, { damage: 12, knockback: { x: 380, y: 420 }, hitstun: 34, hitstop: 8, shake: 5 }, world, o.center.x, o.center.y, f.facing);
    }
  }
}

export function buildBoss(twoPlayers) {
  return defineCharacter({
    ...sombra,
    id: 'jefe',
    name: 'Entidad Gigante',
    shortName: 'JEFE',
    boss: true,
    renderScale: 2.25,          // mucho más alto
    moveScale: 1.5,             // golpes con más alcance
    body: { w: 30, h: 84 },
    stats: {
      ...sombra.stats,
      maxHealth: twoPlayers ? 320 : 220,
      walkSpeed: 135, jumpVelocity: 760, weight: 2.6, strength: 1.3, dashSpeed: 520, energyRegen: 18,
    },
    moves: {
      ...sombra.moves,
      tentacle: {
        anim: 'superPunch', startup: 22, active: 1, recovery: 26, hitbox: null, smear: false,
        cooldown: 200, label: 'LATIGAZO', onActive: tentacleSlam,
      },
    },
    special: (f, world) => f.startMove(Math.random() < 0.5 ? 'flurry' : 'tentacle', world),
    specialDown: (f, world) => f.startMove('tentacle', world),
  });
}
