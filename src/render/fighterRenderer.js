import { Animator } from '../engine/animator.js';
import { drawStickman } from './stickman.js';
import { CONFIG } from '../config.js';

// Dibuja un luchador: usa su hoja de sprites si existe la animación,
// si no, el stickman procedural. Así podés ir reemplazando de a poco.
function drawPose(ctx, f, x, y, facing, anim, time, progress, opts) {
  const sheet = f.sheet;
  if (sheet && sheet.has(anim)) {
    const frame = Animator.frameFor(sheet.animations[anim], time, progress);
    ctx.save();
    ctx.globalAlpha = opts.alpha ?? 1;
    if (opts.flash) ctx.filter = 'brightness(0) invert(1)'; // destello blanco al recibir daño
    sheet.draw(ctx, frame, x, y, facing);
    ctx.restore();
  } else {
    drawStickman(ctx, f.def, x, y, facing, anim, time, progress, opts);
  }
}

// Estela curva del golpe (smear), típica de las animaciones de pelea.
function drawSmear(ctx, f) {
  const m = f.move;
  if (!m || m.smear === false) return;
  const start = m.startup;
  const end = m.startup + m.active + 3;
  if (f.moveTick < start || f.moveTick > end) return;
  const k = (f.moveTick - start) / (end - start); // 0..1
  const hb = m.hitbox;
  const cx = f.x + f.facing * (hb.x + hb.w * 0.1);
  const cy = f.y + hb.y + hb.h / 2;
  const R = hb.w * 0.9;
  const color = f.def.colors.smear || '#ffffff';
  const a0 = -1.2 + k * 0.6;
  const a1 = 1.0;
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.85 * (1 - k * 0.8);
  const steps = 26;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = a0 + (a1 - a0) * t;
    const thick = Math.max(1, Math.round(Math.sin(t * Math.PI) * 4 * (1 - k * 0.5)));
    for (let r = 0; r < thick; r++) {
      const rr = R - r;
      ctx.fillRect(Math.round(cx + Math.cos(a) * rr * f.facing), Math.round(cy + Math.sin(a) * rr * 0.75), 1, 1);
    }
  }
  ctx.restore();
}

export function drawFighter(ctx, f, globalTime) {
  // sombra en el suelo
  const sh = Math.max(4, 13 - Math.max(0, (CONFIG.GROUND_Y - f.y) / 12));
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(Math.round(f.x - sh), CONFIG.GROUND_Y - 1, Math.round(sh * 2), 3);
  ctx.fillRect(Math.round(f.x - sh + 3), CONFIG.GROUND_Y + 2, Math.round(sh * 2 - 6), 1);

  // estela del impulso
  for (const t of f.trail) {
    drawPose(ctx, f, t.x, t.y, t.facing, t.anim, t.time, null, {
      alpha: (t.life / 10) * 0.35, vx: f.vx, globalTime,
    });
  }

  const anim = f.animName();
  const progress = f.move ? f.moveProgress : null;
  // parpadeo durante la invulnerabilidad del impulso
  const alpha = f.invuln > 0 && f.state !== 'dash' && Math.floor(globalTime * 30) % 2 ? 0.5 : 1;

  drawPose(ctx, f, f.x, f.y, f.facing, anim, f.anim.time, progress, {
    alpha, flash: f.flash > 0, vx: f.vx, globalTime,
  });
  drawSmear(ctx, f);
}
