import { bands, ridge } from '../render/paint.js';
import { pxCircle } from '../render/pixel.js';
import { CONFIG } from '../config.js';
import { baseGeometry } from './geometry.js';

// Escenario: cueva de un volcán con ríos de lava.
const G = CONFIG.GROUND_Y;
const LEDGES = [
  { x: 150, y: 248, w: 96, h: 18 },
  { x: 754, y: 248, w: 96, h: 18 },
];
const BRIDGE = [{ x: 420, y: 196, w: 160, h: 6, oneWay: true }];
const BOULDERS = [
  { x: 270, y: G - 28, w: 40, h: 28 },
  { x: 690, y: G - 28, w: 40, h: 28 },
];

function lavaFall(ctx, x, top, bottom, w, rnd) {
  ctx.fillStyle = '#ff7a1a';
  ctx.fillRect(x, top, w, bottom - top);
  ctx.fillStyle = '#ffd04a';
  for (let y = top; y < bottom; y += 3 + Math.round(rnd() * 4)) ctx.fillRect(x + Math.round(rnd() * (w - 2)), y, 2, 3);
  ctx.globalAlpha = 0.2;
  ctx.fillRect(x - 6, top, w + 12, bottom - top);
  ctx.globalAlpha = 1;
}

export default {
  name: 'Volcán',
  tint: 'rgba(255,110,40,0.12)', // luz ambiente del escenario
  layers: [
    {
      parallax: 0,
      paint(ctx, w, H) {
        bands(ctx, 0, 0, w, 320, ['#140808', '#1e0b0b', '#2a0f0d', '#3a1410', '#521b10', '#6e2410', '#8e3010']);
        ctx.fillStyle = '#8e3010';
        ctx.fillRect(0, 320, w, H - 320);
      },
    },
    {
      parallax: 0.2,
      paint(ctx, w, H, rnd) {
        const ys = ridge(ctx, w, H, 250, 120, '#2b1412', rnd, '#3d1c16');
        ctx.fillStyle = '#ff6a1a';
        for (let i = 0; i < 5; i++) {
          let x = Math.round(rnd() * w);
          for (let y = ys[Math.min(w - 1, x)] + 4; y < H; y += 2) {
            ctx.fillRect(x, y, 2, 2);
            x += Math.round((rnd() - 0.5) * 3);
          }
        }
      },
    },
    {
      parallax: 0.5,
      paint(ctx, w, H, rnd, Gy) {
        for (let x = 0; x < w; x += 70 + rnd() * 60) {
          const hgt = 60 + rnd() * 120;
          const bw = 20 + rnd() * 30;
          for (let r = 0; r < hgt; r++) {
            ctx.fillStyle = r % 7 === 0 ? '#2a1612' : '#3a1f1a';
            const k = 1 - r / hgt;
            ctx.fillRect(Math.round(x + (bw * (1 - k)) / 2), Math.round(Gy - r), Math.max(1, Math.round(bw * k)), 1);
          }
        }
        for (let i = 0; i < 4; i++) lavaFall(ctx, Math.round(80 + i * (w / 4) + rnd() * 60), 64, Gy, 8, rnd);
      },
    },
    {
      parallax: 1,
      paint(ctx, w, H, rnd, Gy) {
        ctx.fillStyle = '#2e1d1a';
        ctx.fillRect(0, Gy, w, H - Gy);
        ctx.fillStyle = '#4a2e26';
        ctx.fillRect(0, Gy, w, 3);
        ctx.fillStyle = '#ff7a2a';
        for (let i = 0; i < 26; i++) {
          let x = Math.round(rnd() * w);
          let y = Gy + 6 + Math.round(rnd() * 20);
          for (let k = 0; k < 10; k++) { ctx.fillRect(x, y, 2, 1); x += 2; y += Math.round((rnd() - 0.5) * 2); }
        }
        ctx.fillStyle = '#3f2620';
        for (let i = 0; i < 200; i++) ctx.fillRect(Math.round(rnd() * w), Math.round(Gy + 4 + rnd() * (H - Gy)), 2, 2);
      },
    },
  ],
  geometry: [...baseGeometry(), ...LEDGES, ...BRIDGE, ...BOULDERS],
  palette: { block: '#3a241e', blockTop: '#5a3a2e', blockDark: '#24140f', plat: '#5a3a2e', platTop: '#ff8a3a' },
  paintGeometry(ctx, rnd) {
    this.paintCeiling(ctx, rnd);
    this.paintPieces(ctx, rnd);
  },
  paintCeiling(ctx, rnd) {
    const W = ctx.canvas.width;
    ctx.fillStyle = '#2a1714';
    ctx.fillRect(0, 40, W, 24);
    ctx.fillStyle = '#3d221c';
    ctx.fillRect(0, 58, W, 6);
    // estalactitas
    for (let x = 6; x < W; x += 14 + rnd() * 26) {
      const len = 6 + Math.round(rnd() * 18);
      for (let r = 0; r < len; r++) {
        ctx.fillStyle = r > len - 3 ? '#ff7a2a' : '#3d221c';
        const k = 1 - r / len;
        ctx.fillRect(Math.round(x + (6 * (1 - k)) / 2), 64 + r, Math.max(1, Math.round(6 * k)), 1);
      }
    }
  },
  paintPieces(ctx, rnd) {
    for (const r of [...LEDGES, ...BOULDERS]) {
      ctx.fillStyle = '#3a241e';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = '#5a3a2e';
      ctx.fillRect(r.x, r.y, r.w, 3);
      ctx.fillStyle = '#24140f';
      ctx.fillRect(r.x, r.y + r.h - 4, r.w, 4);
      ctx.fillStyle = '#ff7a2a';
      ctx.fillRect(r.x + 6, r.y + 6, Math.round(r.w / 3), 1);
    }
    for (const b of BRIDGE) {
      ctx.fillStyle = '#5a3a2e';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = '#7a5040';
      ctx.fillRect(b.x, b.y, b.w, 2);
      ctx.fillStyle = '#c9b089';
      ctx.fillRect(b.x + 4, 64, 1, b.y - 64);
      ctx.fillRect(b.x + b.w - 5, 64, 1, b.y - 64);
    }
  },
};
