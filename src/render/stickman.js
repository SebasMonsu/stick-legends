import { pxLine, pxCircle, pxRing, pxRect } from './pixel.js';
import { getPose } from './poses.js';
import { ACCESSORIES } from './accessories.js';

// Largo de los "huesos" en píxeles. Altura total ≈ 40 px.
export const BONES = { thigh: 9, shin: 9, torso: 13, upperArm: 7, foreArm: 7, headR: 4, neck: 5 };

const lerp = (a, b, k) => a + (b - a) * k;

// Calcula la posición de cada articulación (coordenadas locales: pies en 0,0,
// x hacia adelante, y negativo hacia arriba).
export function buildSkeleton(pose) {
  const B = BONES;
  const ext = (lg) => Math.cos(lg[0]) * B.thigh + Math.cos(lg[1]) * B.shin;
  const hipY = pose.airborne ? -(B.thigh + B.shin) : -Math.max(ext(pose.legF), ext(pose.legB), 4);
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
  return { hip, neck, head, shoulder, kneeF, footF, kneeB, footB, elbowF, handF, elbowB, handB };
}

// Dibuja un stickman en pixel art.
//   x, y   : pies en el mundo     facing: 1 derecha / -1 izquierda
//   anim   : nombre de animación   time: segundos en la animación   progress: 0..1 (ataques)
//   opts   : { alpha, flash, vx }
export function drawStickman(ctx, character, x, y, facing, anim, time, progress, opts = {}) {
  const pose = getPose(anim, time, progress);
  const sk = buildSkeleton(pose);
  const c = Math.cos(pose.rot);
  const s = Math.sin(pose.rot);
  const ox = x;
  const oy = y - (pose.rot ? 2 : 0);
  // local -> pantalla (con rotación de cuerpo entero y espejo según facing)
  const T = (p) => {
    const rx = p.x * c - p.y * s;
    const ry = p.x * s + p.y * c;
    return { x: ox + rx * facing, y: oy + ry };
  };
  const S = {};
  for (const k in sk) S[k] = T(sk[k]);

  const base = character.colors;
  const colors = opts.flash
    ? { ...base, body: '#ffffff', bodyBack: '#e8e8e8', accent: '#ffffff', accent2: '#ffffff', outline: null }
    : base;

  const ctxInfo = { ctx, sk, S, T, facing, time: opts.globalTime ?? time, colors, pose, vx: opts.vx || 0, anim };
  const acc = (character.accessories || []).map((n) => ACCESSORIES[n]).filter(Boolean);

  ctx.save();
  ctx.globalAlpha = opts.alpha ?? 1;

  for (const a of acc) if (a.layer === 'back') a.draw(ctxInfo);

  const limbs = [
    ['shoulder', 'elbowB', 'handB', colors.bodyBack, 2],
    ['hip', 'kneeB', 'footB', colors.bodyBack, 2],
  ];
  const front = [
    ['hip', 'kneeF', 'footF', colors.body, 2],
    ['shoulder', 'elbowF', 'handF', colors.body, 2],
  ];
  const drawLimb = ([a, b, cc, col, w], outline) => {
    const W = outline ? w + 2 : w;
    const C = outline || col;
    pxLine(ctx, S[a].x, S[a].y, S[b].x, S[b].y, W, C);
    pxLine(ctx, S[b].x, S[b].y, S[cc].x, S[cc].y, W, C);
  };

  if (colors.outline) {
    const o = colors.outline;
    [...limbs, ...front].forEach((l) => drawLimb(l, o));
    pxLine(ctx, S.hip.x, S.hip.y, S.neck.x, S.neck.y, 5, o);
    pxCircle(ctx, S.head.x, S.head.y, BONES.headR + 1, o);
  }

  limbs.forEach((l) => drawLimb(l));
  pxLine(ctx, S.hip.x, S.hip.y, S.neck.x, S.neck.y, 3, colors.body);
  for (const a of acc) if (a.layer === 'mid') a.draw(ctxInfo);
  front.forEach((l) => drawLimb(l));
  pxCircle(ctx, S.head.x, S.head.y, BONES.headR, colors.body);
  // pequeño brillo para dar volumen (toque semi-realista)
  if (!opts.flash) pxRect(ctx, S.head.x - facing * 2 - (facing < 0 ? 0 : 0), S.head.y - 3, 1, 1, 'rgba(255,255,255,0.35)');

  for (const a of acc) if (a.layer === 'front') a.draw(ctxInfo);
  ctx.restore();
}

export { pxRing };
