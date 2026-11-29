// Detección de golpes: hitbox activo de un luchador contra el hurtbox del otro.
export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function resolveHits(fighters, world) {
  for (const attacker of fighters) {
    const hb = attacker.getActiveHitbox();
    if (!hb) continue;
    for (const target of fighters) {
      if (target === attacker || attacker.hitTargets.has(target)) continue;
      const hurt = target.hurtbox;
      if (!overlaps(hb, hurt)) continue;
      attacker.hitTargets.add(target);
      const move = attacker.move;
      if (!target.takeHit(attacker, move, world)) continue;

      // feedback del impacto
      const ix = (Math.max(hb.x, hurt.x) + Math.min(hb.x + hb.w, hurt.x + hurt.w)) / 2;
      const iy = (Math.max(hb.y, hurt.y) + Math.min(hb.y + hb.h, hurt.y + hurt.h)) / 2;
      world.hitstop = Math.max(world.hitstop, move.hitstop || 0);
      world.camera.addShake(move.shake || 1);
      world.effects.spark(ix, iy, attacker.facing, 8 + move.damage, '#fff6a0');
      world.effects.burst(ix, iy, 10 + move.damage * 1.5);
      world.effects.ring(ix, iy, '#ffffff', 10 + move.damage * 1.5);
      world.effects.text(ix, iy - 18, String(move.damage), move.damage >= 10 ? '#ffb02e' : '#ffffff');
      if (move.damage >= 10) world.screenFlash = 3;
      if (move.onHit) move.onHit(attacker, target, world);
    }
  }
}

// Evita que los luchadores se superpongan cuando están en el suelo.
export function separateFighters(fighters) {
  for (let i = 0; i < fighters.length; i++) {
    for (let j = i + 1; j < fighters.length; j++) {
      const a = fighters[i];
      const b = fighters[j];
      if (a.isKO || b.isKO) continue;
      const A = a.hurtbox;
      const B = b.hurtbox;
      if (!(A.y < B.y + B.h && A.y + A.h > B.y)) continue;
      const overlap = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x);
      if (overlap > 0) {
        const dir = a.x < b.x ? -1 : a.x > b.x ? 1 : (i === 0 ? -1 : 1);
        a.x += (dir * overlap) / 2;
        b.x -= (dir * overlap) / 2;
      }
    }
  }
}
