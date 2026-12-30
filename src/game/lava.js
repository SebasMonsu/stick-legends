// ==================== MUNDO SECRETO DE LAVA ====================
// Se entra rompiendo (5 golpes) el muro derecho del BOSQUE.
// Adentro: todos los que estaban jugando son del MISMO EQUIPO.
//   1) LA SERPIENTE GIGANTE sale de la lava. Si la matan, deja el CUBO 3D.
//   2) Al usar el cubo TODO SE VUELVE 3D y aparece EL DRAGÓN que tira fuego.
//      Muere atacándolo o rompiendo las 5 PIEDRAS BRILLANTES (las cuidan zombis).
import { CONFIG, setWorldWidth } from '../config.js';
import { baseGeometry } from '../stages/geometry.js';
import { pxText, pxRect, pxCircle } from '../render/pixel.js';
import { glow } from '../render/light.js';
import { applyHit } from '../combat/combat.js';
import { defineCharacter } from '../characters/base.js';
import sombra from '../characters/sombra.js';
import { CpuController } from '../input/controllers.js';
import { Fighter } from './fighter.js';

export const LAVA_W = 1500;
// profundidad de las rocas y plataformas (en 3D se puede caminar adelante / atrás)
export const ROCK_Z0 = -60;
export const ROCK_Z1 = 110;
const PLAT_Z0 = -40;
const PLAT_Z1 = 70;
const G = CONFIG.GROUND_Y;
const W = CONFIG.WIDTH;
const H = CONFIG.HEIGHT;

// rocas para caminar arriba de la lava (x, ancho, altura de arriba)
export const ROCKS = [
  { x: 24, w: 156, top: 262 },
  { x: 250, w: 80, top: 280 },
  { x: 400, w: 100, top: 244 },
  { x: 570, w: 72, top: 272 },
  { x: 710, w: 124, top: 236 },
  { x: 904, w: 70, top: 268 },
  { x: 1044, w: 100, top: 248 },
  { x: 1214, w: 80, top: 276 },
  { x: 1352, w: 132, top: 258 },
];
const PLATS = [
  { x: 296, y: 192, w: 90 },
  { x: 616, y: 168, w: 112 },
  { x: 952, y: 182, w: 100 },
  { x: 1248, y: 192, w: 92 },
];
// dónde están las piedras brillantes (arriba de estas rocas)
const CRYSTAL_ROCKS = [1, 3, 5, 7, 8];

// ---------------------------------------------------------------- 3D
const D = 520;     // distancia de la cámara (más chico = más perspectiva)
const EYE = 150;   // altura de los ojos de la cámara
const ZBG = 1500;  // pared del fondo

// proyección: x,y del juego + profundidad z. Con k = 0 todo es plano (2D) y con
// k = 1 es 3D. El plano z = 0 (donde se pelea) queda igual en los dos.
export function makeProj(camX, k) {
  const ex = camX + W / 2;
  return (x, y, z) => {
    const s = D / (D + Math.max(-300, z) * k);
    return { x: W / 2 + (x - ex) * s, y: EYE + (y - EYE) * s, s };
  };
}

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---------------------------------------------------------------- escenario
export function lavaStageDef(getView) {
  const geometry = baseGeometry();
  for (const r of ROCKS) geometry.push({ x: r.x, y: r.top, w: r.w, h: G - r.top, rock: true, zr: [ROCK_Z0, ROCK_Z1] });
  for (const p of PLATS) geometry.push({ x: p.x, y: p.y, w: p.w, h: 8, oneWay: true, zr: [PLAT_Z0, PLAT_Z1] });
  geometry.push({ type: 'lava', x: 16, y: G - 5, w: LAVA_W - 32, h: 5 });
  return {
    name: 'MUNDO DE LAVA',
    lava: true,
    tint: 'rgba(255,80,20,0.07)',
    geometry,
    layers: [],
    animate(ctx, camX, time) { drawEnv(ctx, camX, time, getView()); },
  };
}

// la pared del fondo: volcanes, cascadas de lava (pensada en coordenadas del mundo)
const WALL = (() => {
  const r = rng(77);
  const pts = [];
  for (let x = -1400; x <= 2900; x += 50 + r() * 50) pts.push([x, -120 - r() * 330]);
  const falls = [];
  for (let i = 0; i < 9; i++) falls.push({ x: -900 + i * 420 + r() * 160, top: -60 - r() * 200, w: 26 + r() * 30 });
  const stal = [];
  for (let x = -1400; x <= 2900; x += 30 + r() * 40) stal.push([x, 30 + r() * 70, 8 + r() * 14]);
  return { pts, falls, stal };
})();

function drawWall(ctx, map, time, k) {
  // cielo / cueva
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0d0302');
  g.addColorStop(0.55, '#3a0b04');
  g.addColorStop(1, '#6a1806');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // volcanes del fondo
  ctx.fillStyle = '#250a05';
  ctx.beginPath();
  let p = map(WALL.pts[0][0], G);
  ctx.moveTo(p.x, p.y);
  for (const [x, y] of WALL.pts) { p = map(x, y); ctx.lineTo(p.x, p.y); }
  p = map(WALL.pts[WALL.pts.length - 1][0], G);
  ctx.lineTo(p.x, p.y);
  ctx.closePath();
  ctx.fill();
  // borde de arriba con brillo naranja
  ctx.strokeStyle = 'rgba(255,110,30,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  WALL.pts.forEach(([x, y], i) => { const q = map(x, y); if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); });
  ctx.stroke();
  // cascadas de lava
  for (const f of WALL.falls) {
    const a = map(f.x, f.top);
    const b = map(f.x + f.w, G);
    const w = Math.max(2, b.x - a.x);
    const gg = ctx.createLinearGradient(0, a.y, 0, b.y);
    gg.addColorStop(0, 'rgba(255,216,74,0)');
    gg.addColorStop(0.15, 'rgba(255,170,50,0.9)');
    gg.addColorStop(0.6, 'rgba(255,110,26,0.85)');
    gg.addColorStop(1, 'rgba(200,42,6,0.9)');
    ctx.fillStyle = gg;
    // la cascada se abre un poco al caer
    ctx.beginPath();
    ctx.moveTo(a.x + w * 0.3, a.y);
    ctx.lineTo(a.x + w * 0.7, a.y);
    ctx.lineTo(a.x + w, b.y);
    ctx.lineTo(a.x, b.y);
    ctx.closePath();
    ctx.fill();
    // el agujero de donde sale
    ctx.fillStyle = '#120403';
    ctx.beginPath();
    ctx.ellipse(a.x + w / 2, a.y + 2, w * 0.4, Math.max(2, w * 0.15), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,180,0.6)';
    const len = (b.y - a.y);
    for (let j = 0; j < 3; j++) {
      const yy = a.y + ((time * 60 * (0.6 + j * 0.2) + j * 37) % len);
      ctx.fillRect(a.x + (j * w) / 3, yy, Math.max(1, w / 4), Math.max(2, len * 0.08));
    }
    glow(ctx, a.x + w / 2, b.y, w * 3, '#ff6a10', 0.35);
  }
  // estalactitas (solo se ven en 2D, arriba)
  if (k < 0.5) {
    ctx.fillStyle = '#1a0604';
    for (const [x, len, w] of WALL.stal) {
      const q = map(x, 0);
      ctx.beginPath();
      ctx.moveTo(q.x - w / 2, 0);
      ctx.lineTo(q.x + w / 2, 0);
      ctx.lineTo(q.x, len * (1 - k * 2));
      ctx.fill();
    }
  }
}

