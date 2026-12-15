// EUTANASIO: dibujos del conejo gigante (como el peluche: gordito, gris celeste con
// panza blanca, UNA oreja, manitos y patitas rosadas) con ojos rojos brillantes,
// la zanahoria, y la animación de la zanahoria dorada.
import { CONFIG } from '../config.js';
import { pxRect, pxText } from './pixel.js';
import { glow } from './light.js';
import { drawStickmanHD } from './stickman.js';

const FUR = '#a9b9cf';
const FUR_DARK = '#8496b0';
const BELLY = '#f4f4f6';
const PINK = '#e3c6c8';
const PINK_DARK = '#c79ea4';

function ell(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, Math.PI * 2);
  ctx.fill();
}

// conejo gigante con los pies en (x, y). H = alto total sin la oreja
export function drawGiantBunny(ctx, x, y, facing, time, opts = {}) {
  const H = opts.height || 150;
  const moving = opts.moving;
  // rebote al caminar (se aplasta y se estira)
  const bounce = moving ? Math.abs(Math.sin(time * 9)) : 0;
  const sy = 1 - bounce * 0.07;
  const sx = 1 + bounce * 0.05;
  ctx.save();
  ctx.globalAlpha = opts.alpha ?? 1;
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(facing * sx, sy);
  // (desde acá, +x es "hacia adelante")
  const cy = -H * 0.5;
  // la oreja (una sola, arriba, un poco hacia atrás)
  ell(ctx, H * 0.06, -H * 1.02, H * 0.1, H * 0.22, FUR_DARK, 0.18);
  ell(ctx, H * 0.065, -H * 1.0, H * 0.075, H * 0.19, PINK, 0.18);
  // cuerpo: un huevo gordito
  ell(ctx, 0, cy, H * 0.4, H * 0.5, FUR_DARK);
  ell(ctx, -H * 0.01, cy, H * 0.38, H * 0.48, FUR);
  // cara y panza blancas
  ell(ctx, H * 0.06, -H * 0.62, H * 0.27, H * 0.2, BELLY);
  ell(ctx, H * 0.05, -H * 0.33, H * 0.3, H * 0.3, BELLY);
  // ojos rojos brillantes
  const ex = [H * 0.0, H * 0.2];
  for (const e of ex) {
    glow(ctx, e, -H * 0.72, H * 0.1, '#ff2a2a', 0.7 + Math.sin(time * 8) * 0.15);
    ell(ctx, e, -H * 0.72, H * 0.042, H * 0.046, '#3a0000');
    ell(ctx, e, -H * 0.72, H * 0.032, H * 0.036, '#ff2020');
    ell(ctx, e - H * 0.012, -H * 0.735, H * 0.011, H * 0.011, '#ffe0e0');
  }
  // naricita y boca cosida (una "Y" rosa)
  ctx.strokeStyle = '#e05a8a';
  ctx.lineWidth = Math.max(1, H * 0.012);
  ctx.beginPath();
  ctx.moveTo(H * 0.07, -H * 0.66); ctx.lineTo(H * 0.1, -H * 0.635); ctx.lineTo(H * 0.13, -H * 0.66);
  ctx.moveTo(H * 0.1, -H * 0.635); ctx.lineTo(H * 0.1, -H * 0.6);
  ctx.stroke();
  // manitos rosadas
  ell(ctx, H * 0.0, -H * 0.42, H * 0.06, H * 0.075, PINK_DARK, 0.4);
  ell(ctx, H * 0.0, -H * 0.425, H * 0.05, H * 0.065, PINK, 0.4);
  ell(ctx, H * 0.22, -H * 0.47, H * 0.06, H * 0.075, PINK_DARK, -0.4);
  ell(ctx, H * 0.22, -H * 0.475, H * 0.05, H * 0.065, PINK, -0.4);
  // patitas
  const step = moving ? Math.sin(time * 9) * H * 0.04 : 0;
  ell(ctx, -H * 0.18 + step, -H * 0.03, H * 0.11, H * 0.05, PINK_DARK);
  ell(ctx, -H * 0.18 + step, -H * 0.035, H * 0.1, H * 0.04, PINK);
  ell(ctx, H * 0.2 - step, -H * 0.03, H * 0.11, H * 0.05, PINK_DARK);
  ell(ctx, H * 0.2 - step, -H * 0.035, H * 0.1, H * 0.04, PINK);
  if (opts.flash) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillRect(-H, -H * 1.3, H * 2, H * 1.4);
  }
  ctx.restore();
}

