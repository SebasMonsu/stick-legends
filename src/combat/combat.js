import { overlap } from '../game/level.js';
export { overlap };

// Aplica un golpe (de cuerpo a cuerpo o de un proyectil) con todo su "feedback".
export function applyHit(attacker, target, hit, world, ix, iy, dir) {
  const strength = attacker ? attacker.stats.strength || 1 : 1;
  const h = {
    ...hit,
    // damageTaken < 1 = recibe menos daño (Piloto Azul)
    damage: Math.max(1, Math.round(hit.damage * strength * (target.stats.damageTaken ?? 1))),
    knockback: { x: hit.knockback.x * strength, y: hit.knockback.y * Math.sqrt(strength) },
  };
  if (!target.takeHit(attacker, h, world, dir)) return false;
  world.hitstop = Math.max(world.hitstop, h.hitstop || 0);
  world.camera.addShake(h.shake || 1);
  world.effects.spark(ix, iy, dir || (attacker ? attacker.forward.x : 1) || 1, 6 + h.damage, '#fff6a0');
  if (h.damage >= 4) world.effects.burst(ix, iy, 10 + h.damage * 1.5);
  world.effects.text(ix, iy - 18, String(h.damage), h.damage >= 10 ? '#ffb02e' : '#ffffff');
  if (h.damage >= 10) world.screenFlash = 3;
  // golpes muy fuertes: explosión + "impact frame" (pantalla oscura con líneas de impacto)
  if (h.damage >= 12 || hit.explode) {
    world.effects.explosion(ix, iy, 14 + h.damage * 1.4);
    world.impact = { x: ix, y: iy, ticks: 4 };
  }
  if (hit.onHit) hit.onHit(attacker, target, world);
  return true;
}

// Golpes cuerpo a cuerpo: hitbox activo de un luchador contra el hurtbox del otro.
export function resolveHits(fighters, world, extra = null) {
  const targets = extra && extra.length ? fighters.concat(extra) : fighters;
  for (const attacker of fighters) {
    const hb = attacker.getActiveHitbox();
    if (!hb) continue;
    for (const target of targets) {
      if (target.team === attacker.team || attacker.hitTargets.has(target)) continue;
      if (Math.abs((target.z || 0) - (attacker.z || 0)) > 36) continue; // en 3D: tienen que estar a la misma profundidad
      const hurt = target.hurtbox;
      if (!overlap(hb, hurt)) continue;
      attacker.hitTargets.add(target);
      const ix = (Math.max(hb.x, hurt.x) + Math.min(hb.x + hb.w, hurt.x + hurt.w)) / 2;
      const iy = (Math.max(hb.y, hurt.y) + Math.min(hb.y + hb.h, hurt.y + hurt.h)) / 2;
      applyHit(attacker, target, attacker.move, world, ix, iy);
    }
  }
}

// Evita que los luchadores se superpongan.
export function separateFighters(fighters) {
  for (let i = 0; i < fighters.length; i++) {
    for (let j = i + 1; j < fighters.length; j++) {
      const a = fighters[i];
      const b = fighters[j];
      if (a.isKO || b.isKO || a.grav !== 'down' || b.grav !== 'down' || a.team === b.team) continue;
      const A = a.hurtbox;
      const B = b.hurtbox;
      if (!(A.y < B.y + B.h && A.y + A.h > B.y)) continue;
      const overlapX = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x);
      if (overlapX > 0) {
        const dir = a.x < b.x ? -1 : a.x > b.x ? 1 : (i === 0 ? -1 : 1);
        a.x += (dir * overlapX) / 2;
        b.x -= (dir * overlapX) / 2;
      }
    }
  }
}
