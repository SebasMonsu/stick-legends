import { pxLine, pxRect } from '../render/pixel.js';
import { glowLine, glow } from '../render/light.js';

// Láser de los ojos (Héroe de Capa). Es un rayo que sigue al personaje mientras
// dura el movimiento 'laser', se corta contra paredes y pega varias veces.
export function fireLaser(f, world) {
  world.projectiles.add({
    owner: f, kind: 'laser', x: f.x, y: f.y, w: 1, h: 1, life: 999,
    solid: false, pierce: true, rehit: 8,
    hit: { damage: 1.6, knockback: { x: 50, y: 0 }, hitstun: 10, hitstop: 1, shake: 0.5 },
    update(p, dt, w) {
      if (f.state !== 'attack' || !f.move || f.move.name !== 'laser' || f.isKO) { p.dead = true; return; }
      const eye = f.localToWorld(f.facing * 9, -53);
      const d = f.forward;
      const len = w.level.ray(eye.x, eye.y, Math.sign(d.x), Math.sign(d.y), 460);
      p.ox = eye.x; p.oy = eye.y; p.ex = eye.x + d.x * len; p.ey = eye.y + d.y * len;
      p.x = (p.ox + p.ex) / 2; p.y = (p.oy + p.ey) / 2;
      p.w = Math.max(4, Math.abs(p.ex - p.ox)); p.h = Math.max(4, Math.abs(p.ey - p.oy));
      p.dir = Math.sign(d.x) || 1;
      if (p.age % 3 === 0) w.effects.spark(p.ex, p.ey, -p.dir, 2, '#ffb02e');
    },
    draw(ctx, p, time) {
      if (p.ox === undefined) return;
      const flick = Math.sin(time * 60) > 0 ? 1 : 0;
      glowLine(ctx, p.ox, p.oy, p.ex, p.ey, 8, '#ff4a2a', 0.8);
      glow(ctx, p.ex, p.ey, 18, '#ffd0a0', 0.7);
      ctx.save();
      ctx.globalAlpha = 0.35;
      pxLine(ctx, p.ox, p.oy, p.ex, p.ey, 7 + flick, '#ff3b2a');
      ctx.globalAlpha = 1;
      pxLine(ctx, p.ox, p.oy, p.ex, p.ey, 3, '#ff4a2a');
      pxLine(ctx, p.ox, p.oy, p.ex, p.ey, 1, '#fff2c8');
      pxRect(ctx, p.ex - 3, p.ey - 3, 6, 6, '#fff2c8');
      ctx.restore();
    },
  });
}
