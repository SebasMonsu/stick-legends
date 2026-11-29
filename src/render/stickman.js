import { pxLine, pxCircle, pxRect } from './pixel.js';
import { getPose } from './poses.js';
import { ACCESSORIES, setAccessoryScale } from './accessories.js';
import { shade } from './color.js';

// Largo de los "huesos" en unidades locales. Se multiplican por STICK_SCALE al dibujar
// (40 unidades x 1.5 = ~60 px de alto en pantalla).
export const BONES = { thigh: 9, shin: 9, torso: 13, upperArm: 7, foreArm: 7, headR: 4, neck: 5 };
export const STICK_SCALE = 1.5;

const lerp = (a, b, k) => a + (b - a) * k;

// Calcula la posición de cada articulación (coordenadas locales: pies en 0,0,
// x hacia adelante, y negativo hacia arriba).
export function buildSkeleton(pose) {
  const B = BONES;
  const ext = (lg) => Math.cos(lg[0]) * B.thigh + Math.cos(lg[1]) * B.shin;
  const hipY = (pose.airborne ? -(B.thigh + B.shin) : -Math.max(ext(pose.legF), ext(pose.legB), 4)) + (pose.bob || 0);
  const hip = { x: 0, y: hipY };
  const neck = { x: hip.x + Math.sin(pose.lean) * B.torso, y: hip.y - Math.cos(pose.lean) * B.torso };
  const ha = pose.lean + pose.headTilt;
  const head = { x: neck.x + Math.sin(ha) * B.neck, y: neck.y - Math.cos(ha) * B.neck };
  const shoulder = { x: lerp(neck.x, hip.x, 0.1), y: lerp(neck.y, hip.y, 0.1) };
  const limb = (root, [u, l], L1, L2) => {
    const mid = { x: root.x + Math.sin(u) * L1, y: root.y + Math.cos(u) * L1 };
    return [mid, { x: mid.x + Math.sin(l) * L2, y: mid.y + Math.cos(l) * L2 }];
  };
  const [kneeF, footF] = limb(hip, pose.legF, B.thigh, B.shin);
  const [kneeB, footB] = limb(hip, pose.legB, B.thigh, B.shin);
  const [elbowF, handF] = limb(shoulder, pose.armF, B.upperArm, B.foreArm);
  const [elbowB, handB] = limb(shoulder, pose.armB, B.upperArm, B.foreArm);
  // punta del pie (para dibujar el pie hacia adelante)
  const toeF = { x: footF.x + 2, y: footF.y };
  const toeB = { x: footB.x + 2, y: footB.y };
  return { hip, neck, head, shoulder, kneeF, footF, toeF, kneeB, footB, toeB, elbowF, handF, elbowB, handB };
}

// Segmento con volumen: color base + línea de brillo del lado de la luz (arriba-izquierda).
function seg(ctx, a, b, w, col, hi) {
  pxLine(ctx, a.x, a.y, b.x, b.y, w, col);
  if (!hi || w < 3) return;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const L = Math.hypot(dx, dy) || 1;
  let nx = -dy / L;
  let ny = dx / L;
  if (nx + ny > 0) { nx = -nx; ny = -ny; }
  const o = Math.floor(w / 2);
  pxLine(ctx, a.x + nx * o, a.y + ny * o, b.x + nx * o, b.y + ny * o, 1, hi);
}

