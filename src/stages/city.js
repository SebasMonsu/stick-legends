import { bands } from '../render/paint.js';
import { pxCircle } from '../render/pixel.js';
import { CONFIG } from '../config.js';
import { baseGeometry } from './geometry.js';

// Escenario: calle de ciudad al atardecer.
function buildings(ctx, w, base, minH, maxH, palette, windowLit, windowDark, litChance, rnd, detail) {
  let x = -10;
  while (x < w) {
    const bw = 40 + Math.floor(rnd() * 50);
    const bh = minH + Math.floor(rnd() * (maxH - minH));
    const col = palette[Math.floor(rnd() * palette.length)];
    ctx.fillStyle = col;
    ctx.fillRect(x, base - bh, bw, bh);
    if (detail) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x, base - bh, bw, 2);           // cornisa
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(x + bw - 3, base - bh, 3, bh);  // sombra lateral
      if (rnd() < 0.4) {                           // tanque de agua
        ctx.fillStyle = '#2b2236';
        ctx.fillRect(x + 8, base - bh - 10, 12, 8);
        ctx.fillRect(x + 9, base - bh - 2, 1, 2);
        ctx.fillRect(x + 18, base - bh - 2, 1, 2);
      }
      if (rnd() < 0.3) {                           // antena
        ctx.fillStyle = '#2b2236';
        ctx.fillRect(x + bw - 12, base - bh - 18, 1, 18);
      }
    }
    const ww = detail ? 4 : 2;
    const wh = detail ? 6 : 3;
    for (let wy = base - bh + 8; wy < base - 10; wy += wh + 5) {
      for (let wx = x + 5; wx < x + bw - 6; wx += ww + 4) {
        const lit = rnd() < litChance;
        ctx.fillStyle = lit ? windowLit : windowDark;
        ctx.fillRect(wx, wy, ww, wh);
        if (lit && detail) { ctx.fillStyle = '#fff3c9'; ctx.fillRect(wx, wy, 1, 1); }
      }
    }
    x += bw + Math.floor(rnd() * 4);
  }
}

const G = CONFIG.GROUND_Y;
const BALCONIES = [
  { x: 200, y: 244, w: 110, h: 6, oneWay: true },
  { x: 690, y: 244, w: 110, h: 6, oneWay: true },
  { x: 430, y: 176, w: 140, h: 6, oneWay: true },
];
const BLOCKS = [
  { x: 96, y: G - 30, w: 64, h: 30, kind: 'contenedor' },
  { x: 816, y: G - 28, w: 96, h: 28, kind: 'auto' },
];

