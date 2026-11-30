import { pxCircle, pxRect } from '../render/pixel.js';

// Pelota del Verde Fútbol: la patea, rebota unas pocas veces y desaparece.
export function kickBall(f, world) {
  if (f.ballOut) return;
  f.ballOut = true;
  f.hidden.add('ballHand');
  const start = f.localToWorld(f.facing * 16, -14);
  const d = f.forward;
  world.effects.dust(start.x, f.y, 4);
  world.projectiles.add({
    owner: f, kind: 'pelota', x: start.x, y: start.y, w: 14, h: 14,
    vx: d.x * 480, vy: -170, life: 150, solid: false, pierce: false, bounces: 0,
    hit: { damage: 9, knockback: { x: 300, y: 220 }, hitstun: 24, hitstop: 6, shake: 2.5 },
    update(p, dt, w) {
      p.vy += 1000 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.spin = (p.spin || 0) + p.vx * dt * 0.1;
      // rebote contra el piso y plataformas
      const gy = w.level.groundBelow(p.x, p.y - 8);
      if (gy !== null && p.y + 7 >= gy && p.vy > 0) {
        p.y = gy - 7;
        p.vy *= -0.7;
        p.vx *= 0.9;
        p.bounces++;
        w.effects.dust(p.x, gy, 3);
        if (p.bounces > 3) p.dead = true;
      }
      // rebote contra paredes
      if (p.x < 24 || p.x > 976) { p.vx *= -0.8; p.x = Math.max(24, Math.min(976, p.x)); }
      if (p.y < 72) { p.y = 72; p.vy = Math.abs(p.vy); }
    },
    onDead(p, w) {
      f.ballOut = false;
      f.hidden.delete('ballHand');
      w.effects.dust(p.x, p.y, 5);
    },
    draw(ctx, p) {
      pxCircle(ctx, p.x, p.y, 7, '#1d5a3c');
      pxCircle(ctx, p.x, p.y, 6, '#8af5c0');
      // gajos de la pelota que giran
      const a = p.spin || 0;
      for (let i = 0; i < 3; i++) {
        const ang = a + (i / 3) * Math.PI * 2;
        pxRect(ctx, p.x + Math.cos(ang) * 3 - 1, p.y + Math.sin(ang) * 3 - 1, 3, 3, '#2e8a5c');
      }
      pxRect(ctx, p.x - 3, p.y - 4, 2, 1, '#ffffff');
    },
  });
}
