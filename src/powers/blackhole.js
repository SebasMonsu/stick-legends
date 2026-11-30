import { pxCircle, pxRing, pxRect } from '../render/pixel.js';
import { applyHit } from '../combat/combat.js';

// Agujero negro (Rojo Portal, abajo+E): un portal oscuro que atrae a TODOS menos a él.
// Lastima a quien queda adentro y al final los escupe.
const DURATION = 180;  // 3 segundos
const RANGE = 280;     // distancia desde la que atrae
const CORE = 26;       // "adentro" del agujero

export function openBlackHole(f, world) {
  const c = f.localToWorld(f.facing * 90, -40);
  world.effects.ring(c.x, c.y, '#b04bff', 40);
  world.camera.addShake(3);
  world.projectiles.add({
    owner: f, kind: 'blackhole', x: c.x, y: c.y, w: 1, h: 1, life: DURATION,
    solid: false, noHit: true,
    update(p, dt, w) {
      for (const o of w.fighters) {
        if (o.team === f.team || o.isKO) continue;
        const oc = o.center;
        const dx = p.x - oc.x;
        const dy = p.y - oc.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d > RANGE) continue;
        // los arrastra (más fuerte cuanto más cerca)
        const speed = 60 + 220 * (1 - d / RANGE);
        const step = Math.min(d, speed * dt);
        o.x += (dx / d) * step;
        o.y += (dy / d) * step;
        o.flying = false;
        if (d < CORE && p.age % 12 === 0) {
          applyHit(f, o, { damage: 2, knockback: { x: 0, y: 0 }, hitstun: 14, hitstop: 0, shake: 0.5 }, w, oc.x, oc.y, 1);
        }
      }
      // también se traga los proyectiles de los demás
      for (const q of w.projectiles.list) {
        if (q === p || q.owner === f || q.kind === 'blackhole') continue;
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < RANGE) { q.x += (p.x - q.x) * 0.08; q.y += (p.y - q.y) * 0.08; }
        if (d < 14) q.dead = true;
      }
      if (p.age % 2 === 0) {
        const a = Math.random() * Math.PI * 2;
        const r = 40 + Math.random() * 60;
        w.effects.particles.push({
          x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r,
          vx: -Math.cos(a) * r * 2.5, vy: -Math.sin(a) * r * 2.5,
          life: 22, size: 1, color: Math.random() < 0.5 ? '#c78bff' : '#ffffff', gravity: 0,
        });
      }
    },
    onDead(p, w) {
      // explosión final: escupe a todos los que estaban cerca
      w.effects.ring(p.x, p.y, '#c78bff', 50);
      w.effects.burst(p.x, p.y, 30, '#e0c0ff');
      w.camera.addShake(6);
      for (const o of w.fighters) {
        if (o.team === f.team || o.isKO) continue;
        const oc = o.center;
        if (Math.hypot(p.x - oc.x, p.y - oc.y) < CORE + 20) {
          const dir = Math.sign(oc.x - p.x) || f.forward.x || 1;
          applyHit(f, o, { damage: 6, knockback: { x: 380, y: 320 }, hitstun: 30, hitstop: 8, shake: 4 }, w, oc.x, oc.y, dir);
        }
      }
    },
    draw(ctx, p, time) {
      const grow = Math.min(1, p.age / 15) * Math.min(1, p.life / 15);
      const R = 20 * grow;
      if (R < 1) return;
      ctx.save();
      ctx.globalAlpha = 0.25;
      pxCircle(ctx, p.x, p.y, R * 2.2, '#3a1a5a');
      ctx.globalAlpha = 1;
      for (let i = 0; i < 3; i++) {
        const k = (time * 2 + i / 3) % 1;
        pxRing(ctx, p.x, p.y, R * (2.2 - k * 1.2), R * (1.5 - k * 0.8), i === 0 ? '#c78bff' : '#7a3fd0', 2);
      }
      pxCircle(ctx, p.x, p.y, R, '#05020a');
      pxRing(ctx, p.x, p.y, R + 1, R + 1, '#e0c0ff', 1);
      for (let i = 0; i < 4; i++) {
        const a = time * 6 + (i / 4) * Math.PI * 2;
        pxRect(ctx, p.x + Math.cos(a) * (R + 4), p.y + Math.sin(a) * (R + 4) * 0.7, 2, 2, '#ffffff');
      }
      ctx.restore();
    },
  });
}
