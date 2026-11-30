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

// ARCO: un muro con forma de arco. Si el rival lo toca, sale una pelota y lo golpea.
export function placeGoal(f, world) {
  // solo un arco a la vez
  for (const d of world.level.dynamic) if (d.owner === f && d.kind === 'arco') world.level.remove(d);
  const x = f.x + f.forward.x * 46 - 12;
  const gy = world.level.groundBelow(x + 12, f.y - 2) ?? f.y;
  world.level.add({ x, y: gy - 50, w: 24, h: 50, kind: 'arco', owner: f, life: 12 * 60, facing: f.forward.x || 1 });
  world.effects.dust(x + 12, gy, 8);
  world.effects.text(x + 12, gy - 64, '¡ARCO!', '#8af5c0');
}

// se llama cada tick: ¿algún rival tocó el arco?
export function updateGoal(f, world) {
  for (const g of world.level.dynamic) {
    if (g.owner !== f || g.kind !== 'arco' || g.fired) continue;
    const zone = { x: g.x - 4, y: g.y - 4, w: g.w + 8, h: g.h + 8 };
    for (const o of world.fighters) {
      if (o.team === f.team || o.isKO) continue;
      const h = o.hurtbox;
      if (!(zone.x < h.x + h.w && zone.x + zone.w > h.x && zone.y < h.y + h.h && zone.y + zone.h > h.y)) continue;
      g.fired = true;
      g.life = Math.min(g.life, 40);
      const sx = g.x + g.w / 2;
      const sy = g.y + 8;
      const c = o.center;
      const d = Math.hypot(c.x - sx, c.y - sy) || 1;
      world.effects.text(sx, g.y - 20, '¡GOL!', '#ffd84a');
      world.effects.ring(sx, sy, '#ffffff', 20);
      world.projectiles.add({
        owner: f, kind: 'pelota-arco', x: sx, y: sy, w: 14, h: 14,
        vx: ((c.x - sx) / d) * 620, vy: ((c.y - sy) / d) * 620, life: 60, solid: false,
        hit: { damage: 12, knockback: { x: 380, y: 300 }, hitstun: 30, hitstop: 8, shake: 4 },
        draw(ctx, p) {
          pxCircle(ctx, p.x, p.y, 7, '#1d5a3c');
          pxCircle(ctx, p.x, p.y, 6, '#ffffff');
          pxRect(ctx, p.x - 2, p.y - 2, 4, 4, '#2a2a2a');
        },
      });
    }
  }
}