// Dibuja un stickman en pixel art.
//   x, y   : pies en el mundo     facing: 1 derecha / -1 izquierda
//   anim   : nombre de animación   time: segundos en la animación   progress: 0..1 (ataques)
//   opts   : { alpha, flash, vx, scale, globalTime }
export function drawStickman(ctx, character, x, y, facing, anim, time, progress, opts = {}) {
  const pose = getPose(anim, time, progress);
  const sk = buildSkeleton(pose);
  const k = opts.scale ?? character.renderScale ?? STICK_SCALE;
  const c = Math.cos(pose.rot);
  const s = Math.sin(pose.rot);
  const oy = y - (pose.rot ? 3 : 0);
  // local -> pantalla (rotación de cuerpo entero, escala y espejo según facing)
  const T = (p) => {
    const rx = p.x * c - p.y * s;
    const ry = p.x * s + p.y * c;
    return { x: x + rx * facing * k, y: oy + ry * k };
  };
  const S = {};
  for (const key in sk) S[key] = T(sk[key]);

  const base = character.colors;
  const flash = !!opts.flash;
  const colors = flash
    ? { ...base, body: '#ffffff', bodyBack: '#f0f0f0', accent: '#ffffff', accent2: '#ffffff', wingShade: '#ffffff' }
    : base;
  const body = colors.body;
  const back = colors.bodyBack;
  const hi = flash ? null : shade(body, 0.35);
  const backHi = flash ? null : shade(back, 0.2);
  const outline = flash ? '#ffffff' : (colors.outline || shade(body, -0.6));

  const LW = 3;                         // grosor de extremidades
  const TW = 4;                         // grosor del torso
  const HR = Math.round(BONES.headR * k); // radio de la cabeza

  setAccessoryScale(k);
  const info = { ctx, sk, S, T, facing, time: opts.globalTime ?? time, colors, pose, vx: opts.vx || 0, anim, k, fighter: opts.fighter || null };
  const hidden = opts.hidden;
  const acc = (character.accessories || [])
    .filter((n) => !(hidden && hidden.has(n)))
    .map((n) => ACCESSORIES[n]).filter(Boolean);

  const backParts = [['shoulder', 'elbowB', 'handB'], ['hip', 'kneeB', 'footB', 'toeB']];
  const frontParts = [['hip', 'kneeF', 'footF', 'toeF'], ['shoulder', 'elbowF', 'handF']];
  const drawChain = (chain, w, col, h) => {
    for (let i = 0; i < chain.length - 1; i++) {
      const isFoot = i === 2;
      seg(ctx, S[chain[i]], S[chain[i + 1]], isFoot ? w - 1 : w, col, isFoot ? null : h);
    }
    pxCircle(ctx, S[chain[1]].x, S[chain[1]].y, 1, col); // articulación redondeada
    if (chain[2].startsWith('hand')) pxCircle(ctx, S[chain[2]].x, S[chain[2]].y, 2, col); // puño
  };

  ctx.save();
  ctx.globalAlpha = opts.alpha ?? 1;

  for (const a of acc) if (a.layer === 'back') a.draw(info);

  // contorno (todo un poco más grueso en color oscuro, debajo)
  for (const ch of [...backParts, ...frontParts]) drawChain(ch, LW + 2, outline, null);
  pxLine(ctx, S.hip.x, S.hip.y, S.neck.x, S.neck.y, TW + 2, outline);
  pxCircle(ctx, S.head.x, S.head.y, HR + 1, outline);

  // extremidades traseras (más oscuras = profundidad)
  for (const ch of backParts) drawChain(ch, LW, back, backHi);
  // torso
  seg(ctx, S.hip, S.neck, TW, body, hi);
  pxCircle(ctx, S.hip.x, S.hip.y, 2, body);
  for (const a of acc) if (a.layer === 'mid') a.draw(info);
  // extremidades delanteras
  for (const ch of frontParts) drawChain(ch, LW, body, hi);

  // cabeza con sombra y brillo
  const hx = S.head.x;
  const hy = S.head.y;
  if (flash) {
    pxCircle(ctx, hx, hy, HR, body);
  } else {
    pxCircle(ctx, hx, hy, HR, shade(body, -0.3));
    pxCircle(ctx, hx - 1, hy - 1, HR - 1, body);
    pxRect(ctx, hx - 3, hy - 4, 2, 1, hi);
    pxRect(ctx, hx - 4, hy - 3, 1, 2, hi);
  }

  for (const a of acc) if (a.layer === 'front') a.draw(info);
  ctx.restore();
}