// la lava del piso
function drawLavaFloor(ctx, P, camX, time, k) {
  const ex = camX + W / 2;
  if (k < 0.01) {
    const g = ctx.createLinearGradient(0, G - 6, 0, H);
    g.addColorStop(0, '#ffb02e');
    g.addColorStop(0.25, '#ff6a10');
    g.addColorStop(1, '#a01c04');
    ctx.fillStyle = g;
    ctx.fillRect(0, G - 6, W, H - G + 6);
    // olas en la superficie
    ctx.fillStyle = '#ffe27a';
    for (let x = 0; x < W; x += 2) {
      const wx = x + camX;
      const y = G - 6 + Math.sin(wx * 0.06 + time * 3) * 1.5 + Math.sin(wx * 0.017 - time * 2) * 1.5;
      ctx.fillRect(x, Math.round(y), 2, 2);
    }
    // burbujas
    for (let i = 0; i < 26; i++) {
      const period = 1.6 + (i % 5) * 0.4;
      const ph = ((time + i * 0.37) % period) / period;
      const wx = ((i * 211) % LAVA_W);
      const x = wx - camX;
      if (x < -10 || x > W + 10) continue;
      const r = Math.sin(ph * Math.PI) * (3 + (i % 3));
      ctx.fillStyle = ph > 0.85 ? '#fff2c8' : '#ff9a2a';
      ctx.beginPath();
      ctx.arc(x, G - 5, Math.max(0.5, r), Math.PI, 0);
      ctx.fill();
    }
    return;
  }
  const a = P(ex - 5000, G - 4, ZBG);
  const b = P(ex + 5000, G - 4, ZBG);
  const c = P(ex + 2400, G - 4, -230);
  const d = P(ex - 2400, G - 4, -230);
  const g = ctx.createLinearGradient(0, a.y, 0, H);
  g.addColorStop(0, '#7a1804');
  g.addColorStop(0.15, '#e0480a');
  g.addColorStop(0.5, '#ff7a1a');
  g.addColorStop(1, '#ffb02e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
  ctx.closePath();
  ctx.fill();
  // líneas de corriente que vienen hacia la cámara
  ctx.strokeStyle = 'rgba(255,230,150,0.45)';
  ctx.lineWidth = 1;
  const step = 90;
  const off = (time * 40) % step;
  for (let z = ZBG - off; z > -220; z -= step) {
    ctx.beginPath();
    for (let x = ex - 1400; x <= ex + 1400; x += 40) {
      const q = P(x, G - 4 + Math.sin(x * 0.02 + z * 0.03 + time * 2) * 3, z);
      if (x === ex - 1400) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
    }
    ctx.stroke();
  }
  // burbujas en 3D
  for (let i = 0; i < 60; i++) {
    const period = 1.4 + (i % 5) * 0.35;
    const ph = ((time + i * 0.29) % period) / period;
    const x = Math.floor(ex / 400) * 400 - 1200 + ((i * 263) % 2800);
    const z = -150 + ((i * 397) % 1400);
    const q = P(x, G - 4, z);
    const r = Math.sin(ph * Math.PI) * (3 + (i % 4)) * q.s;
    if (r < 0.4) continue;
    ctx.fillStyle = ph > 0.85 ? '#fff2c8' : '#ffb02e';
    ctx.beginPath();
    ctx.ellipse(q.x, q.y, r, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// caja 3D (roca o plataforma): cara de arriba, costados y frente
function drawBox(ctx, P, ex, x0, x1, y0, y1, z0, z1, col, crackSeed, time) {
  const A = P(x0, y0, z0), B = P(x1, y0, z0), C = P(x1, y1, z0), Dd = P(x0, y1, z0);
  const A2 = P(x0, y0, z1), B2 = P(x1, y0, z1), C2 = P(x1, y1, z1), D2 = P(x0, y1, z1);
  const quad = (p, q, r, s, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.lineTo(r.x, r.y); ctx.lineTo(s.x, s.y);
    ctx.closePath();
    ctx.fill();
  };
  // costados (se ve el que mira hacia la cámara)
  if (x0 > ex) quad(A, A2, D2, Dd, col.side);
  if (x1 < ex) quad(B, B2, C2, C, col.side);
  // arriba
  if (y0 > EYE) quad(A, B, B2, A2, col.top);
  // frente
  const fw = B.x - A.x;
  const fh = Dd.y - A.y;
  const g = ctx.createLinearGradient(0, A.y, 0, Dd.y);
  g.addColorStop(0, col.front);
  g.addColorStop(1, col.bottom);
  ctx.fillStyle = g;
  ctx.fillRect(A.x, A.y, fw, fh);
  ctx.fillStyle = col.rim;
  ctx.fillRect(A.x, A.y, fw, Math.max(1, 2 * A.s));
  // grietas con lava adentro
  if (crackSeed && fh > 8) {
    const r = rng(crackSeed);
    const glowA = 0.55 + Math.sin(time * 2 + crackSeed) * 0.25;
    ctx.strokeStyle = `rgba(255,${120 + Math.round(r() * 60)},30,${glowA})`;
    ctx.lineWidth = Math.max(1, A.s);
    for (let c = 0; c < 3; c++) {
      let px = A.x + fw * (0.15 + r() * 0.7);
      let py = A.y + fh * (0.2 + r() * 0.2);
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (let j = 0; j < 4; j++) {
        px += (r() - 0.5) * fw * 0.25;
        py += fh * 0.15;
        ctx.lineTo(px, Math.min(Dd.y - 1, py));
      }
      ctx.stroke();
    }
    // brillo de la lava abajo
    const gl = ctx.createLinearGradient(0, Dd.y - fh * 0.4, 0, Dd.y);
    gl.addColorStop(0, 'rgba(255,90,20,0)');
    gl.addColorStop(1, 'rgba(255,120,30,0.55)');
    ctx.fillStyle = gl;
    ctx.fillRect(A.x, Dd.y - fh * 0.4, fw, fh * 0.4);
  }
}

const ROCK_COL = { side: '#24140f', top: '#6a4432', front: '#4a2c22', bottom: '#2a1610', rim: '#8a5a40' };
const PLAT_COL = { side: '#1a1616', top: '#4a4040', front: '#2e2828', bottom: '#201a1a', rim: '#ff8a3a' };

// todo el fondo del mundo de lava (se dibuja detrás de los luchadores)
export function drawEnv(ctx, camX, time, v) {
  const k = v ? v.k : 0;
  if (CHASE && k > 0.5) { drawChaseEnv(ctx, chaseProj(CHASE), CHASE, time, v); return; }
  const P = makeProj(camX, k);
  const ex = camX + W / 2;
  const map = k < 0.01
    ? (x, y) => ({ x: (x - ex) * 0.45 + W / 2, y: 40 + (y + 460) * ((G - 40) / (G + 460)) })
    : (x, y) => P(x, y, ZBG);
  drawWall(ctx, map, time, k);
  drawLavaFloor(ctx, P, camX, time, k);
  if (v && v.dragon && v.dragon.z > 60) drawDragon(ctx, P, v.dragon, time);
  // rocas y plataformas, de la más lejana a la más cercana
  const boxes = [
    ...ROCKS.map((r, i) => ({ x0: r.x, x1: r.x + r.w, y0: r.top, y1: G + 2, z0: ROCK_Z0, z1: ROCK_Z1, col: ROCK_COL, seed: 11 + i * 7 })),
    ...PLATS.map((p) => ({ x0: p.x, x1: p.x + p.w, y0: p.y, y1: p.y + 8, z0: PLAT_Z0, z1: PLAT_Z1, col: PLAT_COL, seed: 0 })),
  ].sort((a, b) => Math.abs((b.x0 + b.x1) / 2 - ex) - Math.abs((a.x0 + a.x1) / 2 - ex));
  for (const b of boxes) {
    const sA = P(b.x0, b.y0, b.z0);
    const sB = P(b.x1, b.y0, b.z0);
    if (sB.x < -120 || sA.x > W + 120) continue;
    drawBox(ctx, P, ex, b.x0, b.x1, b.y0, b.y1, b.z0, b.z1, b.col, b.seed, time);
  }
  if (!v) return;
  for (const c of v.crystals || []) drawCrystal(ctx, P, c, time);
  if (v.snake) drawSnake(ctx, P, v.snake, time, k);
  if (v.dragon && v.dragon.z <= 60) drawDragon(ctx, P, v.dragon, time);
  for (const f of v.fb || []) drawFireball3D(ctx, P, f, time);
  if (v.cube && !v.cube.held) drawCube(ctx, P(v.cube.x, v.cube.y, 0), 13, time, 1);
}

// ---------------------------------------------------------------- serpiente
const SN = 24;
export function snakeSegments(sn, time) {
  const segs = [];
  const dir = sn.dir;
  const bx = sn.bx;
  const cx = bx + dir * 70;
  const cy = G - 70;
  for (let i = 0; i < SN; i++) {
    const t = i / (SN - 1);
    // nadando: una onda debajo de la lava
    const sx = sn.hx - dir * i * 15;
    const sy = i === 0 ? sn.hy : G + 10 - Math.sin(time * 5 - i * 0.55) * 16 * Math.min(1, i / 3);
    // parada: curva desde la lava hasta la cabeza
    const mt = 1 - t;
    const ux = mt * mt * sn.hx + 2 * mt * t * cx + t * t * bx + Math.sin(time * 3 + i * 0.4) * 6 * (1 - t) * (i > 0 ? 1 : 0);
    const uy = mt * mt * sn.hy + 2 * mt * t * cy + t * t * (G + 50);
    const u = sn.u;
    const r = i === 0 ? 21 : 18 - t * 11;
    segs.push({ x: sx + (ux - sx) * u, y: sy + (uy - sy) * u, r });
  }
  return segs;
}

function drawSnake(ctx, P, sn, time, k) {
  const segs = snakeSegments(sn, time);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-50, -50, W + 100, G - 4 + 50);
  ctx.clip(); // lo que está adentro de la lava no se ve
  const flash = sn.flash > 0;
  for (let i = SN - 1; i >= 1; i--) {
    const s = segs[i];
    const q = P(s.x, s.y, 0);
    const r = s.r * q.s;
    ctx.fillStyle = flash ? '#ffffff' : '#1e0e0a';
    ctx.beginPath(); ctx.arc(q.x, q.y, r + 1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = flash ? '#ffffff' : i % 2 ? '#3a1a10' : '#2e140c';
    ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, Math.PI * 2); ctx.fill();
    // escamas brillantes (lava)
    ctx.fillStyle = flash ? '#ffffff' : '#ff7a1a';
    ctx.beginPath(); ctx.arc(q.x - r * 0.2, q.y - r * 0.35, r * 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,120,0.35)';
    ctx.beginPath(); ctx.arc(q.x - r * 0.35, q.y - r * 0.5, r * 0.18, 0, Math.PI * 2); ctx.fill();
    // púas en el lomo
    ctx.fillStyle = flash ? '#ffffff' : '#120806';
    ctx.beginPath();
    ctx.moveTo(q.x - r * 0.4, q.y - r * 0.8);
    ctx.lineTo(q.x, q.y - r * 1.5);
    ctx.lineTo(q.x + r * 0.4, q.y - r * 0.8);
    ctx.fill();
  }
  // cabeza
  const h = segs[0];
  const q = P(h.x, h.y, 0);
  const s = q.s;
  const d = sn.dir;
  const open = sn.open || 0;
  ctx.save();
  ctx.translate(q.x, q.y);
  ctx.scale(d * s, s);
  // mandíbula de abajo
  ctx.fillStyle = flash ? '#ffffff' : '#2a120c';
  ctx.beginPath();
  ctx.moveTo(-14, 4);
  ctx.lineTo(30, 8 + open * 16);
  ctx.lineTo(26, 14 + open * 18);
  ctx.lineTo(-12, 14);
  ctx.fill();
  // boca (adentro, fuego)
  if (open > 0.1) {
    ctx.fillStyle = '#ff5a10';
    ctx.beginPath();
    ctx.moveTo(-6, 4); ctx.lineTo(28, 2 - open * 2); ctx.lineTo(28, 8 + open * 14);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (let f = 0; f < 3; f++) { ctx.fillRect(8 + f * 7, 1, 2, 4); ctx.fillRect(8 + f * 7, 6 + open * 12, 2, 3); }
  }
  // cabeza de arriba
  ctx.fillStyle = flash ? '#ffffff' : '#3a1a10';
  ctx.beginPath();
  ctx.moveTo(-20, -6);
  ctx.quadraticCurveTo(-8, -22, 14, -14);
  ctx.lineTo(34, -4 - open * 4);
  ctx.lineTo(30, 4 - open * 2);
  ctx.lineTo(-18, 8);
  ctx.closePath();
  ctx.fill();
  // cuernos
  ctx.fillStyle = flash ? '#ffffff' : '#120806';
  ctx.beginPath(); ctx.moveTo(-12, -14); ctx.lineTo(-28, -30); ctx.lineTo(-4, -18); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-2, -18); ctx.lineTo(-10, -36); ctx.lineTo(6, -18); ctx.fill();
  // ojo
  ctx.fillStyle = '#ffd84a';
  ctx.beginPath(); ctx.ellipse(8, -9, 5, 3.2, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a0000';
  ctx.fillRect(8, -12, 1.6, 6);
  // mareada (después de morder el piso)
  if (sn.mode === 'stuck') {
    for (let i = 0; i < 3; i++) {
      const a = time * 6 + (i * Math.PI * 2) / 3;
      pxText(ctx, '*', Math.cos(a) * 18, -40 + Math.sin(a) * 5, '#ffd84a', 'center', 8, null);
    }
  }
  ctx.restore();
  ctx.restore();
  glow(ctx, q.x, q.y - 10 * s, 50 * s, '#ff5a10', 0.18);
  // salpicadura donde entra a la lava
  if (sn.u > 0.5) {
    const b = P(sn.bx, G - 4, 0);
    ctx.fillStyle = '#ffd84a';
    for (let i = 0; i < 5; i++) {
      const a = time * 4 + i;
      ctx.fillRect(b.x - 16 + i * 7, b.y - 2 - Math.abs(Math.sin(a)) * 6, 3, 3);
    }
  }
}

// ---------------------------------------------------------------- cubo 3D
export function drawCubeAt(ctx, x, y, time) { drawCube(ctx, { x, y, s: 1 }, 10, time); }

export function drawCube(ctx, c, size, time, alpha = 1) {
  const a = time * 1.7;
  const b = 0.5 + Math.sin(time * 1.3) * 0.3;
  const sc = size * (c.s || 1);
  const pts = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    // rotar en Y y en X
    const x1 = x * Math.cos(a) + z * Math.sin(a);
    const z1 = -x * Math.sin(a) + z * Math.cos(a);
    const y1 = y * Math.cos(b) - z1 * Math.sin(b);
    const z2 = y * Math.sin(b) + z1 * Math.cos(b);
    const persp = 4 / (4 + z2);
    pts.push({ x: c.x + x1 * sc * persp, y: c.y + y1 * sc * persp, z: z2 });
  }
  const idx = (x, y, z) => (x > 0 ? 4 : 0) + (y > 0 ? 2 : 0) + (z > 0 ? 1 : 0);
  const faces = [
    [idx(-1, -1, -1), idx(1, -1, -1), idx(1, 1, -1), idx(-1, 1, -1), '#2a9dff'],
    [idx(-1, -1, 1), idx(1, -1, 1), idx(1, 1, 1), idx(-1, 1, 1), '#2a9dff'],
    [idx(-1, -1, -1), idx(-1, -1, 1), idx(-1, 1, 1), idx(-1, 1, -1), '#ff3a6a'],
    [idx(1, -1, -1), idx(1, -1, 1), idx(1, 1, 1), idx(1, 1, -1), '#ff3a6a'],
    [idx(-1, -1, -1), idx(1, -1, -1), idx(1, -1, 1), idx(-1, -1, 1), '#ffd84a'],
    [idx(-1, 1, -1), idx(1, 1, -1), idx(1, 1, 1), idx(-1, 1, 1), '#ffd84a'],
  ];
  const zOf = (f) => (pts[f[0]].z + pts[f[1]].z + pts[f[2]].z + pts[f[3]].z) / 4;
  faces.sort((p, q) => zOf(q) - zOf(p));
  ctx.save();
  ctx.globalAlpha = alpha;
  glow(ctx, c.x, c.y, sc * 4, '#7fd4ff', 0.5);
  for (const f of faces) {
    const [p0, p1, p2, p3] = [pts[f[0]], pts[f[1]], pts[f[2]], pts[f[3]]];
    ctx.fillStyle = f[4];
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1, sc / 10);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // "3D" escrito en la cara (transformación afín de la cara)
    ctx.save();
    ctx.transform((p1.x - p0.x) / 16, (p1.y - p0.y) / 16, (p3.x - p0.x) / 16, (p3.y - p0.y) / 16, p0.x, p0.y);
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('3D', 8, 8.5);
    ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- piedras brillantes
function drawCrystal(ctx, P, c, time) {
  if (c.hp <= 0) {
    // restos
    const q = P(c.x, c.y, 0);
    ctx.fillStyle = '#3a6a8a';
    for (let i = 0; i < 5; i++) ctx.fillRect(q.x - 12 + i * 5, q.y - 3 - (i % 2) * 2, 4, 3);
    return;
  }
  const a = time * 1.2 + c.x * 0.01;
  const top = P(c.x, c.y - 52, 0);
  const bot = P(c.x, c.y - 2, 0);
  const ring = [];
  for (let i = 0; i < 6; i++) {
    const ang = a + (i * Math.PI) / 3;
    ring.push({ ...P(c.x + Math.cos(ang) * 15, c.y - 26, Math.sin(ang) * 15), ang });
  }
  const pulse = 0.5 + Math.sin(time * 4 + c.x) * 0.5;
  glow(ctx, top.x, (top.y + bot.y) / 2, 46 * top.s, '#5ae8ff', 0.35 + pulse * 0.2);
  const faces = [];
  for (let i = 0; i < 6; i++) {
    const p = ring[i];
    const q = ring[(i + 1) % 6];
    const mid = (p.ang + q.ang) / 2 + (i === 5 ? Math.PI : 0);
    const facing = Math.sin(mid); // < 0 = mira a la cámara
    faces.push({ p, q, apex: top, depth: facing, light: Math.cos(mid) });
    faces.push({ p, q, apex: bot, depth: facing, light: Math.cos(mid) - 0.5 });
  }
  faces.sort((f1, f2) => f2.depth - f1.depth);
  const fl = c.flash > 0;
  for (const f of faces) {
    const l = Math.max(0, Math.min(1, 0.5 + f.light * 0.4));
    ctx.fillStyle = fl ? '#ffffff' : `rgb(${Math.round(60 + l * 140)},${Math.round(180 + l * 70)},255)`;
    ctx.beginPath();
    ctx.moveTo(f.p.x, f.p.y); ctx.lineTo(f.q.x, f.q.y); ctx.lineTo(f.apex.x, f.apex.y);
    ctx.closePath();
    ctx.fill();
  }
  // brillito
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(top.x - 1, top.y + 8 * top.s, 2, 6 * top.s);
  // grietas si está dañada
  if (c.hp < c.max) {
    ctx.strokeStyle = '#1a3a5a';
    ctx.lineWidth = 1;
    const n = Math.ceil((1 - c.hp / c.max) * 4);
    for (let i = 0; i < n; i++) {
      ctx.beginPath();
      ctx.moveTo(top.x - 6 + i * 4, top.y + 14);
      ctx.lineTo(top.x - 2 + i * 3, top.y + 26);
      ctx.lineTo(top.x - 7 + i * 4, top.y + 36);
      ctx.stroke();
    }
  }
  // vida de la piedra
  const bw = 30;
  pxRect(ctx, top.x - bw / 2, top.y - 9, bw, 4, '#0c0c12');
  pxRect(ctx, top.x - bw / 2 + 1, top.y - 8, Math.round((bw - 2) * (c.hp / c.max)), 2, '#5ae8ff');
}

// ---------------------------------------------------------------- dragón
function sphere(ctx, p, r, c1, c2, flash) {
  if (r < 0.5) return;
  if (flash) { ctx.fillStyle = '#ffffff'; } else {
    const g = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.4, r * 0.1, p.x, p.y, r);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
  }
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawDragon(ctx, P, dr, time) {
  const d = dr.dir;
  const fl = dr.flash > 0;
  const flap = Math.sin(dr.flap);
  const open = dr.open || 0;
  const T = (lx, ly, lz) => P(dr.x + lx * d, dr.y + ly, dr.z + lz);
  const C = fl
    ? { body: '#ffffff', dark: '#ffffff', belly: '#ffffff', wing: '#ffffff', wing2: '#ffffff', bone: '#ffffff', spike: '#ffffff', horn: '#ffffff' }
    : { body: '#b8361a', dark: '#5a1208', belly: '#f2a24a', wing: 'rgba(120,20,10,0.92)', wing2: 'rgba(255,110,40,0.35)', bone: '#3a0804', spike: '#2a0603', horn: '#efe2c4' };

  // ---- columna: cabeza -> cuello -> cuerpo -> cola (puntos suaves)
  const keys = [
    [62, -30, 10], [52, -24, 10], [42, -14, 12], [30, -4, 17], [14, 2, 23], [-4, 4, 25], [-22, 3, 21], [-36, 2, 16],
  ];
  for (let i = 1; i <= 12; i++) {
    const k = i / 12;
    keys.push([-36 - i * 13, 2 + Math.sin(time * 3 + i * 0.55) * 10 * k + i * 1.4, 16 - k * 14.5, Math.sin(time * 2 + i * 0.45) * 16 * k]);
  }
  const pts = keys.map(([x, y, r, z = 0]) => { const q = T(x, y, z); return { x: q.x, y: q.y, r: r * q.s, s: q.s, l: [x, y, z] }; });
  if (pts.some((p) => !Number.isFinite(p.x) || p.x < -5000)) return;

  // calor alrededor
  const mid = pts[5];
  glow(ctx, mid.x, mid.y, 120 * mid.s, '#ff5a10', 0.25);

  // ---- alas (de atrás primero)
  const wing = (side) => {
    const sh = [16, -14, side * 8];
    const up = flap;
    const wrist = [sh[0] - 10, sh[1] - 40 * up - 8, side * 66];
    const tips = [
      [sh[0] - 30, sh[1] - 74 * up - 6, side * 150],
      [sh[0] - 62, sh[1] - 58 * up + 6, side * 140],
      [sh[0] - 82, sh[1] - 30 * up + 16, side * 112],
      [sh[0] - 86, sh[1] - 4 * up + 22, side * 70],
    ];
    const root = [sh[0] - 46, sh[1] + 10, side * 20];
    const S0 = T(...sh);
    const W = T(...wrist);
    const TP = tips.map((t) => T(...t));
    const R = T(...root);
    // membrana con bordes ondulados
    ctx.fillStyle = side > 0 && !fl ? 'rgba(70,10,6,0.95)' : C.wing;
    ctx.beginPath();
    ctx.moveTo(S0.x, S0.y);
    ctx.lineTo(W.x, W.y);
    ctx.lineTo(TP[0].x, TP[0].y);
    for (let i = 1; i < TP.length; i++) {
      const a = TP[i - 1];
      const b = TP[i];
      const cx = (a.x + b.x) / 2 + (W.x - (a.x + b.x) / 2) * 0.28;
      const cy = (a.y + b.y) / 2 + (W.y - (a.y + b.y) / 2) * 0.28;
      ctx.quadraticCurveTo(cx, cy, b.x, b.y);
    }
    const last = TP[TP.length - 1];
    ctx.quadraticCurveTo((last.x + R.x) / 2 + (W.x - (last.x + R.x) / 2) * 0.25, (last.y + R.y) / 2 + (W.y - (last.y + R.y) / 2) * 0.25, R.x, R.y);
    ctx.closePath();
    ctx.fill();
    // brillo de la lava a través de la membrana
    if (!fl) {
      const g = ctx.createLinearGradient(W.x, W.y, last.x, last.y);
      g.addColorStop(0, 'rgba(255,120,40,0)');
      g.addColorStop(1, C.wing2);
      ctx.fillStyle = g;
      ctx.fill();
    }
    // huesos
    ctx.strokeStyle = C.bone;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1.5, 4 * S0.s);
    ctx.beginPath(); ctx.moveTo(S0.x, S0.y); ctx.lineTo(W.x, W.y); ctx.stroke();
    ctx.lineWidth = Math.max(1, 2.2 * S0.s);
    ctx.beginPath();
    for (const t of TP) { ctx.moveTo(W.x, W.y); ctx.lineTo(t.x, t.y); }
    ctx.stroke();
    // garra en la muñeca
    ctx.fillStyle = C.horn;
    ctx.beginPath(); ctx.moveTo(W.x, W.y); ctx.lineTo(W.x - d * 6 * W.s, W.y - 9 * W.s); ctx.lineTo(W.x + d * 3 * W.s, W.y - 2 * W.s); ctx.fill();
  };

  // ---- patas (cuelgan al volar)
  const leg = (bx, by, side, ph) => {
    const sw = Math.sin(time * 3 + ph) * 4;
    const a = T(bx, by, side * 14);
    const kn = T(bx + 6 + sw * 0.3, by + 16, side * 16);
    const ft = T(bx - 4 + sw, by + 30, side * 16);
    ctx.strokeStyle = side > 0 && !fl ? '#4a0e06' : C.dark;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(2, 9 * a.s);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(kn.x, kn.y); ctx.stroke();
    ctx.lineWidth = Math.max(1.5, 6 * a.s);
    ctx.beginPath(); ctx.moveTo(kn.x, kn.y); ctx.lineTo(ft.x, ft.y); ctx.stroke();
    ctx.fillStyle = C.horn;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(ft.x + i * 3 * ft.s, ft.y);
      ctx.lineTo(ft.x + (i * 3 + d * 6) * ft.s, ft.y + 6 * ft.s);
      ctx.lineTo(ft.x + (i * 3 + d * 2) * ft.s, ft.y + 1 * ft.s);
      ctx.fill();
    }
  };

  wing(1);
  leg(14, 14, 1, 0);
  leg(-26, 14, 1, 1.5);

  // ---- cuerpo como un tubo que se va afinando
  const top = [];
  const bot = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    let nx = -(b.y - a.y);
    let ny = b.x - a.x;
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (ny > 0) { nx = -nx; ny = -ny; } // la normal apunta para arriba
    top.push({ x: pts[i].x + nx * pts[i].r, y: pts[i].y + ny * pts[i].r, nx, ny });
    bot.push({ x: pts[i].x - nx * pts[i].r, y: pts[i].y - ny * pts[i].r });
  }
  const tube = (A, B, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    A.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    for (let i = B.length - 1; i >= 0; i--) ctx.lineTo(B[i].x, B[i].y);
    ctx.closePath();
    ctx.fill();
  };
  // sombra / contorno
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = fl ? '#ffffff' : '#1a0302';
  ctx.lineWidth = Math.max(1.5, 3 * mid.s);
  ctx.beginPath();
  top.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i].x, bot[i].y);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
  // color con degradé (lomo oscuro, panza clara)
  const g = ctx.createLinearGradient(mid.x, mid.y - mid.r, mid.x, mid.y + mid.r);
  g.addColorStop(0, fl ? '#ffffff' : '#6a160a');
  g.addColorStop(0.45, C.body);
  g.addColorStop(1, fl ? '#ffffff' : '#e0602a');
  tube(top, bot, g);
  // panza con placas
  const bellyTop = pts.map((p, i) => ({ x: p.x + (bot[i].x - p.x) * 0.35, y: p.y + (bot[i].y - p.y) * 0.35 }));
  tube(bellyTop.slice(1, 14), bot.slice(1, 14), C.belly);
  if (!fl) {
    ctx.strokeStyle = 'rgba(120,50,10,0.6)';
    ctx.lineWidth = Math.max(1, 1.2 * mid.s);
    ctx.beginPath();
    for (let i = 2; i < 14; i++) { ctx.moveTo(bellyTop[i].x, bellyTop[i].y); ctx.lineTo(bot[i].x, bot[i].y); }
    ctx.stroke();
    // escamas en el lomo
    ctx.fillStyle = 'rgba(40,4,2,0.35)';
    for (let i = 1; i < pts.length - 2; i++) {
      const p = pts[i];
      const r = p.r * 0.32;
      if (r < 1) continue;
      for (const k of [0.25, 0.55]) {
        const x = p.x + (top[i].x - p.x) * k;
        const y = p.y + (top[i].y - p.y) * k;
        ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.fill();
      }
    }
  }
  // púas del lomo hasta la cola
  ctx.fillStyle = C.spike;
  for (let i = 2; i < pts.length - 1; i++) {
    const p = top[i];
    const h = Math.max(3, pts[i].r * 0.75);
    const w = Math.max(2, pts[i].r * 0.3);
    ctx.beginPath();
    ctx.moveTo(p.x - d * w, p.y);
    ctx.lineTo(p.x - d * w * 1.6 + p.nx * h, p.y + p.ny * h);
    ctx.lineTo(p.x + d * w, p.y);
    ctx.fill();
  }
  // punta de la cola (como una lanza)
  const tl = pts[pts.length - 1];
  const tp = pts[pts.length - 2];
  const ang = Math.atan2(tl.y - tp.y, tl.x - tp.x);
  ctx.save();
  ctx.translate(tl.x, tl.y);
  ctx.rotate(ang);
  ctx.scale(tl.s, tl.s);
  ctx.fillStyle = C.spike;
  ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(8, -9); ctx.lineTo(22, 0); ctx.lineTo(8, 9); ctx.closePath(); ctx.fill();
  ctx.restore();

  leg(14, 14, -1, 0.8);
  leg(-26, 14, -1, 2.3);

  // ---- cabeza
  const hp = T(70, -34, 0);
  const s = hp.s;
  ctx.save();
  ctx.translate(hp.x, hp.y);
  ctx.scale(d * s, s);
  // mandíbula de abajo
  ctx.fillStyle = fl ? '#ffffff' : '#6a1a0a';
  ctx.beginPath();
  ctx.moveTo(-4, 4); ctx.lineTo(36, 8 + open * 16); ctx.lineTo(33, 13 + open * 18); ctx.lineTo(-2, 14); ctx.closePath(); ctx.fill();
  // boca por dentro / fuego
  if (open > 0.1 && !fl) {
    const mg = ctx.createLinearGradient(0, 0, 36, 0);
    mg.addColorStop(0, '#5a0a04');
    mg.addColorStop(1, '#ffd84a');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.moveTo(-2, 5); ctx.lineTo(36, 4); ctx.lineTo(35, 8 + open * 15); ctx.closePath(); ctx.fill();
  }
  // dientes
  ctx.fillStyle = fl ? '#ffffff' : '#fff6e0';
  for (let i = 0; i < 6; i++) {
    const x = 8 + i * 5;
    ctx.beginPath(); ctx.moveTo(x, 4); ctx.lineTo(x + 1.5, 8); ctx.lineTo(x + 3, 4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, 8 + open * 15); ctx.lineTo(x + 1.5, 4.5 + open * 15); ctx.lineTo(x + 3, 8 + open * 15); ctx.fill();
  }
  // cráneo y hocico
  const hg = ctx.createLinearGradient(0, -14, 0, 6);
  hg.addColorStop(0, fl ? '#ffffff' : '#7a1c0a');
  hg.addColorStop(1, fl ? '#ffffff' : '#c84a1e');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(-10, -8);
  ctx.quadraticCurveTo(-4, -16, 10, -13);
  ctx.lineTo(30, -6 - open * 2);
  ctx.quadraticCurveTo(42, -4 - open * 3, 40, 2);
  ctx.lineTo(38, 5);
  ctx.lineTo(-2, 7);
  ctx.quadraticCurveTo(-12, 4, -10, -8);
  ctx.fill();
  ctx.strokeStyle = fl ? '#ffffff' : '#1a0302';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // escamas de la cara
  if (!fl) {
    ctx.fillStyle = 'rgba(40,4,2,0.35)';
    for (const [x, y] of [[4, -6], [12, -8], [20, -5], [8, 0]]) { ctx.beginPath(); ctx.arc(x, y, 2.2, Math.PI, 0); ctx.fill(); }
  }
  // fosa nasal (con humito)
  ctx.fillStyle = '#1a0302';
  ctx.beginPath(); ctx.ellipse(35, -3, 1.6, 1, 0, 0, Math.PI * 2); ctx.fill();
  // cuernos curvos y cresta
  ctx.fillStyle = C.horn;
  ctx.beginPath(); ctx.moveTo(-6, -12); ctx.quadraticCurveTo(-22, -22, -34, -40); ctx.quadraticCurveTo(-20, -26, -1, -15); ctx.fill();
  ctx.beginPath(); ctx.moveTo(2, -13); ctx.quadraticCurveTo(-6, -30, -14, -44); ctx.quadraticCurveTo(-2, -30, 9, -13); ctx.fill();
  ctx.fillStyle = C.spike;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-10 - i * 5, -2 + i * 3); ctx.lineTo(-20 - i * 6, -4 + i * 4); ctx.lineTo(-12 - i * 5, 3 + i * 3); ctx.fill(); }
  // ojo que brilla
  ctx.fillStyle = '#1a0302';
  ctx.beginPath(); ctx.moveTo(6, -9); ctx.lineTo(19, -7); ctx.lineTo(8, -4); ctx.fill();
  ctx.fillStyle = '#ffee4a';
  ctx.beginPath(); ctx.ellipse(12, -6.6, 4.2, 2.2, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#000';
  ctx.fillRect(12, -8.6, 1.4, 4);
  ctx.restore();
  glow(ctx, hp.x + d * 12 * s, hp.y - 7 * s, 16 * s, '#ffee4a', 0.55);
  if (open > 0.3) glow(ctx, hp.x + d * 36 * s, hp.y + 6 * s, 46 * s, '#ffb02e', 0.65);
  // humo de la nariz
  if (!fl) {
    for (let i = 0; i < 3; i++) {
      const t = (time * 0.8 + i / 3) % 1;
      ctx.fillStyle = `rgba(60,50,50,${0.35 * (1 - t)})`;
      ctx.beginPath(); ctx.arc(hp.x + d * (35 + t * 12) * s, hp.y + (-4 - t * 18) * s, (2 + t * 5) * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  wing(-1);
  // chispas que caen del cuerpo
  if (!fl) {
    for (let i = 0; i < 8; i++) {
      const t = (time * 0.7 + i * 0.13) % 1;
      const p = pts[2 + ((i * 3) % (pts.length - 4))];
      ctx.fillStyle = `rgba(255,${150 + (i % 3) * 30},40,${1 - t})`;
      ctx.fillRect(p.x + Math.sin(i * 7) * p.r, p.y + t * 40 * p.s, Math.max(1, 2 * p.s), Math.max(1, 2 * p.s));
    }
  }
}

function drawFireball3D(ctx, P, f, time) {
  const q = P(f.x, f.y, f.z);
  const r = 9 * q.s;
  glow(ctx, q.x, q.y, r * 4, '#ff7a1a', 0.6);
  ctx.fillStyle = '#ff5a10';
  ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd84a';
  ctx.beginPath(); ctx.arc(q.x - r * 0.2, q.y - r * 0.2, r * 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(q.x - r * 0.3, q.y - r * 0.3, r * 0.25, 0, Math.PI * 2); ctx.fill();
  // sombra en el piso (para saber dónde va a caer)
  if (f.tx !== undefined) {
    const s = P(f.tx, f.ty, f.tz || 0);
    const k = Math.max(0, Math.min(1, 1 - Math.abs(f.z - (f.tz || 0)) / 600));
    ctx.strokeStyle = `rgba(255,60,20,${0.3 + k * 0.5})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(s.x, s.y, 18, 5, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

// ---------------------------------------------------------------- zombis
export const ZOMBIE = defineCharacter({
  ...sombra,
  id: 'zombi-lava',
  name: 'Zombi de lava',
  shortName: 'ZOMBI',
  role: 'enemigo',
  sprite: false,
  zombie: true,
  lavaProof: true,
  accessories: [],
  colors: { body: '#5e8a4a', bodyBack: '#466a38', accent: '#3a5a2a', accent2: '#c8ff6a', smear: '#c8ff6a' },
  stats: { ...sombra.stats, maxHealth: 40, walkSpeed: 80, jumpVelocity: 560, strength: 0.6, dashSpeed: 300 },
  moves: { jab1: { startup: 8, recovery: 16, damage: 4, next: null }, air: { startup: 6 } },
  special: null,
  specialDown: null,
  update(f) {
    f.animOverride = f.state === 'walk' || f.state === 'idle' ? 'zombie' : null;
  },
});

// IA de zombi: cuida su piedra. Solo ataca a los que se acercan.
class ZombieController extends CpuController {
  constructor(home) {
    super();
    this.home = home;
    this.isCpu = true;
  }

  pickTarget(self, world) {
    let best = null;
    let bestD = Infinity;
    for (const o of world.fighters) {
      if (o.team === self.team || o.isKO || o.invisible > 0) continue;
      if (Math.abs(o.x - this.home) > 210) continue;
      const d = Math.abs(o.x - self.x);
      if (d < bestD) { bestD = d; best = o; }
    }
    return best;
  }

  getIntent(self, world) {
    const i = super.getIntent(self, world);
    if (!this.pickTarget(self, world)) {
      const dx = this.home - self.x;
      if (Math.abs(dx) > 16) { if (dx > 0) i.right = true; else i.left = true; }
      if (world.depth3D && Math.abs(self.z || 0) > 15) i.zMove = (self.z || 0) > 0 ? -1 : 1;
    }
    i.down = false;
    i.specialPressed = false;
    return i;
  }
}

// ---------------------------------------------------------------- objetivos que se pueden golpear
// (la serpiente, el dragón y las piedras no son luchadores: les armamos un "blanco")
function target(owner, box, onHit) {
  return {
    team: 1, isKO: false, invisible: 0, shield: 0, owner, isTarget: true,
    get z() { return owner.z || 0; },
    stats: { damageTaken: 1, strength: 1, maxHealth: 1 },
    hitTargets: new Set(),
    getActiveHitbox: () => null,
    get hurtbox() { return box(); },
    get center() { const b = box(); return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; },
    get x() { const b = box(); return b.x + b.w / 2; },
    get y() { const b = box(); return Math.min(G, b.y + b.h); },
    get forward() { return { x: owner.dir || 1, y: 0 }; },
    takeHit(attacker, hit, world) {
      // (varias partes del mismo enemigo: un golpe cuenta una sola vez)
      const key = attacker || this;
      const last = owner.guard.get(key);
      if (last !== undefined && world.tick - last < 8) return false;
      owner.guard.set(key, world.tick);
      onHit(hit.damage, world, attacker);
      return true;
    },
  };
}

// atacante "de mentira" para los golpes de los monstruos
function monster(owner, x, y) {
  return { team: 1, stats: { strength: 1 }, center: { x, y }, x, y, z: owner.z || 0, forward: { x: owner.dir || 1, y: 0 } };
}

// ================================================================ el mundo
export class LavaWorld {
  constructor(game, players) {
    this.game = game;
    this.players = players;
    this.phase = 'intro';
    this.t = 0;
    this.k = 0;            // 0 = 2D ... 1 = 3D
    this.fb = [];          // bolas de fuego en 3D del dragón
    this.crystals = [];
    this.zombies = [];
    this.cube = null;
    this.dragon = null;
    const n = players.length;
    this.snake = {
      hp: 0, max: Math.round(130 + 60 * Math.max(0, n - 1)), hx: 1100, hy: G + 8, bx: 1150, u: 0, dir: -1,
      mode: 'swim', t: 0, open: 0, flash: 0, guard: new Map(), tx: 0, ty: 0,
    };
    this.snake.hp = this.snake.max;
    this.makeSnakeTargets();
    this.msg = { text: '¡MUNDO DE LAVA!', sub: 'AHORA SON TODOS DEL MISMO EQUIPO', t: 150 };
  }

  get locked() { return this.phase === 'intro' || this.phase === 'to3d'; }

  // lo que se dibuja (también se manda a los celulares)
  view() {
    const sn = this.snake;
    const dr = this.dragon;
    return {
      k: this.k,
      snake: sn ? { hx: sn.hx, hy: sn.hy, bx: sn.bx, u: sn.u, dir: sn.dir, open: sn.open, flash: sn.flash, mode: sn.mode } : null,
      dragon: dr ? { x: dr.x, y: dr.y, z: dr.z, dir: dr.dir, flap: dr.flap, open: dr.open, flash: dr.flash } : null,
      crystals: this.crystals.map((c) => ({ x: c.x, y: c.y, hp: c.hp, max: c.max, flash: c.flash })),
      fb: this.fb.map((f) => ({ x: f.x, y: f.y, z: f.z, tx: f.tx, ty: f.ty, tz: f.tz || 0 })),
      cube: this.cube ? { x: this.cube.x, y: this.cube.y, held: !!this.cube.holder } : null,
      phase: this.phase, t: this.t,
      bars: this.bars(),
      msg: this.msg && this.msg.t > 0 ? [this.msg.text, this.msg.sub || ''] : null,
      hold: this.cube && this.cube.holder ? [this.cube.holder.playerNum || this.cube.holder.slot + 1, Math.ceil((this.cube.auto || 0) / 60)] : null,
    };
  }

  bars() {
    if (this.snake && this.snake.mode !== 'dead') return [['SERPIENTE GIGANTE', this.snake.hp / this.snake.max, '#ff7a1a']];
    if (this.dragon) {
      const left = this.crystals.filter((c) => c.hp > 0).length;
      return [['DRAGON DE FUEGO', Math.max(0, this.dragon.hp / this.dragon.max), '#ff3a2a'], [`PIEDRAS BRILLANTES: ${left}`, left / 5, '#5ae8ff']];
    }
    return [];
  }

  // blancos para los golpes y para la IA de los compañeros CPU
  targets() {
    const t = [];
    if (this.snakeTargets && this.snake && this.snake.mode !== 'dead') t.push(...this.snakeTargets);
    if (this.dragonTargets && this.dragon && this.dragon.mode !== 'dead' && Math.abs(this.dragon.z) < 90) t.push(...this.dragonTargets);
    for (const c of this.crystals) if (c.hp > 0) t.push(c.target);
    return t;
  }

  makeSnakeTargets() {
    const sn = this.snake;
    const time = () => this.game.time;
    const hurt = (dmg, world) => {
      if (sn.mode === 'dead') return;
      const k = sn.mode === 'stuck' ? 2 : 1.2;
      sn.hp = Math.max(0, sn.hp - dmg * k);
      sn.flash = 5;
      const h = snakeSegments(sn, time())[0];
      world.effects.spark(h.x, h.y, sn.dir, 8, '#ffb02e');
      world.effects.text(h.x, h.y - 30, String(Math.round(dmg * k)), k > 1 ? '#ffd84a' : '#ffffff');
      if (sn.hp <= 0) this.killSnake();
    };
    const visible = (box) => () => {
      const b = box();
      return b.y < G - 16 ? b : { x: -9999, y: -9999, w: 1, h: 1 };
    };
    this.snakeTargets = [
      target(sn, visible(() => { const h = snakeSegments(sn, time())[0]; return { x: h.x - 26, y: h.y - 22, w: 52, h: 40 }; }), hurt),
      ...[3, 6, 9, 12].map((i) => target(sn, visible(() => {
        const s = snakeSegments(sn, time())[i];
        return { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 };
      }), hurt)),
    ];
  }

  alivePlayers() { return this.players.filter((f) => !f.isKO); }

  // ---------------------------------------------------------------- update
  update() {
    const g = this.game;
    this.t++;
    if (this.msg && this.msg.t > 0) this.msg.t--;
    if (this.phase === 'intro' && this.t > 100) { this.phase = 'snake'; this.t = 0; }
    if (this.snake) this.updateSnake();
    this.updateCube();
    if (this.phase === 'to3d') this.update3D();
    if (this.dragon) this.updateDragon();
    this.updateFireballs();
    this.updateCrystals();
    this.updateZombies();
    this.revivePlayers();
    for (const c of this.crystals) if (c.flash > 0) c.flash--;
    // los zombis y los compañeros no se caen del mundo
    for (const f of g.fighters) if (f.y > H + 40) { f.y = 200; f.vy = 0; }
    this.cachedView = this.view();
  }

  pickPlayer() {
    const a = this.alivePlayers();
    return a.length ? a[Math.floor(Math.random() * a.length)] : null;
  }

  updateSnake() {
    const g = this.game;
    const sn = this.snake;
    if (sn.flash > 0) sn.flash--;
    sn.t++;
    const ease = (a, b, k) => a + (b - a) * k;
    if (sn.mode === 'dead') {
      sn.hy += 1.6;
      sn.u = Math.max(0, sn.u - 0.012);
      sn.open = 0.6;
      if (sn.t % 8 === 0) {
        const s = snakeSegments(sn, g.time)[Math.floor(Math.random() * 10)];
        g.effects.explosion(s.x, Math.min(G - 10, s.y), 20);
      }
      if (sn.t > 110) this.snake = null;
      return;
    }
    if (this.phase !== 'snake') return;
    if (!sn.target || sn.target.isKO) sn.target = this.pickPlayer();
    const tp = sn.target;
    if (!tp) return;
    switch (sn.mode) {
      case 'swim': {
        sn.u = Math.max(0, sn.u - 0.05);
        sn.open = 0;
        const dx = tp.x - sn.hx;
        if (Math.abs(dx) > 260) sn.dir = Math.sign(dx);
        sn.hx = Math.max(40, Math.min(LAVA_W - 40, sn.hx + sn.dir * 3));
        if (sn.hx <= 40 || sn.hx >= LAVA_W - 40) sn.dir = -sn.dir;
        sn.hy = G + 8;
        sn.bx = sn.hx - sn.dir * 70;
        if (sn.t % 20 === 0) g.effects.dust(sn.hx, G - 6, 3);
        if (sn.t > 70 && Math.abs(dx) < 300) {
          sn.mode = 'rise'; sn.t = 0;
          sn.dir = Math.sign(dx) || 1;
          sn.rx = Math.max(60, Math.min(LAVA_W - 60, tp.x - sn.dir * 120));
          g.effects.text(sn.rx, G - 40, '¡SSSS!', '#ff7a1a');
        }
        break;
      }
      case 'rise': {
        const k = Math.min(1, sn.t / 36);
        sn.u = Math.min(1, sn.u + 1 / 30);
        sn.hx = ease(sn.hx, sn.rx, 0.12);
        sn.hy = ease(G + 8, G - 150, k * k * (3 - 2 * k));
        sn.bx = ease(sn.bx, sn.rx - sn.dir * 60, 0.12);
        if (sn.t === 2) { g.effects.explosion(sn.rx, G - 6, 26); g.camera.addShake(4); }
        if (sn.t >= 40) { sn.mode = Math.random() < 0.55 ? 'aim' : 'spit'; sn.t = 0; }
        break;
      }
      case 'aim': {
        sn.dir = Math.sign(tp.x - sn.bx) || sn.dir;
        sn.hx = ease(sn.hx, sn.bx - sn.dir * 10, 0.08);
        sn.hy = ease(sn.hy, G - 175, 0.08);
        sn.open = Math.min(0.7, sn.open + 0.03);
        sn.tx = tp.x;
        sn.ty = Math.min(G - 18, tp.center.y);
        if (sn.t >= 34) { sn.mode = 'strike'; sn.t = 0; sn.sx = sn.hx; sn.sy = sn.hy; }
        break;
      }
      case 'strike': {
        const k = Math.min(1, sn.t / 12);
        // no se estira más que su largo
        const maxX = sn.bx + sn.dir * 260;
        const tx = sn.dir > 0 ? Math.min(sn.tx, maxX) : Math.max(sn.tx, maxX);
        sn.hx = ease(sn.sx, tx, k);
        sn.hy = ease(sn.sy, sn.ty, k);
        sn.open = 1;
        // mordida
        for (const f of this.alivePlayers()) {
          const b = f.hurtbox;
          if (Math.abs(b.x + b.w / 2 - sn.hx) < 30 && Math.abs(b.y + b.h / 2 - sn.hy) < 34) {
            applyHit(monster(sn, sn.hx - sn.dir * 10, sn.hy), f, { damage: 7, knockback: { x: 260, y: 340 }, hitstun: 24, hitstop: 6, shake: 4 }, g, f.center.x, f.center.y, sn.dir);
          }
        }
        if (sn.t >= 16) {
          sn.mode = 'stuck'; sn.t = 0;
          const gy = g.level.groundBelow(sn.hx, sn.hy) ?? G;
          sn.sy = Math.min(G - 30, gy - 14); // la cabeza queda afuera de la lava para poder pegarle
          g.effects.groundSlam(sn.hx, Math.min(G, gy), 50);
          g.camera.addShake(6);
          g.effects.text(sn.hx, sn.hy - 50, '¡AHORA! ¡PEGALE!', '#ffd84a');
        }
        break;
      }
      case 'stuck': {
        sn.hy = ease(sn.hy, sn.sy, 0.3);
        sn.open = 0.25;
        if (sn.t >= 140) { sn.mode = 'dive'; sn.t = 0; }
        break;
      }
      case 'spit': {
        sn.dir = Math.sign(tp.x - sn.bx) || sn.dir;
        sn.hx = ease(sn.hx, sn.bx - sn.dir * 20 + Math.sin(sn.t * 0.08) * 20, 0.1);
        sn.hy = ease(sn.hy, G - 160 + Math.sin(sn.t * 0.1) * 10, 0.1);
        sn.open = (sn.t % 30) < 12 ? 1 : 0.2;
        if (sn.t % 30 === 10) this.snakeSpit(tp);
        if (sn.t >= 100) { sn.mode = 'dive'; sn.t = 0; }
        break;
      }
      case 'dive': {
        sn.u = Math.max(0, sn.u - 1 / 36);
        sn.hy = ease(sn.hy, G + 8, 0.12);
        sn.open = 0;
        if (sn.t === 30) g.effects.explosion(sn.hx, G - 6, 22);
        if (sn.t >= 40) { sn.mode = 'swim'; sn.t = 0; sn.target = this.pickPlayer(); }
        break;
      }
    }
  }

  // bola de fuego en arco desde la boca de la serpiente
  snakeSpit(tp) {
    const g = this.game;
    const sn = this.snake;
    const x = sn.hx + sn.dir * 26;
    const y = sn.hy + 4;
    const T = 0.85;
    const vx = (tp.x - x) / T;
    const vy = (tp.center.y - y - 0.5 * 900 * T * T) / T;
    g.projectiles.add({
      owner: monster(sn, x, y), kind: 'lavaspit', x, y, w: 14, h: 14, vx, vy, life: 120, solid: true,
      hit: { damage: 5, knockback: { x: 200, y: 240 }, hitstun: 18, hitstop: 4, shake: 2 },
      glowColor: '#ff7a1a',
      update(p, dt) { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > G - 4) p.dead = true; },
      onDead(p, w) { w.effects.explosion(p.x, Math.min(G - 4, p.y), 16); },
      draw(ctx, p) {
        pxCircle(ctx, p.x, p.y, 7, '#ff5a10');
        pxCircle(ctx, p.x - 1, p.y - 1, 4, '#ffd84a');
      },
    });
  }

  killSnake() {
    const g = this.game;
    const sn = this.snake;
    sn.mode = 'dead';
    sn.t = 0;
    const h = snakeSegments(sn, g.time)[0];
    g.effects.explosion(h.x, h.y, 70);
    g.hitstop = 16;
    g.slowmo = 60;
    g.screenFlash = 6;
    g.camera.addShake(10);
    this.msg = { text: '¡MATARON A LA SERPIENTE!', sub: 'DEJO UN CUBO 3D... ¡AGARRALO!', t: 200 };
    // el cubo cae arriba de la roca más cercana
    let best = ROCKS[0];
    for (const r of ROCKS) if (Math.abs(r.x + r.w / 2 - h.x) < Math.abs(best.x + best.w / 2 - h.x)) best = r;
    this.cube = { x: best.x + best.w / 2, y: Math.min(h.y, best.top - 60), vy: -200, ground: best.top - 16, holder: null, auto: 0 };
    for (const f of this.players) g.giveXp(f, 60);
    this.phase = 'cube';
  }

  updateCube() {
    const c = this.cube;
    if (!c) return;
    const g = this.game;
    if (!c.holder) {
      c.vy += 900 / 60;
      c.y += c.vy / 60;
      if (c.y > c.ground) { c.y = c.ground; c.vy = 0; }
      for (const f of this.alivePlayers()) {
        const b = f.hurtbox;
        if (Math.abs(b.x + b.w / 2 - c.x) < 22 && Math.abs(b.y + b.h / 2 - c.y) < 40) {
          c.holder = f;
          c.auto = 45; // al agarrarlo, enseguida todo se vuelve 3D
          g.effects.ring(c.x, c.y, '#7fd4ff', 30);
          this.msg = { text: `¡${f.playerName || 'J' + (f.playerNum || f.slot + 1)} AGARRO EL CUBO 3D!`, sub: '¡TODO SE VUELVE 3D!', t: 60 };
          break;
        }
      }
      return;
    }
    // lo lleva arriba de la cabeza
    const f = c.holder;
    c.x = f.x;
    c.y = f.hurtbox.y - 18;
    if (this.phase !== 'cube') return;
    c.auto--;
    const pressed = f.lastIntent && f.lastIntent.tauntPressed;
    if (pressed || c.auto <= 0 || f.isKO) this.use3D();
  }

  // tocar el cubo en la pantalla
  onPointer(x, y) {
    const c = this.cube;
    if (!c || !c.holder || this.phase !== 'cube') return false;
    const cx = c.x - this.game.camera.viewX;
    if ((Math.abs(x - cx) < 40 && Math.abs(y - c.y) < 40) || (y < 70 && Math.abs(x - W / 2) < 60)) { this.use3D(); return true; }
    return false;
  }

  use3D() {
    this.phase = 'to3d';
    this.t = 0;
    this.msg = null;
  }

  update3D() {
    const g = this.game;
    if (this.t === 60) { g.screenFlash = 8; g.camera.addShake(10); this.cube = null; }
    if (this.t >= 60) this.k = Math.min(1, this.k === 0 ? 0.3 : this.k + 0.012);
    if (this.t >= 170) {
      this.phase = 'dragon';
      this.t = 0;
      this.startDragon();
    }
  }

  startDragon() {
    const g = this.game;
    const n = this.players.length;
    const cx = g.camera.viewX + W / 2;
    this.dragon = {
      x: cx + 500, y: 40, z: 900, dir: -1, flap: 0, open: 0, flash: 0, mode: 'enter', t: 0, guard: new Map(),
      max: Math.round(240 + 90 * Math.max(0, n - 1)), hp: 0,
    };
    this.dragon.hp = this.dragon.max;
    const dr = this.dragon;
    const hurt = (dmg, world) => {
      if (dr.mode === 'dead') return;
      this.damageDragon(dmg, world);
    };
    this.dragonTargets = [
      target(dr, () => ({ x: dr.x - 40, y: dr.y - 24, w: 80, h: 48 }), hurt),
      target(dr, () => ({ x: dr.x + dr.dir * 70 - 18, y: dr.y - 52, w: 36, h: 36 }), hurt),
    ];
    // las 5 piedras brillantes, con 2 zombis cada una
    this.crystals = CRYSTAL_ROCKS.map((ri) => {
      const r = ROCKS[ri];
      const c = { x: r.x + r.w / 2, y: r.top, hp: 50, max: 50, flash: 0, guard: new Map() };
      c.target = target(c, () => ({ x: c.x - 14, y: c.y - 50, w: 28, h: 50 }), (dmg, world) => this.hitCrystal(c, dmg, world));
      return c;
    });
    this.crystals.forEach((c, ci) => { for (let k = 0; k < 2; k++) this.spawnZombie(c, k ? 26 : -26, ci * 2 + k); });
    this.msg = { text: '¡EL DRAGON DE FUEGO!', sub: 'ROMPAN LAS 5 PIEDRAS BRILLANTES (LAS CUIDAN ZOMBIS) O PEGUENLE AL DRAGON', t: 300 };
  }

  spawnZombie(c, off, idx) {
    const g = this.game;
    const z = new Fighter({ character: ZOMBIE, sheet: null, controller: new ZombieController(c.x + off), x: c.x + off, facing: -1, slot: 60 + idx, team: 1 });
    z.reset();
    z.z = (Math.random() - 0.5) * 60;
    z.y = c.y - 1;
    z.onGround = false;
    z.playerNum = 0;
    z.crystal = c;
    z.zombieIdx = idx;
    z.home = c.x + off;
    g.fighters.push(z);
    this.zombies.push(z);
    g.effects.dust(z.x, z.y, 8);
  }

  updateZombies() {
    const g = this.game;
    for (const z of this.zombies) {
      if (!z.isKO) continue;
      z.koT = (z.koT || 0) + 1;
      if (z.koT === 70) {
        g.effects.explosion(z.center.x, z.center.y, 16);
        g.fighters = g.fighters.filter((f) => f !== z);
      }
      // vuelve a salir si su piedra sigue entera
      if (z.koT > 840 && z.crystal.hp > 0 && this.dragon && this.dragon.mode !== 'dead') {
        z.dead = true;
        this.spawnZombie(z.crystal, z.home - z.crystal.x, z.zombieIdx);
      }
    }
    this.zombies = this.zombies.filter((z) => !z.dead);
  }

  hitCrystal(c, dmg, world) {
    if (c.hp <= 0) return;
    c.hp = Math.max(0, c.hp - dmg);
    c.flash = 5;
    world.effects.spark(c.x, c.y - 26, 1, 8, '#bff6ff');
    world.effects.text(c.x, c.y - 66, String(Math.round(dmg)), '#bff6ff');
    if (c.hp > 0) return;
    world.effects.explosion(c.x, c.y - 26, 40);
    for (let i = 0; i < 14; i++) world.effects.particles.push({ x: c.x, y: c.y - 26, vx: (Math.random() - 0.5) * 400, vy: -100 - Math.random() * 300, life: 40, size: 3, color: '#5ae8ff', gravity: 900 });
    world.camera.addShake(6);
    world.screenFlash = 3;
    const left = this.crystals.filter((q) => q.hp > 0).length;
    this.msg = { text: left ? `¡PIEDRA ROTA! QUEDAN ${left}` : '¡ROMPIERON TODAS LAS PIEDRAS!', sub: left ? 'EL DRAGON SE DEBILITA' : '', t: 150 };
    // cada piedra le saca 1/5 de la vida al dragón
    if (this.dragon) this.damageDragon(this.dragon.max / 5 + 0.01, world, true);
  }

  damageDragon(dmg, world, fromCrystal = false) {
    const dr = this.dragon;
    if (!dr || dr.mode === 'dead') return;
    dr.hp = Math.max(0, dr.hp - dmg);
    dr.flash = fromCrystal ? 20 : 5;
    if (!fromCrystal) {
      world.effects.spark(dr.x, dr.y, dr.dir, 8, '#ffb02e');
      world.effects.text(dr.x, dr.y - 60, String(Math.round(dmg)), '#ffffff');
    } else world.effects.text(dr.x, dr.y - 70, '¡AAARGH!', '#ff3a2a');
    if (dr.hp <= 0.5) {
      dr.mode = 'dead';
      dr.t = 0;
      world.hitstop = 18;
      world.slowmo = 80;
      world.screenFlash = 8;
      world.camera.addShake(12);
      this.msg = { text: '¡MATARON AL DRAGON!', sub: '¡GANARON!', t: 400 };
    }
  }

  updateDragon() {
    const g = this.game;
    const dr = this.dragon;
    dr.t++;
    if (dr.flash > 0) dr.flash--;
    dr.flap += dr.mode === 'land' ? 0.05 : 0.14;
    const ease = (a, b, k) => a + (b - a) * k;
    const players = this.alivePlayers();
    const avg = players.length ? players.reduce((s, f) => s + f.x, 0) / players.length : LAVA_W / 2;
    const tp = () => players[Math.floor(Math.random() * players.length)];
    switch (dr.mode) {
      case 'enter':
        dr.x = ease(dr.x, avg + 120, 0.03);
        dr.y = ease(dr.y, 110, 0.03);
        dr.z = ease(dr.z, 260, 0.03);
        dr.dir = avg < dr.x ? -1 : 1;
        if (dr.t === 60) { g.effects.text(dr.x, 60, '¡ROAAAR!', '#ff3a2a'); g.camera.addShake(8); }
        if (dr.t > 140) { dr.mode = 'hover'; dr.t = 0; dr.next = 'swoop'; }
        break;
      case 'hover': {
        dr.x = ease(dr.x, avg + Math.sin(dr.t * 0.02) * 160, 0.02);
        dr.y = ease(dr.y, 105 + Math.sin(dr.t * 0.05) * 14, 0.05);
        dr.z = ease(dr.z, 260, 0.04);
        dr.dir = avg < dr.x ? -1 : 1;
        dr.open = Math.max(0, dr.open - 0.05);
        if (dr.t % 90 === 30 && players.length) {
          dr.open = 1;
          const n = Math.min(3, 1 + Math.floor(players.length / 2));
          for (let i = 0; i < n; i++) this.dragonFireball(tp(), i * 30);
        }
        if (dr.t > 230) {
          dr.mode = dr.next; dr.t = 0;
          dr.next = dr.mode === 'swoop' ? 'land' : 'swoop';
          if (dr.mode === 'swoop') {
            dr.sdir = Math.random() < 0.5 ? 1 : -1;
            dr.sx = Math.max(100, Math.min(LAVA_W - 100, avg - dr.sdir * 420));
          }
        }
        break;
      }
      case 'swoop': {
        // baja hasta donde se pelea y cruza tirando fuego para abajo
        const k = dr.t / 200;
        if (dr.t < 50) {
          dr.x = ease(dr.x, dr.sx, 0.08);
          dr.y = ease(dr.y, 170, 0.06);
          dr.z = ease(dr.z, 0, 0.08);
          dr.dir = dr.sdir;
        } else {
          dr.x += dr.sdir * 4.4;
          dr.y = 170 + Math.sin(k * Math.PI * 2) * 14;
          dr.z = ease(dr.z, 0, 0.2);
          dr.open = 1;
          if (dr.t % 4 === 0) this.breath();
        }
        if (dr.t > 200 || dr.x < 40 || dr.x > LAVA_W - 40) { dr.mode = 'hover'; dr.t = 0; dr.open = 0; }
        break;
      }
      case 'land': {
        const r = ROCKS[4];
        const lx = r.x + r.w / 2;
        if (dr.t < 70) {
          dr.x = ease(dr.x, lx, 0.07);
          dr.y = ease(dr.y, r.top - 30, 0.07);
          dr.z = ease(dr.z, 0, 0.08);
          dr.dir = avg < dr.x ? -1 : 1;
        }
        if (dr.t === 70) {
          // aterriza: onda que empuja a todos los que están cerca
          g.effects.groundSlam(dr.x, r.top, 140);
          g.camera.addShake(10);
          g.effects.text(dr.x, dr.y - 80, '¡PUM!', '#ff3a2a');
          for (const f of players) {
            if (Math.abs(f.x - dr.x) < 150 && Math.abs(f.z || 0) < 120) applyHit(monster(dr, dr.x, dr.y), f, { damage: 6, knockback: { x: 320, y: 460 }, hitstun: 24, hitstop: 6, shake: 4 }, g, f.center.x, f.center.y, Math.sign(f.x - dr.x) || 1);
          }
        }
        if (dr.t > 70 && dr.t % 60 === 40) {
          // coletazo para atrás
          dr.open = 1;
          for (const f of players) {
            const dx = (f.x - dr.x) * dr.dir;
            if (dx < -20 && dx > -190 && Math.abs(f.y - r.top) < 80 && Math.abs(f.z || 0) < 100) applyHit(monster(dr, dr.x, dr.y), f, { damage: 5, knockback: { x: 360, y: 260 }, hitstun: 20, hitstop: 5, shake: 3 }, g, f.center.x, f.center.y, -dr.dir);
          }
          g.effects.text(dr.x - dr.dir * 90, dr.y - 10, '¡ZAS!', '#ffd84a');
        }
        if (dr.t > 70) dr.open = Math.max(0, dr.open - 0.04);
        if (dr.t > 260) { dr.mode = 'hover'; dr.t = 0; }
        break;
      }
      case 'dead':
        dr.y += 1.5;
        dr.z = Math.max(0, dr.z - 4);
        dr.flash = dr.t % 6 < 3 ? 2 : 0;
        if (dr.t % 7 === 0) g.effects.explosion(dr.x + (Math.random() - 0.5) * 120, Math.min(G - 10, dr.y + (Math.random() - 0.5) * 60), 26);
        if (dr.t === 120) this.win();
        if (dr.t > 140) this.dragon = null;
        break;
    }
  }

  // bola de fuego que viaja en 3D desde la boca del dragón hasta un jugador
  dragonFireball(f, delay = 0) {
    if (!f) return;
    const dr = this.dragon;
    const T = 70;
    const sx = dr.x + dr.dir * 80;
    const sy = dr.y - 30;
    const sz = dr.z;
    const tx = f.x + f.vx * 0.5;
    const ty = f.center.y;
    const tz = f.z || 0;
    this.fb.push({ x: sx, y: sy, z: sz, tx, ty, tz, vx: (tx - sx) / T, vy: (ty - sy) / T, vz: (tz - sz) / T, t: -delay, T });
  }

  updateFireballs() {
    const g = this.game;
    for (const f of this.fb) {
      f.t++;
      if (f.t < 0) continue;
      f.x += f.vx; f.y += f.vy; f.z += f.vz;
      if (f.t >= f.T) {
        f.dead = true;
        g.effects.explosion(f.x, f.y, 34);
        g.camera.addShake(3);
        for (const p of this.alivePlayers()) {
          const c = p.center;
          if (Math.hypot(c.x - f.x, c.y - f.y, (p.z || 0) - f.z) < 44) applyHit(monster(this.dragon || {}, f.x, f.y), p, { damage: 6, knockback: { x: 220, y: 300 }, hitstun: 20, hitstop: 5, shake: 3 }, g, c.x, c.y, Math.sign(c.x - f.x) || 1);
        }
      }
    }
    this.fb = this.fb.filter((f) => !f.dead);
  }

  // fuego de la boca cuando pasa volando bajo
  breath() {
    const g = this.game;
    const dr = this.dragon;
    const x = dr.x + dr.dir * 100;
    const y = dr.y - 20;
    g.projectiles.add({
      owner: monster(dr, x, y), kind: 'dragonfire', x, y, w: 16, h: 16,
      vx: dr.dir * (120 + Math.random() * 80), vy: 260 + Math.random() * 80, life: 50, solid: true, pierce: true, rehit: 30,
      hit: { damage: 3, knockback: { x: 120, y: 200 }, hitstun: 12, hitstop: 2, shake: 1 },
      glowColor: '#ff7a1a',
      update(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.w += 0.4; p.h += 0.4; if (p.y > G - 6) p.dead = true; },
      draw(ctx, p) {
        const r = p.w / 2;
        pxCircle(ctx, p.x, p.y, r, '#ff5a10');
        pxCircle(ctx, p.x, p.y - 1, r * 0.6, '#ffd84a');
      },
    });
  }

  updateCrystals() {}

  // los que caen vuelven a los 6 segundos (si queda alguien en pie)
  revivePlayers() {
    const g = this.game;
    if (this.phase === 'win' || this.phase === 'lose') {
      if (--this.endT <= 0) g.backToMenu();
      return;
    }
    const alive = this.alivePlayers();
    if (!alive.length && this.phase !== 'intro') {
      this.phase = 'lose';
      this.endT = 300;
      this.msg = { text: 'PERDIERON', sub: 'LA LAVA GANO ESTA VEZ', t: 300 };
      g.slowmo = 60;
      return;
    }
    for (const f of this.players) {
      if (!f.isKO) { f.reviveT = 0; continue; }
      f.reviveT = (f.reviveT || 0) + 1;
      if (f.reviveT >= 360) {
        const r = ROCKS[0];
        const ally = alive[0];
        f.spawnX = ally ? ally.x : r.x + r.w / 2;
        f.reset();
        f.team = 0;
        f.y = ally ? ally.y - 40 : r.top - 1;
        f.onGround = false;
        f.health = Math.round(f.stats.maxHealth / 2);
        f.invuln = 90;
        f.reviveT = 0;
        g.effects.explosion(f.x, f.y - 20, 20);
        g.effects.text(f.x, f.y - 70, '¡VOLVIO!', '#5dff9a');
      }
    }
  }

  win() {
    const g = this.game;
    this.phase = 'win';
    this.endT = 360;
    for (const f of this.players) { g.giveXp(f, 300); f.taunt = 300; }
    for (const z of this.zombies) if (!z.isKO) { z.health = 0; z.setState('ko'); }
  }

  // ---------------------------------------------------------------- HUD
  drawHud(ctx, game) {
    drawLavaHud(ctx, this.view(), game.time, this.players, game.isTouch);
  }
}

// HUD del mundo de lava (también lo usan los celulares)
export function drawLavaHud(ctx, v, time, players, isTouch) {
  // vida de cada jugador: columnas chicas a los costados
  players.forEach((f, i) => {
    const x = i < 10 ? 6 : W - 118;
    const y = 6 + (i % 10) * 18;
    pxRect(ctx, x, y, 112, 16, f.isKO ? 'rgba(40,10,10,0.85)' : 'rgba(12,12,18,0.82)');
    pxRect(ctx, x, y, 3, 16, f.def.colors.accent);
    const name = f.playerName || `J${f.playerNum || f.slot + 1}`;
    pxText(ctx, `${name} ${(f.def.shortName || '').toUpperCase()}`.slice(0, 13), x + 5, y + 1, '#ffffff', 'left', 8, null);
    const ratio = Math.max(0, f.health / f.stats.maxHealth);
    pxRect(ctx, x + 5, y + 11, 103, 3, '#3a1418');
    pxRect(ctx, x + 5, y + 11, Math.round(103 * ratio), 3, f.isKO ? '#555' : ratio > 0.5 ? '#3fd45c' : ratio > 0.25 ? '#f2c230' : '#ec3b2f');
    if (f.isKO) pxText(ctx, 'VUELVE...', x + 108, y + 1, '#ff9a8a', 'right', 8, null);
  });
  // barras de los monstruos
  (v.bars || []).forEach(([name, ratio, color], i) => {
    const bw = 300;
    const x = W / 2 - bw / 2;
    const y = 8 + i * 22;
    pxRect(ctx, x - 2, y - 2, bw + 4, 18, '#0c0c12');
    pxRect(ctx, x, y, bw, 14, '#3a1418');
    pxRect(ctx, x, y, Math.round(bw * Math.max(0, ratio)), 14, color);
    pxText(ctx, name, W / 2, y + 3, '#ffffff', 'center', 8, '#000');
  });
  if (v.hold && v.phase === 'cube') {
    // el cubo arriba, para tocarlo
    drawCube(ctx, { x: W / 2, y: 40, s: 1 }, 14, time);
    pxText(ctx, `${isTouch ? 'TOCA EL CUBO' : 'T = USAR EL CUBO'} · SE USA SOLO EN ${v.hold[1]}`, W / 2, 62, '#bff6ff', 'center', 8);
  }
  if (v.phase === 'to3d') {
    const t = v.t;
    const k = Math.min(1, t / 60);
    drawCube(ctx, { x: W / 2, y: H / 2 - 20, s: 1 }, 14 + k * 50, time * (1 + k * 4), t < 60 ? 1 : Math.max(0, 1 - (t - 60) / 30));
    // CAMBIO DE MODO: pantalla de "MODO 3D"
    if (t >= 56) {
      const u = t - 56;
      const a = Math.min(1, u / 10) * Math.min(1, Math.max(0, (114 - u) / 24));
      ctx.save();
      ctx.globalAlpha = a * 0.55;
      ctx.fillStyle = '#02040c';
      ctx.fillRect(0, 0, W, H);
      // rejilla 3D que se acerca
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#5ae8ff';
      ctx.lineWidth = 1;
      const hz = H / 2 + 10;
      ctx.beginPath();
      for (let i = -12; i <= 12; i++) { ctx.moveTo(W / 2 + i * 8, hz); ctx.lineTo(W / 2 + i * 90, H); }
      const sp = (u * 0.06) % 1;
      for (let j = 0; j < 9; j++) {
        const q = (j + sp) / 9;
        const y = hz + (H - hz) * q * q;
        ctx.moveTo(0, y); ctx.lineTo(W, y);
      }
      ctx.stroke();
      // barrido de luz
      const sx = ((u * 12) % (W + 200)) - 100;
      const gr = ctx.createLinearGradient(sx - 60, 0, sx + 60, 0);
      gr.addColorStop(0, 'rgba(90,232,255,0)');
      gr.addColorStop(0.5, 'rgba(190,250,255,0.35)');
      gr.addColorStop(1, 'rgba(90,232,255,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(sx - 60, 0, 120, H);
      const pop = 1 + Math.max(0, 1 - u / 12) * 0.6;
      ctx.translate(W / 2, H / 2 - 40);
      ctx.scale(pop, pop);
      pxText(ctx, 'MODO 3D', 0, -14, '#5ae8ff', 'center', 32, '#05203a');
      pxText(ctx, 'ACTIVADO', 0, 22, '#ffffff', 'center', 16, '#05203a');
      pxText(ctx, 'AHORA VES COMO TU LUCHADOR', 0, 50, '#bff6ff', 'center', 8, '#000');
      pxText(ctx, isTouch ? 'JOYSTICK: ARRIBA ADELANTE · ABAJO DARSE VUELTA · COSTADOS DE LADO' : 'W ADELANTE · S DARSE VUELTA · A / D DE COSTADO · ESPACIO SALTAR', 0, 64, '#ffffff', 'center', 8, '#000');
      ctx.restore();
    }
  }
  if (v.msg) {
    const [a, b] = v.msg;
    pxText(ctx, a, W / 2, H / 2 - 50, '#ffd84a', 'center', a.length > 20 ? 16 : 24, '#7a1a10');
    if (b) pxText(ctx, b, W / 2, H / 2 - 20, '#ffffff', 'center', 8, '#000');
  }
}

// ================================================================ el muro del bosque
export const WALL_HITS = 5;

export function drawForestWall(ctx, hits, broken, time) {
  const x0 = CONFIG.STAGE_RIGHT - 14;
  const x1 = CONFIG.WORLD_WIDTH + 2;
  const top = 64;
  ctx.fillStyle = '#4e4a48';
  ctx.fillRect(x0, top, x1 - x0, G - top);
  // ladrillos de piedra
  for (let y = top; y < G; y += 12) {
    const off = ((y - top) / 12) % 2 ? 7 : 0;
    for (let x = x0 - off; x < x1; x += 14) {
      ctx.fillStyle = (Math.floor(x / 14) + y) % 3 ? '#6a6460' : '#5c5754';
      ctx.fillRect(Math.max(x0, x) + 1, y + 1, 12, 10);
    }
  }
  ctx.fillStyle = '#2e2a28';
  ctx.fillRect(x0, top, 2, G - top);
  if (broken) {
    // agujero con lava del otro lado
    const hx = x0 - 2;
    const hy = G - 92;
    ctx.fillStyle = '#1a0603';
    ctx.beginPath();
    ctx.moveTo(hx, G); ctx.lineTo(hx, hy + 20); ctx.lineTo(hx + 8, hy); ctx.lineTo(x1, hy - 8); ctx.lineTo(x1, G);
    ctx.fill();
    const g = ctx.createLinearGradient(hx, 0, x1, 0);
    g.addColorStop(0, 'rgba(255,90,20,0.2)');
    g.addColorStop(1, 'rgba(255,150,40,0.85)');
    ctx.fillStyle = g;
    ctx.fillRect(hx + 2, hy + 10, x1 - hx, G - hy - 10);
    glow(ctx, x1 - 6, G - 40, 60 + Math.sin(time * 5) * 6, '#ff6a10', 0.55);
    const a = Math.round(Math.sin(time * 6) * 3);
    pxText(ctx, '>>', x0 - 30 + a, G - 120, '#ffd84a', 'center', 16, '#7a1a10');
    return;
  }
  // grietas según los golpes
  ctx.strokeStyle = '#1e1a18';
  ctx.lineWidth = 2;
  const r = rng(5);
  for (let i = 0; i < hits * 2; i++) {
    let px = x0 + 2;
    let py = G - 150 + r() * 120;
    ctx.beginPath();
    ctx.moveTo(px, py);
    for (let j = 0; j < 4; j++) { px += 3 + r() * 5; py += (r() - 0.5) * 24; ctx.lineTo(px, py); }
    ctx.stroke();
  }
}

// ================================================================ CAMARA DESDE ATRAS
// En el 3D la cámara va detrás del jugador (ves lo que mira tu luchador).
// cam = { x, y, z, yaw }: yaw = 0 mira hacia +x, PI hacia -x.
const CF = 230;       // zoom de la cámara
const HZ = 116;       // línea del horizonte en la pantalla
const NEAR = 14;
const BACK = 195;     // qué tan atrás del jugador va la cámara
const SHOULDER = 22;  // un poco al costado (como por arriba del hombro)

let CHASE = null;
export function setChase(cam) { CHASE = cam; }
export function chaseActive() { return !!CHASE; }

const camVec = (cam) => {
  const fx = Math.cos(cam.yaw);
  const fz = Math.sin(cam.yaw);
  return { fx, fz, rx: fz, rz: -fx };
};

export function chaseProj(cam) {
  const { fx, fz, rx, rz } = camVec(cam);
  const P = (x, y, z) => {
    const dx = x - cam.x;
    const dz = (z || 0) - cam.z;
    const d = dx * fx + dz * fz;
    if (d < NEAR) return { x: -9999, y: -9999, s: 0.0001, behind: true, d };
    const u = dx * rx + dz * rz;
    const s = CF / d;
    return { x: W / 2 + u * s, y: HZ + (y - cam.y) * s, s, d };
  };
  P.chase = true;
  P.depth = (x, z) => (x - cam.x) * fx + ((z || 0) - cam.z) * fz;
  P.space = (x, y, z) => {
    const dx = x - cam.x;
    const dz = (z || 0) - cam.z;
    return { d: dx * fx + dz * fz, u: dx * rx + dz * rz, v: y - cam.y };
  };
  return P;
}

// la proyección que se usa ahora (desde atrás en 3D, o la de costado)
export function activeProj(camX, k) {
  return CHASE && k > 0.5 ? chaseProj(CHASE) : makeProj(camX, k);
}

// mueve la cámara suave detrás del luchador
export function followChase(cam, f, snap = false) {
  const tyaw = f.facing < 0 ? Math.PI : 0;
  if (!cam) cam = { x: f.x, y: f.y - 80, z: f.z || 0, yaw: tyaw };
  const a = snap ? 1 : 0.14;
  cam.yaw += (tyaw - cam.yaw) * a;
  if (Math.abs(tyaw - cam.yaw) < 0.001) cam.yaw = tyaw;
  // ojos del jugador: la cámara empieza un poco atrás y "entra" en su cabeza
  // (primera persona: ves lo que ve tu luchador)
  cam.fp = Math.min(1, (cam.fp || 0) + 0.025);
  const e = cam.fp * cam.fp * (3 - 2 * cam.fp);
  const { fx, fz, rx, rz } = camVec(cam);
  const back = BACK * (1 - e) - 6 * e;
  const tx = f.x - fx * back + rx * SHOULDER * (1 - e);
  const tz = (f.z || 0) - fz * back + rz * SHOULDER * (1 - e);
  const walking = f.state === 'walk' || f.state === 'run';
  const bob = walking ? Math.sin(performance.now() / 70) * 1.6 * e : 0;
  const ty = Math.min(f.y, G) - (96 * (1 - e) + 50 * e) + bob;
  const b = snap || e > 0.95 ? 1 : 0.22;
  cam.x += (tx - cam.x) * b;
  cam.z += (tz - cam.z) * b;
  cam.y += (ty - cam.y) * (snap || e > 0.95 ? 0.6 : 0.15);
  return cam;
}

// primera persona: tus brazos abajo en la pantalla (pegan cuando atacás) y una mira
export function drawFPHands(ctx, f, cam, time) {
  const e = cam.fp || 0;
  if (e < 0.7 || !f || f.isKO) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, (e - 0.7) / 0.3);
  const col = f.def.colors.body;
  const dark = f.def.colors.bodyBack || col;
  const walking = f.state === 'walk' || f.state === 'run';
  const sway = walking ? Math.sin(time * 11) * 5 : Math.sin(time * 2) * 1.5;
  const atk = f.move && f.state === 'attack' ? Math.sin(Math.min(1, f.moveProgress || 0) * Math.PI) : 0;
  const right = !(f.move && /2|left/.test(f.move.name || ''));
  const arm = (side, punch) => {
    const sx = W / 2 + side * 210;
    const sy = H + 30;
    const hx = W / 2 + side * (120 - punch * 90) + (side > 0 ? sway : -sway);
    const hy = H - 70 - punch * 70 + Math.abs(sway) * 0.4;
    const r = 26 - punch * 10;
    ctx.strokeStyle = '#05050a';
    ctx.lineCap = 'round';
    ctx.lineWidth = 36 - punch * 10;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 30 - punch * 10;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = '#05050a';
    ctx.beginPath(); ctx.arc(hx, hy, r + 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.arc(hx - r * 0.3, hy - r * 0.35, r * 0.45, 0, Math.PI * 2); ctx.fill();
    if (punch > 0.5) glow(ctx, hx, hy, 40, f.def.colors.accent2 || '#ffffff', 0.4 * punch);
  };
  arm(-1, right ? 0 : atk);
  arm(1, right ? atk : 0);
  // mira
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(W / 2 - 1, HZ + 30 - 6, 2, 4);
  ctx.fillRect(W / 2 - 1, HZ + 30 + 2, 2, 4);
  ctx.fillRect(W / 2 - 6, HZ + 30 - 1, 4, 2);
  ctx.fillRect(W / 2 + 2, HZ + 30 - 1, 4, 2);
  ctx.restore();
}

// polígono 3D recortado contra el plano de adelante de la cámara
function fill3(ctx, P, pts, fill, stroke = null) {
  const sp = pts.map((p) => P.space(p[0], p[1], p[2]));
  const out = [];
  for (let i = 0; i < sp.length; i++) {
    const a = sp[i];
    const b = sp[(i + 1) % sp.length];
    const ain = a.d >= NEAR;
    const bin = b.d >= NEAR;
    if (ain) out.push(a);
    if (ain !== bin) {
      const t = (NEAR - a.d) / (b.d - a.d);
      out.push({ d: NEAR, u: a.u + (b.u - a.u) * t, v: a.v + (b.v - a.v) * t });
    }
  }
  if (out.length < 3) return false;
  ctx.beginPath();
  out.forEach((q, i) => {
    const s = CF / q.d;
    const x = W / 2 + q.u * s;
    const y = HZ + q.v * s;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  });
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  return true;
}

function line3(ctx, P, a, b) {
  let A = P.space(...a);
  let B = P.space(...b);
  if (A.d < NEAR && B.d < NEAR) return;
  if (A.d < NEAR || B.d < NEAR) {
    const t = (NEAR - A.d) / (B.d - A.d);
    const C = { d: NEAR, u: A.u + (B.u - A.u) * t, v: A.v + (B.v - A.v) * t };
    if (A.d < NEAR) A = C; else B = C;
  }
  ctx.moveTo(W / 2 + (A.u * CF) / A.d, HZ + (A.v * CF) / A.d);
  ctx.lineTo(W / 2 + (B.u * CF) / B.d, HZ + (B.v * CF) / B.d);
}

// montañas y cascadas a lo lejos (dependen de para dónde mirás)
function chaseSky(ctx, cam, time) {
  const g = ctx.createLinearGradient(0, 0, 0, HZ);
  g.addColorStop(0, '#0d0302');
  g.addColorStop(1, '#4a1006');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, HZ + 2);
  const ang = (sx) => cam.yaw + Math.atan((sx - W / 2) / CF);
  const hgt = (a) => 34 + Math.sin(a * 5) * 14 + Math.sin(a * 13 + 1) * 8 + Math.sin(a * 29 + 2) * 4;
  ctx.fillStyle = '#250a05';
  ctx.beginPath();
  ctx.moveTo(0, HZ + 2);
  for (let x = 0; x <= W; x += 8) ctx.lineTo(x, HZ - hgt(ang(x)));
  ctx.lineTo(W, HZ + 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,110,30,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 8) { const y = HZ - hgt(ang(x)); if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  ctx.stroke();
  // cascadas de lava (en ángulos fijos)
  for (let i = 0; i < 12; i++) {
    const a0 = (i / 12) * Math.PI * 2 + 0.2;
    let da = ((a0 - cam.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    if (Math.abs(da) > 1.2) continue;
    const x = W / 2 + Math.tan(da) * CF;
    if (x < -20 || x > W + 20) continue;
    const top = HZ - hgt(a0) + 4;
    const w = 6 + (i % 3) * 3;
    const gg = ctx.createLinearGradient(0, top, 0, HZ);
    gg.addColorStop(0, 'rgba(255,216,74,0.2)');
    gg.addColorStop(0.3, 'rgba(255,150,40,0.9)');
    gg.addColorStop(1, 'rgba(220,60,10,0.9)');
    ctx.fillStyle = gg;
    ctx.fillRect(x - w / 2, top, w, HZ - top);
    glow(ctx, x, HZ, w * 3, '#ff6a10', 0.35);
  }
}

function chaseFloor(ctx, P, cam, time) {
  const g = ctx.createLinearGradient(0, HZ, 0, H);
  g.addColorStop(0, '#7a1804');
  g.addColorStop(0.12, '#d0400a');
  g.addColorStop(0.5, '#ff7a1a');
  g.addColorStop(1, '#ffb02e');
  ctx.fillStyle = g;
  ctx.fillRect(0, HZ, W, H - HZ);
  // brillo del horizonte
  const gl = ctx.createLinearGradient(0, HZ - 10, 0, HZ + 14);
  gl.addColorStop(0, 'rgba(255,120,30,0)');
  gl.addColorStop(0.5, 'rgba(255,150,40,0.45)');
  gl.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = gl;
  ctx.fillRect(0, HZ - 10, W, 24);
  // corrientes en la lava (líneas que se mueven)
  ctx.strokeStyle = 'rgba(255,230,150,0.35)';
  ctx.lineWidth = 1;
  const off = (time * 30) % 80;
  ctx.beginPath();
  const cx = Math.round(cam.x / 80) * 80;
  for (let x = cx - 800; x <= cx + 800; x += 80) line3(ctx, P, [x + off, G - 4, -700], [x + off, G - 4, 900]);
  ctx.stroke();
  // burbujas
  for (let i = 0; i < 50; i++) {
    const period = 1.4 + (i % 5) * 0.35;
    const ph = ((time + i * 0.29) % period) / period;
    const x = Math.floor(cam.x / 400) * 400 - 1000 + ((i * 263) % 2400);
    const z = -500 + ((i * 397) % 1300);
    const q = P(x, G - 4, z);
    if (q.behind) continue;
    const r = Math.sin(ph * Math.PI) * (3 + (i % 4)) * q.s;
    if (r < 0.4) continue;
    ctx.fillStyle = ph > 0.85 ? '#fff2c8' : '#ffd84a';
    ctx.beginPath();
    ctx.ellipse(q.x, q.y, r, r * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// roca o plataforma vista desde cualquier lado
function chaseBox(ctx, P, cam, b) {
  const { x0, x1, y0, y1, z0, z1, col } = b;
  ctx.lineWidth = 1;
  const faces = [];
  if (cam.x < x0) faces.push([[[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], col.front]);
  if (cam.x > x1) faces.push([[[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], col.front]);
  if (cam.z < z0) faces.push([[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], col.side]);
  if (cam.z > z1) faces.push([[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], col.side]);
  for (const [pts, c] of faces) {
    fill3(ctx, P, pts, c);
    // brillo de la lava abajo
    if (y1 - y0 > 20) {
      const yb = y1 - Math.min(22, (y1 - y0) * 0.4);
      const glowPts = pts.map((p) => [p[0], p[1] === y0 ? yb : p[1], p[2]]);
      fill3(ctx, P, glowPts, 'rgba(255,110,30,0.35)');
    }
  }
  if (cam.y < y0) fill3(ctx, P, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], col.top, col.rim);
}

const EDGE_COL = { side: '#140806', top: '#2a120a', front: '#1e0c08', bottom: '#100604', rim: '#6a2a10' };

function drawChaseEnv(ctx, P, cam, time, v) {
  chaseSky(ctx, cam, time);
  chaseFloor(ctx, P, cam, time);
  const boxes = [
    ...ROCKS.map((r) => ({ x0: r.x, x1: r.x + r.w, y0: r.top, y1: G + 2, z0: ROCK_Z0, z1: ROCK_Z1, col: ROCK_COL })),
    ...PLATS.map((p) => ({ x0: p.x, x1: p.x + p.w, y0: p.y, y1: p.y + 8, z0: PLAT_Z0, z1: PLAT_Z1, col: PLAT_COL, see: true })),
    { x0: -60, x1: 16, y0: 150, y1: G + 2, z0: -700, z1: 900, col: EDGE_COL },
    { x0: LAVA_W - 16, x1: LAVA_W + 60, y0: 150, y1: G + 2, z0: -700, z1: 900, col: EDGE_COL },
  ];
  const dist = (b) => {
    const cx = Math.max(b.x0, Math.min(b.x1, cam.x));
    const cz = Math.max(b.z0, Math.min(b.z1, cam.z));
    return Math.hypot(cx - cam.x, cz - cam.z);
  };
  boxes.sort((a, b) => dist(b) - dist(a));
  // el dragón lejos se dibuja antes que las rocas
  if (v && v.dragon && P.depth(v.dragon.x, v.dragon.z) > 700) drawDragon(ctx, P, v.dragon, time);
  for (const b of boxes) {
    // las plataformas de arriba se ven un poco transparentes (para que no tapen)
    ctx.globalAlpha = b.see ? 0.6 : 1;
    chaseBox(ctx, P, cam, b);
  }
  ctx.globalAlpha = 1;
  if (!v) return;
  for (const c of v.crystals || []) if (!P(c.x, c.y, 0).behind) drawCrystal(ctx, P, c, time);
  if (v.dragon && P.depth(v.dragon.x, v.dragon.z) <= 700 && P.depth(v.dragon.x, v.dragon.z) > 40) drawDragon(ctx, P, v.dragon, time);
  for (const f of v.fb || []) if (!P(f.x, f.y, f.z).behind) drawFireball3D(ctx, P, f, time);
  if (v.cube && !v.cube.held) { const q = P(v.cube.x, v.cube.y, 0); if (!q.behind) drawCube(ctx, q, 13, time, 1); }
}
