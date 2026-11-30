import { pxLine, pxRect } from '../render/pixel.js';
import { applyHit } from '../combat/combat.js';
import { overlap } from '../game/level.js';

// Cuerdas de la Máscara de Cuerdas:
//  - lazo (E): atrapa al rival y lo trae hacia él.
//  - gancho (Q): se engancha del techo o de una plataforma y se cuelga / se impulsa hacia ahí.
const SPEED = 760;

function hand(f) {
  return f.localToWorld(f.facing * 14, -42);
}

export function throwRope(f, world, mode) {
  if (f.ropeOut) return false;
  f.ropeOut = true;
  const o = hand(f);
  const d = f.forward;
  // el gancho sale en diagonal hacia arriba
  const dir = mode === 'grapple' ? { x: d.x * 0.6, y: -0.8 } : d;
  world.projectiles.add({
    owner: f, kind: 'rope', x: o.x, y: o.y, w: 6, h: 6,
    vx: dir.x * SPEED, vy: dir.y * SPEED, life: 120, solid: false, noHit: true,
    state: 'fly', mode,
    update(p, dt, w) {
      if (f.isKO || (f.state === 'hurt' && p.state !== 'pull')) { p.dead = true; return; }
      if (p.state === 'fly') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const h = hand(f);
        if (Math.hypot(p.x - h.x, p.y - h.y) > 360) { p.dead = true; return; }
        if (mode === 'lasso') {
          for (const t of w.fighters) {
            if (t.team === f.team || t.isKO || t.invuln > 0) continue;
            if (overlap({ x: p.x - 4, y: p.y - 4, w: 8, h: 8 }, t.hurtbox)) {
              p.state = 'pull';
              p.target = t;
              f.cooldowns.lasso = 300; // después de atrapar a alguien, espera 5 s
              p.pullAge = 0;
              applyHit(f, t, { damage: 4, knockback: { x: 0, y: 0 }, hitstun: 30, hitstop: 3, shake: 1 }, w, t.center.x, t.center.y, -f.forward.x || 1);
              w.effects.text(t.center.x, t.center.y - 40, '¡ATRAPADO!', '#c9b089');
              return;
            }
          }
        } else {
          const box = { x: p.x - 3, y: p.y - 3, w: 6, h: 6 };
          if (w.level.solids.some((s) => overlap(box, s))) {
            p.state = 'zip';
            p.ax = p.x; p.ay = p.y;
            w.effects.spark(p.x, p.y, 1, 6, '#c9b089');
          }
        }
      } else if (p.state === 'pull') {
        // trae al rival
        const t = p.target;
        const h = hand(f);
        const c = t.center;
        const dx = h.x - c.x;
        const dy = h.y - c.y;
        const d2 = Math.hypot(dx, dy) || 1;
        const step = Math.min(Math.max(0, d2 - 30), 560 * dt);
        t.x += (dx / d2) * step;
        t.y += (dy / d2) * step;
        t.vx = 0; t.vy = 0;
        t.hitstun = Math.max(t.hitstun, 10);
        t.depenetrate(w);
        p.x = t.center.x; p.y = t.center.y;
        if (d2 < 44 || ++p.pullAge > 50) { t.hitstun = 26; p.dead = true; }
      } else if (p.state === 'zip') {
        // se impulsa hacia el gancho
        const h = hand(f);
        const dx = p.ax - h.x;
        const dy = p.ay - h.y;
        const d2 = Math.hypot(dx, dy) || 1;
        f.vx = (dx / d2) * 560;
        f.vy = (dy / d2) * 560;
        f.onGround = false;
        f.flying = false;
        if (d2 < 30 || p.age > 90) {
          f.vy = Math.min(f.vy, -200);
          f.vx *= 0.6;
          f.airJumpsLeft = f.stats.airJumps;
          p.dead = true;
        }
      }
    },
    onDead() { f.ropeOut = false; },
    draw(ctx, p) {
      const h = hand(f);
      const x2 = p.state === 'zip' ? p.ax : p.x;
      const y2 = p.state === 'zip' ? p.ay : p.y;
      pxLine(ctx, h.x, h.y, x2, y2, 2, '#c9b089');
      const n = Math.max(1, Math.floor(Math.hypot(x2 - h.x, y2 - h.y) / 6));
      for (let i = 0; i < n; i++) pxRect(ctx, h.x + ((x2 - h.x) * i) / n, h.y + ((y2 - h.y) * i) / n, 1, 1, '#7a6440');
      pxRect(ctx, x2 - 2, y2 - 2, 4, 4, p.mode === 'grapple' ? '#9aa0a8' : '#c9b089');
    },
  });
  return true;
}
