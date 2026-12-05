import { bands } from '../render/paint.js';
import { pxCircle } from '../render/pixel.js';
import { CONFIG } from '../config.js';
import { baseGeometry } from './geometry.js';

// Escenario: laboratorio secreto con tubos y monitores.
const G = CONFIG.GROUND_Y;
const CATWALKS = [
  { x: 160, y: 236, w: 130, h: 6, oneWay: true },
  { x: 710, y: 236, w: 130, h: 6, oneWay: true },
  { x: 420, y: 170, w: 160, h: 6, oneWay: true },
];
const CRATES = [
  { x: 290, y: G - 32, w: 32, h: 32 },
  { x: 678, y: G - 32, w: 32, h: 32 },
];

export default {
  name: 'Laboratorio',
  tint: 'rgba(120,220,255,0.08)', // luz ambiente del escenario
  layers: [
    {
      parallax: 0,
      paint(ctx, w, H) {
        bands(ctx, 0, 0, w, H, ['#11161f', '#141a24', '#18202c', '#1c2634', '#202c3c']);
      },
    },
    {
      parallax: 0.3,
      paint(ctx, w, H, rnd) {
        for (let x = 0; x < w; x += 60) {
          ctx.fillStyle = '#232f40';
          ctx.fillRect(x + 2, 70, 56, 230);
          ctx.fillStyle = '#1a2330';
          ctx.fillRect(x + 2, 180, 56, 1);
          ctx.fillRect(x + 57, 70, 1, 230);
          if (rnd() < 0.45) {
            ctx.fillStyle = '#0c1118';
            ctx.fillRect(x + 10, 100, 40, 28);
            ctx.fillStyle = rnd() < 0.5 ? '#3fe0ff' : '#5dff9a';
            ctx.fillRect(x + 12, 102, 36, 24);
            ctx.fillStyle = '#0c1118';
            for (let k = 0; k < 4; k++) ctx.fillRect(x + 14, 106 + k * 5, 10 + Math.round(rnd() * 20), 1);
          }
        }
        ctx.fillStyle = '#3a4a5c';
        ctx.fillRect(0, 210, w, 5);
        ctx.fillRect(0, 222, w, 3);
        ctx.fillStyle = '#56687c';
        ctx.fillRect(0, 210, w, 1);
      },
    },
    {
      parallax: 0.7,
      paint(ctx, w, H, rnd, Gy) {
        for (let x = 40; x < w; x += 160 + rnd() * 60) {
          // tubo de vidrio con líquido
          ctx.fillStyle = '#2e3742';
          ctx.fillRect(x - 4, Gy - 130, 36, 10);
          ctx.fillRect(x - 4, Gy - 12, 36, 12);
          ctx.fillStyle = 'rgba(160,220,255,0.18)';
          ctx.fillRect(x, Gy - 120, 28, 108);
          ctx.fillStyle = '#2fb872';
          ctx.fillRect(x, Gy - 80, 28, 68);
          ctx.fillStyle = '#5dff9a';
          ctx.fillRect(x, Gy - 80, 28, 2);
          for (let k = 0; k < 6; k++) pxCircle(ctx, x + 4 + rnd() * 20, Gy - 20 - rnd() * 55, 1, '#c8ffe0');
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.fillRect(x + 3, Gy - 118, 2, 104);
        }
      },
    },
    {
      parallax: 1,
      paint(ctx, w, H, rnd, Gy) {
        ctx.fillStyle = '#3a4552';
        ctx.fillRect(0, Gy, w, H - Gy);
        ctx.fillStyle = '#2a323d';
        for (let x = 0; x < w; x += 6) ctx.fillRect(x, Gy + 6, 2, H - Gy - 6);
        for (let x = 0; x < w; x += 16) {
          ctx.fillStyle = (x / 16) % 2 ? '#1a1a1a' : '#f2c230';
          ctx.fillRect(x, Gy, 16, 4);
        }
      },
    },
  ],
  geometry: [...baseGeometry(), ...CATWALKS, ...CRATES],
  palette: { block: '#4a5666', blockTop: '#6a7a8c', blockDark: '#2e3742', plat: '#2e3742', platTop: '#8fa3b8' },
  paintGeometry(ctx, rnd) {
    this.paintCeiling(ctx, rnd);
    this.paintPieces(ctx, rnd);
  },
  paintCeiling(ctx) {
    const W = ctx.canvas.width;
    ctx.fillStyle = '#3a4552';
    ctx.fillRect(0, 40, W, 24);
    ctx.fillStyle = '#56687c';
    ctx.fillRect(0, 40, W, 3);
    ctx.fillStyle = '#2a323d';
    ctx.fillRect(0, 60, W, 4);
    for (let x = 20; x < W; x += 80) {
      ctx.fillStyle = '#bff4ff';
      ctx.fillRect(x, 62, 26, 2);
      ctx.globalAlpha = 0.12;
      pxCircle(ctx, x + 13, 72, 12, '#bff4ff');
      ctx.globalAlpha = 1;
    }
  },
  paintPieces(ctx) {
    for (const c of CATWALKS) {
      ctx.fillStyle = '#2e3742';
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.fillStyle = '#8fa3b8';
      ctx.fillRect(c.x, c.y, c.w, 1);
      ctx.fillStyle = '#56687c';
      ctx.fillRect(c.x, c.y - 10, c.w, 1);
      for (let x = c.x; x < c.x + c.w; x += 10) ctx.fillRect(x, c.y - 10, 1, 10);
      ctx.fillStyle = '#2e3742';
      ctx.fillRect(c.x + 6, 64, 1, c.y - 64);
      ctx.fillRect(c.x + c.w - 7, 64, 1, c.y - 64);
    }
    for (const k of CRATES) {
      ctx.fillStyle = '#8a6a3a';
      ctx.fillRect(k.x, k.y, k.w, k.h);
      ctx.fillStyle = '#5a4424';
      ctx.fillRect(k.x, k.y, k.w, 2);
      ctx.fillRect(k.x, k.y + k.h - 2, k.w, 2);
      ctx.fillRect(k.x, k.y, 2, k.h);
      ctx.fillRect(k.x + k.w - 2, k.y, 2, k.h);
      for (let i = 0; i < k.w; i++) ctx.fillRect(k.x + i, k.y + Math.round((i * k.h) / k.w), 1, 2);
    }
  },
};
