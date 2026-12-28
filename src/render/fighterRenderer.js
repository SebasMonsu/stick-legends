import { drawDragon } from '../game/lava.js';
import { Animator } from '../engine/animator.js';
import { drawStickmanHD } from './stickman.js';
import { pxRing, pxRect, pxText } from './pixel.js';
import { drawGiantBunny } from './bunny.js';
import { softShadow, glow } from './light.js';
import { drawCharge } from '../powers/megalaser.js';

// Dibuja un luchador: usa su hoja de sprites si existe la animación,
// si no, el stickman procedural. Todo se dibuja en el "marco local" del luchador
// (pies en 0,0), rotado según su gravedad: así camina por paredes y techo.
function drawPose(ctx, f, anim, time, progress, opts) {
  const sheet = f.sheet;
  if (sheet && sheet.has(anim)) {
    const frame = Animator.frameFor(sheet.animations[anim], time, progress);
    ctx.save();
    ctx.globalAlpha = opts.alpha ?? 1;
    if (opts.flash) ctx.filter = 'brightness(0) invert(1)'; // destello blanco al recibir daño
    sheet.draw(ctx, frame, 0, 0, opts.facing);
    ctx.restore();
  } else {
    drawStickmanHD(ctx, f.def, 0, 0, opts.facing, anim, time, progress, opts);
  }
}

function withFrame(ctx, x, y, angle, fn) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (angle) ctx.rotate(angle);
  fn();
  ctx.restore();
}

// Estela curva del golpe (smear), típica de las animaciones de pelea.
function drawSmear(ctx, f) {
  const m = f.move;
  if (!m || m.smear === false || !m.hitbox) return;
  const start = m.startup;
  const end = m.startup + m.active + 3;
  if (f.moveTick < start || f.moveTick > end) return;
  const k = (f.moveTick - start) / (end - start);
  const hb = m.hitbox;
  const cx = f.facing * (hb.x + hb.w * 0.1);
  const cy = hb.y + hb.h / 2;
  const R = hb.w * 0.9;
  ctx.fillStyle = m.smearColor || f.def.colors.smear || '#ffffff';
  ctx.globalAlpha = 0.85 * (1 - k * 0.8);
  const a0 = -1.2 + k * 0.6;
  const a1 = 1.0;
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const a = a0 + (a1 - a0) * t;
    const thick = Math.max(1, Math.round(Math.sin(t * Math.PI) * 4 * (1 - k * 0.5)));
    for (let r = 0; r < thick; r++) {
      const rr = R - r;
      ctx.fillRect(Math.round(cx + Math.cos(a) * rr * f.facing), Math.round(cy + Math.sin(a) * rr * 0.75), 1, 1);
    }
  }
  ctx.globalAlpha = 1;
}

