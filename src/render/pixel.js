// Primitivas de dibujo "pixel perfect": todo se pinta con fillRect en coordenadas
// enteras, sin antialiasing, para que el stickman procedural también sea pixel art.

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

// Texto con sombra (fuente monoespaciada chica, queda "pixelada" al escalar).
export function pxText(ctx, text, x, y, color = '#fff', align = 'left', size = 8) {
  ctx.font = `bold ${size}px monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillText(text, Math.round(x) + 1, Math.round(y) + 1);
  ctx.fillStyle = color;
  ctx.fillText(text, Math.round(x), Math.round(y));
}
