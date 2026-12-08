import { CONFIG } from '../config.js';

// Geometría común a todos los escenarios: suelo, paredes laterales y techo.
// (el techo está debajo del HUD y permite caminar "de cabeza")
export const CEILING_Y = 64;

export function baseGeometry() {
  const G = CONFIG.GROUND_Y;
  const W = CONFIG.WORLD_WIDTH;
  return [
    { x: -40, y: G, w: W + 80, h: 80, base: true },                          // suelo
    { x: -60, y: 0, w: 60 + CONFIG.STAGE_LEFT, h: CONFIG.HEIGHT, base: true }, // pared izquierda
    { x: CONFIG.STAGE_RIGHT, y: 0, w: 60 + W - CONFIG.STAGE_RIGHT, h: CONFIG.HEIGHT, base: true }, // pared derecha
    { x: -40, y: 0, w: W + 80, h: CEILING_Y, base: true },                    // techo
  ];
}

// Dibuja bloques y plataformas genéricos (para los mapas creados por el jugador),
// con los colores del fondo elegido.
export function drawPieces(ctx, pieces, pal) {
  for (const p of pieces) {
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    if (p.type === 'spikes') {
      // espinas metálicas
      for (let sx = x; sx < x + p.w; sx += 8) {
        for (let r = 0; r < p.h; r++) {
          const half = Math.round(((p.h - r) / p.h) * 4);
          ctx.fillStyle = r < 2 ? '#e8ecf2' : r < p.h / 2 ? '#aab2be' : '#6a7280';
          ctx.fillRect(sx + 4 - half, y + r, half * 2, 1);
        }
      }
      ctx.fillStyle = '#3a404a';
      ctx.fillRect(x, y + p.h - 2, p.w, 2);
      continue;
    }
    if (p.type === 'bounce') {
      // rebote: resorte con almohadilla roja
      ctx.fillStyle = '#3a404a';
      ctx.fillRect(x, y + p.h - 3, p.w, 3);
      ctx.fillStyle = '#c9ced8';
      for (let k = 0; k < 3; k++) ctx.fillRect(x + 4 + k * 2, y + 4 + k * 2, p.w - 8 - k * 4, 1);
      ctx.fillStyle = '#e0322a';
      ctx.fillRect(x, y, p.w, 4);
      ctx.fillStyle = '#ff7a6a';
      ctx.fillRect(x, y, p.w, 1);
      ctx.fillStyle = '#ffd84a';
      ctx.fillRect(x + p.w / 2 - 3, y + 1, 6, 2);
      continue;
    }
    if (p.oneWay) {
      ctx.fillStyle = pal.plat;
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = pal.platTop;
      ctx.fillRect(x, y, p.w, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(x, y + p.h - 1, p.w, 1);
      for (let k = x + 16; k < x + p.w; k += 18) ctx.fillRect(k, y + 2, 1, p.h - 3);
    } else {
      ctx.fillStyle = pal.block;
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = pal.blockTop;
      ctx.fillRect(x, y, p.w, 3);
      ctx.fillStyle = pal.blockDark;
      ctx.fillRect(x, y + p.h - 4, p.w, 4);
      ctx.fillRect(x + p.w - 3, y + 3, 3, p.h - 3);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      for (let k = 0; k < (p.w * p.h) / 120; k++) {
        ctx.fillRect(x + 3 + ((k * 37) % Math.max(1, p.w - 6)), y + 5 + ((k * 23) % Math.max(1, p.h - 10)), 2, 1);
      }
    }
  }
}