export default {
  name: 'Ciudad',
  // suelo, paredes, techo (autopista), balcones y obstáculos
  geometry: [...baseGeometry(), ...BALCONIES, ...BLOCKS.map(({ kind, ...r }) => r)],
  palette: { block: '#4a4656', blockTop: '#6e6a78', blockDark: '#2e2b38', plat: '#2b2a35', platTop: '#4c4a5a' },
  paintGeometry(ctx, rnd) {
    this.paintCeiling(ctx, rnd);
    this.paintPieces(ctx, rnd);
  },
  paintCeiling(ctx) {
    const W = ctx.canvas.width;
    // techo: autopista elevada
    ctx.fillStyle = '#56525f';
    ctx.fillRect(0, 40, W, 24);
    ctx.fillStyle = '#6e6a78';
    ctx.fillRect(0, 40, W, 4);
    ctx.fillStyle = '#3d3a46';
    ctx.fillRect(0, 58, W, 6);
    for (let x = 10; x < W; x += 60) {
      ctx.fillStyle = '#3d3a46';
      ctx.fillRect(x, 46, 2, 12);
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(x + 24, 63, 8, 2);
      ctx.globalAlpha = 0.15;
      pxCircle(ctx, x + 28, 70, 9, '#ffe9a8');
      ctx.globalAlpha = 1;
    }
  },
  paintPieces(ctx) {
    // balcones de escalera de incendio
    for (const b of BALCONIES) {
      ctx.fillStyle = '#2b2a35';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = '#4c4a5a';
      ctx.fillRect(b.x, b.y, b.w, 2);
      ctx.fillStyle = '#2b2a35';
      ctx.fillRect(b.x, b.y - 12, b.w, 1);
      for (let x = b.x; x <= b.x + b.w - 1; x += 8) ctx.fillRect(x, b.y - 12, 1, 12);
      ctx.fillRect(b.x + 4, b.y + b.h, 1, 14);
      ctx.fillRect(b.x + b.w - 5, b.y + b.h, 1, 14);
    }
    // contenedor y auto
    for (const r of BLOCKS) {
      if (r.kind === 'contenedor') {
        ctx.fillStyle = '#2f6b4a';
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.fillStyle = '#3f8a60';
        ctx.fillRect(r.x, r.y, r.w, 3);
        ctx.fillStyle = '#244f38';
        for (let x = r.x + 6; x < r.x + r.w; x += 8) ctx.fillRect(x, r.y + 5, 2, r.h - 8);
      } else {
        ctx.fillStyle = '#b8343a';
        ctx.fillRect(r.x, r.y + 10, r.w, r.h - 14);
        ctx.fillRect(r.x + 18, r.y, r.w - 40, 12);
        ctx.fillStyle = '#9fd3ff';
        ctx.fillRect(r.x + 22, r.y + 3, 22, 7);
        ctx.fillRect(r.x + 48, r.y + 3, 6, 7);
        ctx.fillStyle = '#d65a5f';
        ctx.fillRect(r.x, r.y + 10, r.w, 2);
        ctx.fillStyle = '#1c1b22';
        pxCircle(ctx, r.x + 20, r.y + r.h - 3, 5, '#1c1b22');
        pxCircle(ctx, r.x + r.w - 20, r.y + r.h - 3, 5, '#1c1b22');
        pxCircle(ctx, r.x + 20, r.y + r.h - 3, 2, '#8d8698');
        pxCircle(ctx, r.x + r.w - 20, r.y + r.h - 3, 2, '#8d8698');
        ctx.fillStyle = '#ffe9a8';
        ctx.fillRect(r.x + r.w - 3, r.y + 13, 3, 3);
      }
    }
  },
  tint: 'rgba(255,160,120,0.10)', // luz ambiente del escenario
  layers: [
    {
      parallax: 0,
      paint(ctx, w, H, rnd) {
        bands(ctx, 0, 0, w, 260, ['#1d1838', '#291f4c', '#3a285b', '#553164', '#763c66', '#9c4b62', '#c2615b', '#de7f57', '#eea060']);
        ctx.fillStyle = '#eea060';
        ctx.fillRect(0, 260, w, H - 260);
        for (let i = 0; i < 90; i++) {
          ctx.fillStyle = rnd() < 0.3 ? '#ffffff' : 'rgba(255,255,255,0.5)';
          ctx.fillRect(Math.round(rnd() * w), Math.round(rnd() * 100), 1, 1);
        }
        pxCircle(ctx, 430, 232, 26, '#f6b872');
        pxCircle(ctx, 430, 232, 18, '#ffd99a');
      },
    },
    {
      parallax: 0.2,
      paint(ctx, w, H, rnd) {
        buildings(ctx, w, 300, 70, 170, ['#3b2d5a', '#35295a', '#40305e'], '#f7c86a', '#30254d', 0.12, rnd, false);
      },
    },
    {
      parallax: 0.5,
      paint(ctx, w, H, rnd) {
        buildings(ctx, w, 305, 90, 200, ['#5a3d55', '#4d3a5e', '#6b4652', '#4a3550'], '#ffd98a', '#2a2238', 0.4, rnd, true);
      },
    },
    {
      parallax: 0.8,
      paint(ctx, w, H, rnd, G) {
        // frentes de negocios con toldos
        let x = 0;
        const awnings = [['#c94a4a', '#f0e2d0'], ['#3f7fbf', '#e8eef5'], ['#3f9a63', '#eaf2e2'], ['#d6a23c', '#3a2a1c']];
        while (x < w) {
          const bw = 90 + Math.floor(rnd() * 50);
          ctx.fillStyle = rnd() < 0.5 ? '#6e4a4a' : '#5c4a62';
          ctx.fillRect(x, G - 90, bw, 90);
          ctx.fillStyle = '#ffe3a1';
          ctx.fillRect(x + 10, G - 40, bw - 40, 30);    // vidriera iluminada
          ctx.fillStyle = 'rgba(120,70,40,0.35)';
          ctx.fillRect(x + 10, G - 18, bw - 40, 8);
          ctx.fillStyle = '#2e2433';
          ctx.fillRect(x + bw - 24, G - 42, 14, 42);    // puerta
          const [a, b] = awnings[Math.floor(rnd() * awnings.length)];
          for (let i = 0; i < bw - 20; i += 6) {
            ctx.fillStyle = (i / 6) % 2 ? b : a;
            ctx.fillRect(x + 6 + i, G - 52, 6, 8);
            ctx.fillRect(x + 6 + i + 1, G - 44, 4, 2);
          }
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.fillRect(x + bw - 2, G - 90, 2, 90);
          x += bw + 4;
        }
        // faroles
        for (let lx = 60; lx < w; lx += 170) {
          ctx.fillStyle = '#26232e';
          ctx.fillRect(lx, G - 100, 3, 100);
          ctx.fillRect(lx - 6, G - 100, 15, 3);
          ctx.globalAlpha = 0.25;
          pxCircle(ctx, lx + 1, G - 94, 14, '#ffe9a8');
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#fff2c2';
          ctx.fillRect(lx - 3, G - 97, 9, 4);
        }
      },
    },
    {
      parallax: 1,
      paint(ctx, w, H, rnd, G) {
        ctx.fillStyle = '#8d8698';
        ctx.fillRect(0, G - 2, w, 18);
        ctx.fillStyle = '#a9a2b3';
        ctx.fillRect(0, G - 2, w, 2);
        ctx.fillStyle = '#7a7385';
        for (let x = 0; x < w; x += 28) ctx.fillRect(x, G, 1, 14);
        ctx.fillRect(0, G + 7, w, 1);
        ctx.fillStyle = '#6c6577';
        ctx.fillRect(0, G + 16, w, 4);
        ctx.fillStyle = '#3a3846';
        ctx.fillRect(0, G + 20, w, H - G - 20);
        ctx.fillStyle = '#d8b24a';
        for (let x = 0; x < w; x += 40) ctx.fillRect(x, G + 31, 22, 2);
        for (let i = 0; i < 300; i++) {
          ctx.fillStyle = rnd() < 0.5 ? '#45434f' : '#33313d';
          ctx.fillRect(Math.round(rnd() * w), Math.round(G + 21 + rnd() * (H - G - 21)), 1, 1);
        }
      },
    },
  ],
};
