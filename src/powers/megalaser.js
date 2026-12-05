import { pxLine, pxRect, pxCircle } from '../render/pixel.js';
import { glow, glowLine } from '../render/light.js';

// MEGA LÁSER de los jefes: primero CARGA (unos segundos). Si le pegás mientras carga,
// se interrumpe. Si termina de cargar, dispara un láser gigante.
export function megaLaserMove(chargeTicks = 150) {
  return {
    anim: 'laser', startup: chargeTicks, active: 60, recovery: 24, hitbox: null, smear: false,
    cooldown: 540, label: 'MEGA LASER',
    onStart(f, world) {
      world.effects.text(f.center.x, f.center.y - 90, '¡CARGANDO!', '#ff4a4a');
    },
    onInterrupt(f, world) {
      world.effects.text(f.center.x, f.center.y - 90, '¡INTERRUMPIDO!', '#ffd84a');
      world.effects.explosion(f.center.x, f.center.y - 20, 14);
    },
    onActive: fireMegaLaser,
  };
}

// de dónde sale el rayo: del pecho del jefe, a la altura de los personajes normales
function eye(f) {
  const k = (f.def.renderScale || 1.5) / 1.5;
  return f.localToWorld(f.facing * 14 * k, -40);
}

export function drawCharge(ctx, f, time) {
  const m = f.move;
  if (!m || m.name !== 'megaLaser' || f.moveTick >= m.startup) return;
  const k = f.moveTick / m.startup; // 0 -> 1
  const e = eye(f);
  const r = 3 + k * 14 + Math.sin(time * 30) * 1.5;
  glow(ctx, e.x, e.y, r * 4, '#ff3a2a', 0.5 + k * 0.4);
  pxCircle(ctx, e.x, e.y, r, '#ff4a2a');
  pxCircle(ctx, e.x, e.y, r * 0.6, '#ffd0a0');
  pxCircle(ctx, e.x, e.y, r * 0.3, '#ffffff');
  // partículas que se juntan
  for (let i = 0; i < 6; i++) {
    const a = time * 4 + i;
    const d = 40 * (1 - ((time * 2 + i * 0.17) % 1));
    pxRect(ctx, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 2, 2, '#ffb08a');
  }
  // barra de carga sobre el jefe
  const b = f.hurtbox;
  pxRect(ctx, b.x - 6, b.y - 16, b.w + 12, 5, '#1a0a0a');
  pxRect(ctx, b.x - 5, b.y - 15, Math.round((b.w + 10) * k), 3, k > 0.8 ? '#ff2a2a' : '#ff8a2a');
}

function fireMegaLaser(f, world) {
  world.camera.addShake(6);
  world.screenFlash = 4;
  world.projectiles.add({
    owner: f, kind: 'megalaser', x: f.x, y: f.y, w: 1, h: 1, life: 999,
    solid: false, pierce: true, rehit: 8, noReflect: true,
    hit: { damage: 4, knockback: { x: 160, y: 60 }, hitstun: 14, hitstop: 1, shake: 1 },
    update(p, dt, w) {
      if (f.state !== 'attack' || !f.move || f.move.name !== 'megaLaser' || f.isKO) { p.dead = true; return; }
      const o = eye(f);
      const d = f.forward;
      const len = w.level.ray(o.x, o.y, Math.sign(d.x), Math.sign(d.y), 700);
      p.ox = o.x; p.oy = o.y; p.ex = o.x + d.x * len; p.ey = o.y + d.y * len;
      p.x = (p.ox + p.ex) / 2; p.y = (p.oy + p.ey) / 2;
      p.w = Math.max(16, Math.abs(p.ex - p.ox)); p.h = Math.max(16, Math.abs(p.ey - p.oy));
      p.dir = Math.sign(d.x) || 1;
      if (p.age % 4 === 0) { w.effects.spark(p.ex, p.ey, -p.dir, 4, '#ffb02e'); w.camera.addShake(1); }
    },
    draw(ctx, p, time) {
      if (p.ox === undefined) return;
      const wob = Math.sin(time * 50) * 2;
      glowLine(ctx, p.ox, p.oy, p.ex, p.ey, 22 + wob, '#ff3a2a', 0.9);
      pxLine(ctx, p.ox, p.oy, p.ex, p.ey, 12 + Math.round(wob), '#ff4a2a');
      pxLine(ctx, p.ox, p.oy, p.ex, p.ey, 6, '#ffd0a0');
      pxLine(ctx, p.ox, p.oy, p.ex, p.ey, 2, '#ffffff');
      glow(ctx, p.ex, p.ey, 40, '#ffd0a0', 0.8);
    },
  });
}
