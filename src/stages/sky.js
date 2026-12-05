import { bands, ridge, blob, cloud, rng } from '../render/paint.js';
import { pxCircle } from '../render/pixel.js';
import { CONFIG } from '../config.js';
import { baseGeometry } from './geometry.js';

// Escenario: templo de mármol entre las nubes.
const G = CONFIG.GROUND_Y;
const SLABS = [
  { x: 180, y: 240, w: 120, h: 8, oneWay: true },
  { x: 700, y: 240, w: 120, h: 8, oneWay: true },
  { x: 430, y: 178, w: 140, h: 8, oneWay: true },
];
const PILLARS = [
  { x: 330, y: G - 70, w: 26, h: 70 },
  { x: 644, y: G - 70, w: 26, h: 70 },
];
const CLOUD_PAL = { dark: '#d9e4f2', base: '#f2f6fb', light: '#ffffff', highlight: null };

function column(ctx, x, top, bottom, w) {
  ctx.fillStyle = '#e9e2d2';
  ctx.fillRect(x, top, w, bottom - top);
  ctx.fillStyle = '#cfc6b4';
  for (let k = x + 3; k < x + w - 2; k += 5) ctx.fillRect(k, top + 6, 1, bottom - top - 12);
  ctx.fillStyle = '#bdb39f';
  ctx.fillRect(x + w - 3, top, 3, bottom - top);
  ctx.fillStyle = '#f7f2e6';
  ctx.fillRect(x - 4, top, w + 8, 6);
  ctx.fillRect(x - 4, bottom - 6, w + 8, 6);
  ctx.fillStyle = '#d9b24a';
  ctx.fillRect(x - 4, top + 6, w + 8, 1);
}

export default {
  name: 'Templo del Cielo',
  tint: 'rgba(255,250,235,0.10)', // luz ambiente del escenario
  layers: [
    {
      parallax: 0,
      paint(ctx, w, H) {
        bands(ctx, 0, 0, w, 300, ['#6fa8ec', '#84b6ee', '#9cc4f0', '#b4d2f2', '#cddff4', '#e6e5f2', '#f6dfe6']);
        ctx.fillStyle = '#f6dfe6';
        ctx.fillRect(0, 300, w, H - 300);
        pxCircle(ctx, 120, 90, 30, '#fff1cf');
        pxCircle(ctx, 120, 90, 20, '#fffaea');
      },
    },
    {
      parallax: 0.05, scroll: 4, loopWidth: 1280,
      paint(ctx, w, H, rnd) {
        for (let i = 0; i < 10; i++) cloud(ctx, 10 + i * 128 + rnd() * 50, 60 + rnd() * 150, 50 + rnd() * 80, rnd);
      },
    },
    {
      parallax: 0.25,
      paint(ctx, w, H, rnd) {
        // islas flotantes a lo lejos
        for (let i = 0; i < 6; i++) {
          const cx = 40 + i * (w / 6) + rnd() * 40;
          const cy = 130 + rnd() * 90;
          const iw = 40 + rnd() * 40;
          for (let r = 0; r < iw / 2; r++) {
            ctx.fillStyle = r < 3 ? '#8fc66a' : r % 5 === 0 ? '#9d93ad' : '#8a809a';
            ctx.fillRect(Math.round(cx - iw / 2 + r * 0.9), Math.round(cy + r), Math.round(iw - r * 1.8), 1);
          }
          if (rnd() < 0.6) { column(ctx, Math.round(cx - 8), Math.round(cy - 24), Math.round(cy), 5); column(ctx, Math.round(cx + 4), Math.round(cy - 24), Math.round(cy), 5); }
        }
      },
    },
    {
      parallax: 0.6,
      paint(ctx, w, H, rnd, Gy) {
        for (let x = 20; x < w; x += 150) column(ctx, x, Gy - 210, Gy - 4, 18);
        for (let x = -10; x < w + 10; x += 16 + rnd() * 12) blob(ctx, x, Gy - 6 + rnd() * 6, 10 + rnd() * 8, CLOUD_PAL);
      },
    },
    {
      parallax: 1,
      paint(ctx, w, H, rnd, Gy) {
        ctx.fillStyle = '#e9e2d2';
        ctx.fillRect(0, Gy, w, H - Gy);
        ctx.fillStyle = '#d9b24a';
        ctx.fillRect(0, Gy, w, 2);
        ctx.fillStyle = '#cfc6b4';
        for (let y = Gy + 10; y < H; y += 12) ctx.fillRect(0, y, w, 1);
        for (let y = Gy + 2, row = 0; y < H; y += 12, row++) {
          for (let x = (row % 2) * 20; x < w; x += 40) ctx.fillRect(x, y, 1, 10);
        }
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 120; i++) ctx.fillRect(Math.round(rnd() * w), Math.round(Gy + 3 + rnd() * (H - Gy - 3)), 2, 1);
      },
    },
    {
      parallax: 1.15, front: true,
      paint(ctx, w, H, rnd) {
        const r = rng(77);
        for (let x = -10; x < w; x += 22 + r() * 30) if (x < 140 || x > w - 160) blob(ctx, x, H - 4 + r() * 6, 12 + r() * 10, CLOUD_PAL);
      },
    },
  ],
  geometry: [...baseGeometry(), ...SLABS, ...PILLARS],
  palette: { block: '#e9e2d2', blockTop: '#ffffff', blockDark: '#bdb39f', plat: '#d9b24a', platTop: '#ffe48a' },
  paintGeometry(ctx, rnd) {
    this.paintCeiling(ctx, rnd);
    this.paintPieces(ctx, rnd);
  },
  paintCeiling(ctx) {
    const W = ctx.canvas.width;
    ctx.fillStyle = '#e9e2d2';
    ctx.fillRect(0, 40, W, 24);
    ctx.fillStyle = '#d9b24a';
    ctx.fillRect(0, 56, W, 2);
    ctx.fillStyle = '#bdb39f';
    ctx.fillRect(0, 61, W, 3);
    for (let x = 0; x < W; x += 10) ctx.fillRect(x, 58, 5, 3);
  },
  paintPieces(ctx, rnd) {
    for (const s of SLABS) {
      blob(ctx, s.x + 20, s.y + 10, 9, CLOUD_PAL);
      blob(ctx, s.x + s.w - 20, s.y + 10, 9, CLOUD_PAL);
      ctx.fillStyle = '#e9e2d2';
      ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.fillStyle = '#d9b24a';
      ctx.fillRect(s.x, s.y, s.w, 2);
      ctx.fillStyle = '#bdb39f';
      ctx.fillRect(s.x, s.y + s.h - 2, s.w, 2);
    }
    for (const p of PILLARS) column(ctx, p.x, p.y, p.y + p.h, p.w);
  },
};
