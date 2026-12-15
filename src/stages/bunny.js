import { CONFIG } from '../config.js';
import { baseGeometry } from './geometry.js';
import { drawCarrot } from '../render/bunny.js';

// ESCENARIO DEL CONEJO GIGANTE (Eutanasio): todo negro, fuego abajo y zanahorias
// que caen al fuego. No hay nada más: solo el piso.
export function bunnyStageDef() {
  return {
    name: 'FUEGO DEL CONEJO',
    bunny: true,
    tint: 'rgba(255,60,20,0.06)',
    geometry: baseGeometry(),
    layers: [
      {
        parallax: 0,
        paint(ctx, w, h) {
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, w, h);
          // resplandor rojo del fuego desde abajo
          const g = ctx.createLinearGradient(0, h * 0.35, 0, h);
          g.addColorStop(0, 'rgba(120,10,0,0)');
          g.addColorStop(1, 'rgba(200,40,0,0.55)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        },
      },
      {
        parallax: 1,
        paint(ctx, w, h, rnd, G) {
          // el piso: piedra oscura con brasas
          ctx.fillStyle = '#1a0d0a';
          ctx.fillRect(0, G, w, h - G);
          ctx.fillStyle = '#3a1a10';
          ctx.fillRect(0, G, w, 2);
          for (let i = 0; i < w / 6; i++) {
            const x = Math.floor(rnd() * w);
            const y = G + 3 + Math.floor(rnd() * (h - G - 4));
            ctx.fillStyle = rnd() < 0.3 ? '#ff5a1a' : '#2a140e';
            ctx.fillRect(x, y, 2, 1);
          }
        },
      },
    ],
    // fuego y zanahorias (se dibujan cada cuadro, detrás de los luchadores)
    animate(ctx, camX, time) {
      const W = CONFIG.WIDTH;
      const G = CONFIG.GROUND_Y;
      const base = G - 6;
      const off = camX * 0.5;
      // llamas
      for (let i = -1; i < W / 10 + 2; i++) {
        const wx = i * 10 - (off % 10);
        const seed = Math.floor((off + wx) / 10);
        const hgt = 34 + Math.sin(time * 7 + seed * 1.7) * 12 + ((seed * 37) % 17);
        const cols = ['#7a0a00', '#d82a00', '#ff7a10', '#ffd84a'];
        cols.forEach((c, k) => {
          const hh = hgt * (1 - k * 0.24);
          const ww = 12 - k * 2.5;
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.moveTo(wx - ww / 2, base);
          ctx.quadraticCurveTo(wx + Math.sin(time * 9 + seed) * 4, base - hh * 0.6, wx + Math.sin(time * 5 + seed) * 3, base - hh);
          ctx.quadraticCurveTo(wx + ww / 2, base - hh * 0.4, wx + ww / 2, base);
          ctx.fill();
        });
      }
      // chispas
      for (let i = 0; i < 24; i++) {
        const k = (time * 0.6 + i * 0.137) % 1;
        const x = ((i * 97 - off) % W + W) % W + Math.sin(time * 3 + i) * 6;
        ctx.fillStyle = i % 2 ? '#ffb02e' : '#ff5a1a';
        ctx.fillRect(Math.round(x), Math.round(base - 20 - k * 200), 2, 2);
      }
      // zanahorias que caen al fuego y se queman
      for (let i = 0; i < 9; i++) {
        const period = 2.2 + (i % 3) * 0.5;
        const k = ((time + i * 0.71) % period) / period;
        const x = ((i * 151 + 40 - camX * 0.3) % (W + 40) + W + 40) % (W + 40) - 20;
        const y = 40 + k * (base - 30);
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y));
        ctx.rotate(Math.PI / 2 + Math.sin(time * 3 + i) * 0.3); // cae de punta
        drawCarrot(ctx, 0, 0, 1, 1.2, false);
        ctx.restore();
        if (k > 0.92) {
          ctx.fillStyle = '#ffd84a';
          ctx.fillRect(Math.round(x - 6), Math.round(base - 14), 12, 4);
        }
      }
    },
  };
}
