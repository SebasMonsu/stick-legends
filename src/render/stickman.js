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

// Resolución de dibujo: cuántos píxeles reales hay por cada píxel del juego.
// (la fija main.js según la pantalla; los personajes se dibujan con ese detalle)
let RES = 1;
export function setRes(r) { RES = r; }
export function getRes() { return RES; }

// Segmento con volumen: color base + brillo del lado de la luz (arriba-izquierda)
// y, con alta resolución, sombra del lado contrario.
function seg(ctx, a, b, w, col, hi, sh) {
  pxLine(ctx, a.x, a.y, b.x, b.y, w, col);
  if (!hi || w < 3) return;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const L = Math.hypot(dx, dy) || 1;
  let nx = -dy / L;
  let ny = dx / L;
  if (nx + ny > 0) { nx = -nx; ny = -ny; }
  const o = Math.floor(w / 2);
  const lw = w >= 7 ? 2 : 1;
  pxLine(ctx, a.x + nx * (o - lw + 1), a.y + ny * (o - lw + 1), b.x + nx * (o - lw + 1), b.y + ny * (o - lw + 1), lw, hi);
  if (sh && w >= 5) pxLine(ctx, a.x - nx * o, a.y - ny * o, b.x - nx * o, b.y - ny * o, lw, sh);
}

// Dibuja el stickman con TODO el detalle de la pantalla: el origen (x, y) está en
// coordenadas del juego, pero los trazos se hacen en píxeles reales.
export function drawStickmanHD(ctx, character, x, y, facing, anim, time, progress, opts = {}) {
  const r = RES;
  ctx.save();
  ctx.translate(Math.round(x * r) / r, Math.round(y * r) / r);
  ctx.scale(1 / r, 1 / r);
  const k = (opts.scale ?? character.renderScale ?? STICK_SCALE) * r;
  drawStickman(ctx, character, 0, 0, facing, anim, time, progress, { ...opts, scale: k });
  ctx.restore();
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
  // giros: alrededor de los pies o (pose.spinHip) alrededor de la cadera; pose.lift = elevación
  const py = pose.spinHip ? sk.hip.y : 0;
  const lift = pose.lift || 0;
  const T = (p) => {
    const rx = p.x * c - (p.y - py) * s;
    const ry = p.x * s + (p.y - py) * c + py + lift;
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
  const lo = flash ? null : shade(body, -0.22);
  const backHi = flash ? null : shade(back, 0.2);
  const backLo = flash ? null : shade(back, -0.2);
  const outline = flash ? '#ffffff' : (colors.outline || shade(body, -0.6));

  // grosores proporcionales a la escala (con alta resolución hay más detalle)
  const LW = Math.max(3, Math.round(2 * k));    // extremidades
  const TW = Math.max(4, Math.round(2.7 * k));  // torso
  const OL = Math.max(2, Math.round(0.8 * k));  // contorno
  const HR = Math.round(BONES.headR * k);       // radio de la cabeza
  const JR = Math.max(1, Math.round(0.7 * k));  // articulaciones
  const FR = Math.max(2, Math.round(1.35 * k)); // puños
  const u = k / 1.5;                            // 1 = resolución normal

  setAccessoryScale(k);
  const info = { ctx, sk, S, T, facing, time: opts.globalTime ?? time, colors, pose, vx: opts.vx || 0, anim, k, fighter: opts.fighter || null };
  const hidden = opts.hidden;
  const acc = (character.accessories || [])
    .filter((n) => !(hidden && hidden.has(n)))
    .map((n) => ACCESSORIES[n]).filter(Boolean);

  const backParts = [['shoulder', 'elbowB', 'handB'], ['hip', 'kneeB', 'footB', 'toeB']];
  const frontParts = [['hip', 'kneeF', 'footF', 'toeF'], ['shoulder', 'elbowF', 'handF']];
  const drawChain = (chain, w, col, h, sh) => {
    for (let i = 0; i < chain.length - 1; i++) {
      const isFoot = i === 2;
      seg(ctx, S[chain[i]], S[chain[i + 1]], isFoot ? Math.max(2, w - Math.round(u)) : w, col, isFoot ? null : h, isFoot ? null : sh);
    }
    const ex = w > LW ? (w - LW) / 2 : 0; // (en el contorno, un poco más grande)
    pxCircle(ctx, S[chain[1]].x, S[chain[1]].y, JR + ex, col); // articulación redondeada
    if (chain[2].startsWith('hand')) {
      pxCircle(ctx, S[chain[2]].x, S[chain[2]].y, FR + ex, col); // puño
      if (h && u >= 1.5) pxCircle(ctx, S[chain[2]].x - u * 0.6, S[chain[2]].y - u * 0.6, Math.max(1, FR - 2 * u), h);
    }
  };

  ctx.save();
  ctx.globalAlpha = opts.alpha ?? 1;

  for (const a of acc) if (a.layer === 'back') a.draw(info);

  // contorno (todo un poco más grueso en color oscuro, debajo)
  for (const ch of [...backParts, ...frontParts]) drawChain(ch, LW + OL, outline, null);
  pxLine(ctx, S.hip.x, S.hip.y, S.neck.x, S.neck.y, TW + OL, outline);
  pxCircle(ctx, S.head.x, S.head.y, HR + Math.ceil(OL / 2), outline);

  // extremidades traseras (más oscuras = profundidad)
  for (const ch of backParts) drawChain(ch, LW, back, backHi, backLo);
  // torso
  seg(ctx, S.hip, S.neck, TW, body, hi, lo);
  pxCircle(ctx, S.hip.x, S.hip.y, Math.round(TW / 2), body);
  // pecho/hombros un poco más anchos que la cintura (más "realista")
  if (u >= 1.5) pxLine(ctx, S.neck.x, S.neck.y + u, S.shoulder.x, S.shoulder.y + u * 2, TW + Math.round(u), body);
  for (const a of acc) if (a.layer === 'mid') a.draw(info);
  // extremidades delanteras
  for (const ch of frontParts) drawChain(ch, LW, body, hi, lo);

  // cabeza con sombra y brillo
  const hx = S.head.x;
  const hy = S.head.y;
  if (flash) {
    pxCircle(ctx, hx, hy, HR, body);
  } else {
    pxCircle(ctx, hx, hy, HR, shade(body, -0.3));
    pxCircle(ctx, hx - u, hy - u, HR - Math.max(1, Math.round(u)), body);
    if (u >= 1.5) pxCircle(ctx, hx - HR * 0.35, hy - HR * 0.4, Math.max(1, Math.round(HR * 0.28)), shade(body, 0.18));
    pxRect(ctx, hx - 3 * u, hy - 4 * u, Math.max(2, Math.round(2 * u)), Math.max(1, Math.round(u)), hi);
    pxRect(ctx, hx - 4 * u, hy - 3 * u, Math.max(1, Math.round(u)), Math.max(2, Math.round(2 * u)), hi);
  }

  for (const a of acc) if (a.layer === 'front') a.draw(info);
  ctx.restore();
}
