import { bands, ridge, blob, canopy, tree, cloud } from '../render/paint.js';
import { pxCircle } from '../render/pixel.js';

// Escenario: bosque de día junto a un lago.
// Cada capa tiene un "parallax" (0 = fija, 1 = se mueve con el suelo, >1 = primer plano).
const LEAVES = { dark: '#24492f', base: '#356a3f', light: '#4f8c47', highlight: '#76b35a' };
const LEAVES_FAR = { dark: '#3c6a55', base: '#4c7d60', light: '#62946b', highlight: null };
const BARK = { dark: '#3a271b', base: '#5a3e29', light: '#7d5b3c' };

export default {
  name: 'Bosque',
  layers: [
    {
      parallax: 0,
      paint(ctx, w, H) {
        bands(ctx, 0, 0, w, 250, ['#3a7fd0', '#4890d9', '#56a0e1', '#67aee7', '#7abbec', '#8ec8f0', '#a4d4f3', '#bce0f5', '#d2eaf6']);
        ctx.fillStyle = '#d2eaf6';
        ctx.fillRect(0, 250, w, H - 250);
        pxCircle(ctx, 520, 56, 34, '#c8e6f6');
        pxCircle(ctx, 520, 56, 25, '#e2f2f9');
        pxCircle(ctx, 520, 56, 16, '#fff9e6');
      },
    },
    {
      parallax: 0.05, scroll: 5, loopWidth: 1280,
      paint(ctx, w, H, rnd) {
        for (let i = 0; i < 9; i++) cloud(ctx, 20 + i * 140 + rnd() * 60, 40 + rnd() * 110, 40 + rnd() * 70, rnd);
      },
    },
    {
      parallax: 0.15,
      paint(ctx, w, H, rnd) {
        ridge(ctx, w, H, 205, 70, '#a6c6d8', rnd, '#c2dbe8');
        ridge(ctx, w, H, 235, 40, '#86aebd', rnd, '#9fc2cd');
        // lago
        ctx.fillStyle = '#6fadd0';
        ctx.fillRect(0, 248, w, 30);
        ctx.fillStyle = '#a5d5ec';
        for (let i = 0; i < 70; i++) ctx.fillRect(Math.round(rnd() * w), 250 + Math.round(rnd() * 24), 3 + Math.round(rnd() * 10), 1);
      },
    },
    {
      parallax: 0.4,
      paint(ctx, w, H, rnd) {
        ctx.fillStyle = LEAVES_FAR.dark;
        ctx.fillRect(0, 280, w, H - 280);
        for (let x = -10; x < w + 10; x += 12 + rnd() * 8) blob(ctx, x, 272 + rnd() * 10, 10 + rnd() * 8, LEAVES_FAR);
      },
    },
    {
      parallax: 0.7,
      paint(ctx, w, H, rnd, G) {
        for (let x = 30; x < w; x += 110 + rnd() * 90) tree(ctx, x, G - 6, 150 + rnd() * 60, LEAVES, BARK, rnd);
        for (let x = 0; x < w; x += 16 + rnd() * 14) blob(ctx, x, G - 8, 8 + rnd() * 6, LEAVES);
      },
    },
    {
      parallax: 1,
      paint(ctx, w, H, rnd, G) {
        // árboles grandes en los bordes del escenario
        tree(ctx, 40, G, 300, LEAVES, BARK, rnd);
        tree(ctx, w - 40, G, 300, LEAVES, BARK, rnd);
        // pasto
        ctx.fillStyle = '#5fa63f';
        ctx.fillRect(0, G - 3, w, H - G + 3);
        ctx.fillStyle = '#4c8f35';
        for (let y = G + 8; y < H; y += 7) ctx.fillRect(0, y, w, 1);
        // tierra del área de pelea
        const L = 110;
        const R = w - 110;
        ctx.fillStyle = '#c49c66';
        for (let y = G - 1; y < H; y++) {
          const spread = (y - G) * 1.4;
          ctx.fillRect(Math.round(L - spread + Math.sin(y) * 3), y, Math.round(R - L + spread * 2), 1);
        }
        ctx.fillStyle = '#d9b681';
        ctx.fillRect(L, G - 1, R - L, 2);
        for (let i = 0; i < 260; i++) {
          ctx.fillStyle = rnd() < 0.5 ? '#a8804f' : '#dcbb88';
          ctx.fillRect(Math.round(L + rnd() * (R - L)), Math.round(G + 2 + rnd() * (H - G - 2)), rnd() < 0.2 ? 2 : 1, 1);
        }
        // matas de pasto en el borde
        for (let x = 0; x < w; x += 2) {
          if (x > L + 10 && x < R - 10 && rnd() < 0.85) continue;
          const h = 2 + Math.round(rnd() * 4);
          ctx.fillStyle = rnd() < 0.5 ? '#7cc04f' : '#4c8f35';
          ctx.fillRect(x, G - 2 - h, 1, h);
        }
        // florcitas
        for (let i = 0; i < 40; i++) {
          const x = rnd() < 0.5 ? rnd() * L : R + rnd() * (w - R);
          ctx.fillStyle = ['#ffffff', '#ffd84a', '#ff8fa3'][i % 3];
          ctx.fillRect(Math.round(x), Math.round(G + 2 + rnd() * 30), 2, 2);
        }
      },
    },
    {
      parallax: 1.15, front: true,
      paint(ctx, w, H, rnd) {
        for (let x = 0; x < w; x += 2) {
          const edge = x < 120 || x > w - 120;
          if (!edge && rnd() < 0.93) continue;
          const h = 3 + Math.round(rnd() * (edge ? 14 : 6));
          ctx.fillStyle = rnd() < 0.5 ? '#2f6b26' : '#3f8030';
          ctx.fillRect(x, H - h, 2, h);
        }
      },
    },
  ],
};
