// Primitivas de dibujo "pixel perfect": todo se pinta con fillRect en coordenadas
// enteras, sin antialiasing, para que lo procedural también sea pixel art.

export const FONT = '"Press Start 2P", monospace';

export function pxRect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

export function pxLine(ctx, x0, y0, x1, y1, w, color) {
  ctx.fillStyle = color;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
  const o = Math.floor(w / 2);
  for (let i = 0; i <= n; i++) {
    ctx.fillRect(Math.round(x0 + (dx * i) / n) - o, Math.round(y0 + (dy * i) / n) - o, w, w);
  }
}

export function pxCircle(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  cx = Math.round(cx);
  cy = Math.round(cy);
  r = Math.round(r);
  for (let y = -r; y <= r; y++) {
    const hw = Math.floor(Math.sqrt(r * r - y * y) + 0.3);
    ctx.fillRect(cx - hw, cy + y, hw * 2 + 1, 1);
  }
}

export function pxRing(ctx, cx, cy, rx, ry, color, w = 1) {
  ctx.fillStyle = color;
  const steps = Math.max(12, Math.ceil((rx + ry) * 4));
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    ctx.fillRect(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), w, w);
  }
}

// Texto pixel (fuente "Press Start 2P"; usar tamaños múltiplos de 8 para que quede nítido).
export function pxText(ctx, text, x, y, color = '#fff', align = 'left', size = 8, shadow = '#000') {
  text = String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // la fuente pixel no tiene tildes
  ctx.font = `${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  if (shadow) {
    ctx.fillStyle = shadow;
    const o = Math.max(1, size / 8);
    ctx.fillText(text, Math.round(x) + o, Math.round(y) + o);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, Math.round(x), Math.round(y));
}