// una zanahoria (dorada si gold), apuntando hacia "dir"
export function drawCarrot(ctx, x, y, dir = 1, size = 1, gold = false) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(dir * size, size);
  ctx.fillStyle = gold ? '#ffd84a' : '#ff8a1a';
  ctx.beginPath();
  ctx.moveTo(-8, -4); ctx.lineTo(10, 0); ctx.lineTo(-8, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = gold ? '#fff3a0' : '#ffb04a';
  ctx.fillRect(-6, -2, 6, 1);
  ctx.fillStyle = gold ? '#c79a10' : '#c85a00';
  ctx.fillRect(-3, 1, 3, 1);
  ctx.fillRect(1, -1, 2, 1);
  ctx.fillStyle = gold ? '#9ad84a' : '#3fbf4a';
  ctx.fillRect(-12, -4, 4, 2);
  ctx.fillRect(-13, -1, 5, 2);
  ctx.fillRect(-12, 2, 4, 2);
  ctx.restore();
}

// ANIMACIÓN: Eutanasio agarra una zanahoria dorada brillante, se la come y se vuelve gigante.
// t = ticks desde que empezó (dura CUTSCENE_TICKS)
export const CUTSCENE_TICKS = 170;
export function drawBunnyCutscene(ctx, t, def, time) {
  const W = CONFIG.WIDTH;
  const H = CONFIG.HEIGHT;
  ctx.save();
  ctx.fillStyle = 'rgba(6,4,10,0.88)';
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2;
  const gy = H - 70;
  pxText(ctx, 'EUTANASIO', cx, 22, '#ffd84a', 'center', 24, '#7a1a10');
  if (t < 120) {
    // Eutanasio (forma normal) con la zanahoria dorada
    if (def) drawStickmanHD(ctx, def, cx - 20, gy, 1, t < 70 ? 'idle' : 'attack1', time, t < 70 ? null : ((t - 70) % 16) / 16, { globalTime: time, scale: 3.2 });
    const eat = Math.max(0, (t - 70) / 50); // 0 -> 1 mientras se la come
    const carX = cx + 40 - eat * 40;
    const carY = gy - 120 - eat * 60;
    const size = 3 * (1 - eat * 0.9);
    // brillo y rayos dorados
    const pulse = 0.6 + Math.sin(time * 10) * 0.2;
    glow(ctx, carX, carY, 70 * (1 - eat * 0.6), '#ffd84a', pulse);
    ctx.strokeStyle = 'rgba(255,230,120,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const a = time * 1.5 + (i / 10) * Math.PI * 2;
      const r0 = 26 * size / 3 + 6;
      const r1 = r0 + 22 + Math.sin(time * 6 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(carX + Math.cos(a) * r0, carY + Math.sin(a) * r0);
      ctx.lineTo(carX + Math.cos(a) * r1, carY + Math.sin(a) * r1);
      ctx.stroke();
    }
    if (size > 0.4) drawCarrot(ctx, carX, carY, -1, size, true);
    if (t < 70) pxText(ctx, '¡UNA ZANAHORIA DORADA!', cx, 56, '#fff3a0', 'center', 16);
    else {
      pxText(ctx, 'ÑAM ÑAM ÑAM', cx, 56, '#ffb02e', 'center', 16);
      for (let i = 0; i < 4; i++) pxRect(ctx, carX + Math.sin(time * 20 + i) * 20, carY + 10 + ((t * 3 + i * 9) % 30), 3, 3, '#ffd84a');
    }
  } else {
    // ¡se vuelve gigante! (destello y el conejo creciendo)
    const k = Math.min(1, (t - 120) / 30);
    if (t < 130) {
      ctx.fillStyle = `rgba(255,255,255,${1 - (t - 120) / 10})`;
      ctx.fillRect(0, 0, W, H);
    }
    glow(ctx, cx, gy - 120, 200, '#ff2a2a', 0.35);
    drawGiantBunny(ctx, cx, gy + 10, 1, time, { height: 60 + k * 160 });
    pxText(ctx, '¡EUTANASIO GIGANTE!', cx, 56, '#ff4a3a', 'center', 16, '#2a0a08');
  }
  ctx.restore();
}