export function drawFighter(ctx, f, globalTime, world) {
  // sombra en el piso que tenga debajo
  if (f.grav === 'down' && world && !(f.invisible > 0)) {
    const gy = world.level.groundBelow(f.x, f.y - 1);
    if (gy !== null) {
      const big = (f.def.renderScale || 1.5) / 1.5;
      const sh = Math.max(5, (16 - Math.max(0, (gy - f.y) / 10)) * big);
      softShadow(ctx, f.x, gy, sh, 0.45);
    }
  }

  // estela del impulso / vuelo rápido
  if (!(f.invisible > 0)) for (const t of f.trail) {
    withFrame(ctx, t.x, t.y, t.angle, () => drawPose(ctx, f, t.anim, t.time, null, {
      facing: t.facing, alpha: (t.life / 10) * 0.35, vx: f.vx, globalTime, fighter: f, hidden: f.hidden,
    }));
  }

  const anim = f.animName();
  const progress = f.move ? f.moveProgress : null;
  let alpha = f.invuln > 0 && f.state !== 'dash' && Math.floor(globalTime * 30) % 2 ? 0.5 : 1;
  // invisible: casi no se ve (un brillito de vez en cuando)
  // contra otra persona (2 jugadores) es invisible de verdad: no se ve nada
  const fullyInvisible = f.invisible > 0 && world && !world.cpuEnabled;
  if (f.invisible > 0) alpha = f.invisible < 40 && Math.floor(globalTime * 15) % 2 ? 0.5 : Math.floor(globalTime * 4) % 5 === 0 ? 0.14 : 0.07;
  if (fullyInvisible && f.invisible >= 40) return;
  if (f.dragonForm > 0) {
    // CIPICO hecho DRAGON lila
    const blink = f.dragonForm < 90 && Math.floor(globalTime * 10) % 2;
    ctx.save();
    ctx.globalAlpha = alpha * (blink ? 0.6 : 1);
    ctx.filter = 'hue-rotate(275deg) saturate(1.4)';
    const P = (x, y) => ({ x, y, s: 1 });
    ctx.translate(f.x, f.y - 30);
    ctx.scale(0.55, 0.55);
    drawDragon(ctx, P, { x: 0, y: 0, z: 0, dir: f.facing, flap: globalTime * 9, open: f.move ? 1 : 0.2, flash: f.flash > 0 ? 1 : 0 }, globalTime);
    ctx.restore();
    glow(ctx, f.x, f.y - 30, 70, '#b45aff', 0.3);
  } else if (f.giant) {
    // EUTANASIO convertido en conejo gigante
    const moving = Math.abs(f.vx || 0) > 30 || anim === 'walk' || anim === 'run';
    drawGiantBunny(ctx, f.x, f.y, f.facing, globalTime, { height: 150, moving, flash: f.flash > 0, alpha });
  } else withFrame(ctx, f.x, f.y, f.G.angle, () => {
    // aplastado por el conejo gigante: queda bajito y ancho
    if (f.squashed > 0) ctx.scale(1.35, 0.35);
    drawPose(ctx, f, anim, f.anim.time, progress, {
      facing: f.facing, alpha, flash: f.flash > 0, vx: f.vx, globalTime, fighter: f, hidden: f.hidden,
    });
    drawSmear(ctx, f);
  });
  // nombre arriba de la cabeza (Eutanasio)
  if (f.def.nameTag && !f.isKO && !(f.invisible > 0)) {
    const b = f.hurtbox;
    pxText(ctx, f.def.nameTag, Math.round(f.x), Math.round(b.y - 14 + Math.sin(globalTime * 3) * 1.5), f.def.legendary ? f.def.colors.accent2 : '#ffd8e8', 'center', 8, f.def.legendary ? '#05050a' : '#3a2a4a');
  }
  // carga del mega láser de los jefes
  drawCharge(ctx, f, globalTime);
  // aura de la segunda forma de los jefes
  if (f.phase2) {
    const c = f.center;
    glow(ctx, c.x, c.y, f.hurtbox.h * 0.9, f.def.colors.accent, 0.35 + Math.sin(globalTime * 6) * 0.1);
  }
  // escudo
  if (f.shield > 0) {
    const c = f.center;
    const b = f.hurtbox;
    ctx.save();
    ctx.globalAlpha = f.shield < 30 && Math.floor(globalTime * 15) % 2 ? 0.3 : 0.7;
    pxRing(ctx, c.x, c.y, b.w / 2 + 12, b.h / 2 + 8, f.shieldColor || '#7fd4ff', 2);
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = f.shieldColor || '#7fd4ff';
    ctx.fillRect(Math.round(b.x - 8), Math.round(b.y - 6), Math.round(b.w + 16), Math.round(b.h + 12));
    ctx.restore();
  }
  // comiendo nachos: bolsa naranja en la mano y un nacho que va a la boca
  if (f.eating > 0 && !f.isKO) {
    const b = f.hurtbox;
    const hx = Math.round(f.x + f.facing * (b.w / 2 + 4));
    const hy = Math.round(b.y + b.h * 0.45);
    pxRect(ctx, hx - 6, hy - 2, 12, 15, '#8a2a00');
    pxRect(ctx, hx - 5, hy - 1, 10, 13, '#ff7a1a');
    pxRect(ctx, hx - 5, hy + 3, 10, 4, '#ffd84a');
    pxRect(ctx, hx - 2, hy + 4, 4, 2, '#c83a10');
    pxRect(ctx, hx - 6, hy - 4, 12, 2, '#c8c8d0'); // borde de la bolsa
    const k = (globalTime * 2) % 1; // el nacho sube de la bolsa a la boca
    const nx = Math.round(hx + (f.x - hx) * k);
    const ny = Math.round(hy - 2 + (b.y + 8 - (hy - 2)) * k);
    pxRect(ctx, nx - 2, ny - 2, 4, 4, '#ff9a1a');
    pxRect(ctx, nx - 1, ny - 3, 2, 1, '#ffd84a');
    if (Math.floor(globalTime * 3) % 2 === 0) pxText(ctx, 'ÑAM', f.x, b.y - 14, '#ffb02e', 'center', 8, null);
  }
  // congelado: burbuja cian y el símbolo de pausa
  if (f.frozen > 0) {
    const c = f.center;
    const b = f.hurtbox;
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#4fe3ff';
    ctx.fillRect(Math.round(b.x - 4), Math.round(b.y - 4), Math.round(b.w + 8), Math.round(b.h + 8));
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#bff6ff';
    ctx.fillRect(Math.round(c.x - 5), Math.round(b.y - 16), 3, 9);
    ctx.fillRect(Math.round(c.x + 2), Math.round(b.y - 16), 3, 9);
    ctx.restore();
  }
}
