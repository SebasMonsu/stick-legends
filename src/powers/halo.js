import { pxRing, pxRect } from '../render/pixel.js';

// Aureola boomerang (Ángel Dorado): sale hacia adelante y vuelve a la cabeza.
export function throwHalo(f, world) {
  if (f.haloOut) return;
  f.haloOut = true;
  f.hidden.add('halo');
  const start = f.localToWorld(f.facing * 12, -36); // sale a la altura del pecho
  const d = f.forward;
  world.projectiles.add({
    owner: f, kind: 'halo', x: start.x, y: start.y, w: 18, h: 18,
    vx: d.x * 520, vy: d.y * 520, life: 240, solid: false, pierce: true,
    hit: { damage: 6, knockback: { x: 220, y: 140 }, hitstun: 18, hitstop: 4, shake: 1.5 },
    update(p, dt, world) {
      if (p.age < 32) {
        p.vx *= 0.975; p.vy *= 0.975;
        // se acomoda a la altura del rival para no pasarle por arriba
        const rival = world.fighters.find((o) => o !== f && !o.isKO);
        if (rival && f.grav === 'down') p.vy = (rival.center.y - p.y) * 4;
      } else {
        if (!p.returning) { p.returning = true; p.hits.clear(); }
        const target = f.localToWorld(0, -64);
        const dx = target.x - p.x;
        const dy = target.y - p.y;
        const L = Math.hypot(dx, dy) || 1;
        p.vx = (dx / L) * 520; p.vy = (dy / L) * 520;
        if (L < 14) p.dead = true;
      }
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.dir = Math.sign(p.vx) || 1;
    },
    onDead() {
      f.haloOut = false;
      f.hidden.delete('halo');
    },
    draw(ctx, p, time) {
      const spin = Math.abs(Math.cos(time * 18));
      pxRing(ctx, p.x, p.y, 7, 2 + spin * 3, '#ffd84a', 2);
      pxRing(ctx, p.x, p.y, 8, 3 + spin * 3, '#fff6c0', 1);
      if (p.age % 2) pxRect(ctx, p.x - p.vx * 0.02, p.y - p.vy * 0.02, 2, 2, '#fff6c0');
    },
  });
}
