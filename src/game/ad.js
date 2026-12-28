// PROPAGANDA de WAR ONLINE:
//  - un cartel en el menú (sin la palabra "publicidad")
//  - cada 3 rondas de VERSUS, una propaganda a pantalla completa con la foto;
//    a los 5 segundos aparece una X arriba para volver.
// Al tocar la propaganda se abre el juego en otra pestaña. (El link y los textos se cambian acá.)
import { CONFIG } from '../config.js';
import { pxRect, pxText } from '../render/pixel.js';

export const AD_URL = 'https://observed-sized-hospitals-layout.trycloudflare.com';
export const AD_NAME = 'WAR ONLINE';
export const AD_TITLE = `¡PROBA ${AD_NAME}!`;
export const AD_LINES = ['¡GRATIS Y EN EL NAVEGADOR!', 'TOCA ACA PARA JUGAR'];
export const AD_EVERY_ROUNDS = 3; // cada cuántas rondas de versus sale la propaganda
export const AD_CLOSE_AFTER = 5;  // segundos hasta que aparece la X

export const AD_RECT = { x: 18, y: 280, w: CONFIG.WIDTH - 36, h: 42 };
export const AD_CLOSE = { x: CONFIG.WIDTH - 34, y: 8, w: 26, h: 26 };

// la foto (se carga una vez)
const img = typeof Image !== 'undefined' ? new Image() : null;
if (img) img.src = 'assets/ad/war.jpg';
const ready = () => img && img.complete && img.naturalWidth > 0;

export function openAd() {
  try {
    const w = window.open(AD_URL, '_blank', 'noopener');
    if (!w) location.href = AD_URL; // si el navegador bloquea pestañas nuevas
  } catch (e) {
    location.href = AD_URL;
  }
}

// dibuja la foto recortada para llenar el rectángulo (como "cover")
function drawCover(ctx, x, y, w, h) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const s = Math.max(w / iw, h / ih);
  const sw = w / s;
  const sh = h / s;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
  ctx.restore();
}

// ---- cartel en el menú
// cuando hay sala en línea, la propaganda se achica a la derecha para no tapar el código
export const AD_RECT_SMALL = { x: CONFIG.WIDTH - 226, y: 280, w: 208, h: 42 };

export function drawAd(ctx, time, r = AD_RECT) {
  const small = r.w < 300;
  const pulse = 0.5 + Math.sin(time * 4) * 0.5;
  const hue = Math.floor((time * 60) % 360);
  pxRect(ctx, r.x - 1, r.y - 1, r.w + 2, r.h + 2, `hsl(${hue},90%,60%)`);
  pxRect(ctx, r.x, r.y, r.w, r.h, '#1a0f0a');
  // la foto a la izquierda
  const pw = small ? 58 : 120;
  if (ready()) drawCover(ctx, r.x, r.y, pw, r.h);
  else pxRect(ctx, r.x, r.y, pw, r.h, '#c85a00');
  pxRect(ctx, r.x + pw, r.y, 2, r.h, '#ffb02e');
  const cx = r.x + pw + (r.w - pw) / 2;
  pxText(ctx, small ? AD_NAME : AD_TITLE, cx - (small ? 6 : 0), r.y + 9, pulse > 0.5 ? '#ffffff' : '#ffd84a', 'center', 8);
  const line = small ? '¡PROBALO!' : AD_LINES[Math.floor(time / 2) % AD_LINES.length];
  pxText(ctx, line, cx - (small ? 6 : 0), r.y + 25, '#ffb02e', 'center', 8, null);
  const ax = r.x + r.w - 18 + Math.round(Math.sin(time * 8) * 3);
  pxText(ctx, '>>', ax, r.y + 17, '#ff7a3a', 'center', 8, null);
}

// ---- propaganda a pantalla completa. t = segundos que lleva abierta
export function drawFullAd(ctx, t, time) {
  const W = CONFIG.WIDTH;
  const H = CONFIG.HEIGHT;
  pxRect(ctx, 0, 0, W, H, '#000000');
  if (ready()) drawCover(ctx, 0, 0, W, H);
  // franjas oscuras para que se lea el texto
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, W, 44);
  ctx.fillRect(0, H - 70, W, 70);
  const pulse = 0.5 + Math.sin(time * 5) * 0.5;
  pxText(ctx, AD_TITLE, W / 2, 12, pulse > 0.5 ? '#ffffff' : '#ffd84a', 'center', 16, '#7a1a10');
  pxText(ctx, AD_NAME, W / 2, H - 62, '#ffd84a', 'center', 24, '#7a1a10');
  pxText(ctx, 'TOCA LA PANTALLA PARA JUGAR', W / 2, H - 24, '#ffffff', 'center', 8);
  // la X (o la cuenta regresiva)
  const c = AD_CLOSE;
  if (t >= AD_CLOSE_AFTER) {
    pxRect(ctx, c.x, c.y, c.w, c.h, '#ffffff');
    pxRect(ctx, c.x + 2, c.y + 2, c.w - 4, c.h - 4, '#c8202a');
    pxText(ctx, 'X', c.x + c.w / 2 + 1, c.y + 5, '#ffffff', 'center', 16, null);
  } else {
    pxText(ctx, String(Math.ceil(AD_CLOSE_AFTER - t)), c.x + c.w / 2, c.y + 9, '#cccccc', 'center', 8, null);
  }
}
