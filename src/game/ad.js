// PROPAGANDA: un cartel en el menú que invita a jugar otro juego.
// Al tocarlo se abre el link en otra pestaña. (Para cambiar el link o el texto, editá acá.)
import { CONFIG } from '../config.js';
import { pxRect, pxText } from '../render/pixel.js';
import { glow } from '../render/light.js';

export const AD_URL = 'https://observed-sized-hospitals-layout.trycloudflare.com';
export const AD_TITLE = '¡PROBA ESTE JUEGO NUEVO!';
export const AD_LINES = ['¡GRATIS Y EN EL NAVEGADOR!', 'TOCA ACA PARA JUGAR'];

export const AD_RECT = { x: 18, y: 280, w: CONFIG.WIDTH - 36, h: 42 };

export function openAd() {
  try {
    const w = window.open(AD_URL, '_blank', 'noopener');
    if (!w) location.href = AD_URL; // si el navegador bloquea pestañas nuevas
  } catch (e) {
    location.href = AD_URL;
  }
}

export function drawAd(ctx, time) {
  const r = AD_RECT;
  const pulse = 0.5 + Math.sin(time * 4) * 0.5;
  // marco brillante que cambia de color
  const hue = Math.floor((time * 60) % 360);
  pxRect(ctx, r.x - 1, r.y - 1, r.w + 2, r.h + 2, `hsl(${hue},90%,60%)`);
  pxRect(ctx, r.x, r.y, r.w, r.h, '#1a0f2e');
  pxRect(ctx, r.x + 1, r.y + 1, r.w - 2, 3, '#ff4fd8');
  // cartelito "PUBLICIDAD"
  pxRect(ctx, r.x + 4, r.y + 6, 86, 11, '#ffd84a');
  pxText(ctx, 'PUBLICIDAD', r.x + 47, r.y + 8, '#1a0f2e', 'center', 8, null);
  // estrellita que salta
  const sx = r.x + 47;
  const sy = r.y + 30 + Math.round(Math.sin(time * 6) * 2);
  glow(ctx, sx, sy, 14, '#ffd84a', 0.4 + pulse * 0.3);
  pxRect(ctx, sx - 1, sy - 5, 3, 11, '#ffd84a');
  pxRect(ctx, sx - 5, sy - 1, 11, 3, '#ffd84a');
  pxRect(ctx, sx, sy, 1, 1, '#ffffff');
  // textos
  const cx = r.x + r.w / 2 + 30;
  pxText(ctx, AD_TITLE, cx, r.y + 8, pulse > 0.5 ? '#ffffff' : '#ffd84a', 'center', 8);
  const line = AD_LINES[Math.floor(time / 2) % AD_LINES.length];
  pxText(ctx, line, cx, r.y + 22, '#5dff9a', 'center', 8, null);
  // flechita "tocá"
  const ax = r.x + r.w - 22 + Math.round(Math.sin(time * 8) * 3);
  pxText(ctx, '>>', ax, r.y + 16, '#ff4fd8', 'center', 8, null);
}
