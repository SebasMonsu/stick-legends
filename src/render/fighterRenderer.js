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

export function drawFighter(ctx, f, globalTime) {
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

  // sombra en el suelo
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  const sh = Math.max(3, 9 - Math.max(0, (CONFIG.GROUND_Y - f.y) / 12));
  ctx.fillRect(Math.round(f.x - sh), CONFIG.GROUND_Y, Math.round(sh * 2), 2);

  drawPose(ctx, f, f.x, f.y, f.facing, anim, f.anim.time, progress, {
    alpha, flash: f.flash > 0, vx: f.vx, globalTime,
  });
}
