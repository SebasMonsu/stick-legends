import { pxCircle } from './pixel.js';

// Pinceles para pintar escenarios procedurales en pixel art.

export function rng(seed) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// Degradé vertical por bandas, con "dithering" (tablero de ajedrez) entre bandas.
export function bands(ctx, x, y, w, h, colors) {
  const bh = h / colors.length;
  colors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, Math.round(y + i * bh), w, Math.ceil(bh) + 1);
  });
  for (let i = 1; i < colors.length; i++) {
    const y0 = Math.round(y + i * bh);
    ctx.fillStyle = colors[i];
    for (let yy = y0 - 3; yy < y0; yy++) {
      const step = yy === y0 - 1 ? 2 : 4;
      for (let xx = x + ((yy & 1) ? 1 : 0); xx < x + w; xx += step) ctx.fillRect(xx, yy, 1, 1);
    }
  }
}

// Cordillera / línea de colinas. Devuelve la altura en cada x.
export function ridge(ctx, w, H, baseY, amp, color, rnd, highlight = null) {
  const p = [rnd() * 6, rnd() * 6, rnd() * 6];
  const f = [0.006 + rnd() * 0.004, 0.017 + rnd() * 0.01, 0.05 + rnd() * 0.03];
  const ys = [];
  ctx.fillStyle = color;
  for (let x = 0; x < w; x++) {
    const y = Math.round(baseY - amp * (0.55 * (0.5 + 0.5 * Math.sin(x * f[0] + p[0]))
      + 0.33 * (0.5 + 0.5 * Math.sin(x * f[1] + p[1])) + 0.12 * (0.5 + 0.5 * Math.sin(x * f[2] + p[2]))));
    ys.push(y);
    ctx.fillRect(x, y, 1, H - y);
  }
  if (highlight) {
    ctx.fillStyle = highlight;
    for (let x = 1; x < w; x++) if (ys[x] <= ys[x - 1]) ctx.fillRect(x, ys[x], 1, 2);
  }
  return ys;
}

// "Bola" de follaje con 3 tonos (luz desde arriba a la izquierda).
export function blob(ctx, cx, cy, r, pal) {
  pxCircle(ctx, cx + 1, cy + 2, r, pal.dark);
  pxCircle(ctx, cx, cy, r - 1, pal.base);
  pxCircle(ctx, cx - r * 0.25, cy - r * 0.3, r * 0.55, pal.light);
  if (pal.highlight) pxCircle(ctx, cx - r * 0.35, cy - r * 0.45, r * 0.22, pal.highlight);
  // textura de hojas: pequeños grupos de píxeles claros/oscuros
  for (let i = 0; i < r * 1.6; i++) {
    const h = Math.sin(cx * 12.9898 + cy * 78.233 + i * 37.719) * 43758.5453;
    const f = h - Math.floor(h);
    const g = (f * 7.13) % 1;
    const a = f * Math.PI * 2;
    const d = Math.sqrt(g) * (r - 2);
    const x = Math.round(cx + Math.cos(a) * d);
    const y = Math.round(cy + Math.sin(a) * d);
    const lit = y < cy - r * 0.1 && x < cx + r * 0.2;
    ctx.fillStyle = lit ? (pal.highlight || pal.light) : pal.dark;
    ctx.fillRect(x, y, 2, 1);
    ctx.fillRect(x + (lit ? 1 : 0), y + 1, 1, 1);
  }
  // dithering en el borde entre tonos
  ctx.fillStyle = pal.light;
  const rr = r * 0.7;
  for (let a = 0; a < Math.PI * 2; a += 0.35) {
    const x = Math.round(cx - r * 0.25 + Math.cos(a) * rr);
    const y = Math.round(cy - r * 0.3 + Math.sin(a) * rr);
    if ((x + y) & 1) ctx.fillRect(x, y, 1, 1);
  }
}

export function canopy(ctx, cx, cy, w, h, pal, rnd) {
  const n = Math.max(4, Math.round((w * h) / 420));
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd());
    pts.push({ x: cx + Math.cos(a) * d * w * 0.4, y: cy + Math.sin(a) * d * h * 0.4, r: 9 + rnd() * (w * 0.14) });
  }
  pts.sort((a, b) => b.y - a.y); // de abajo hacia arriba: las de arriba quedan encima
  for (const p of pts) blob(ctx, p.x, p.y, p.r, pal);
}

export function tree(ctx, x, groundY, height, leaves, bark, rnd) {
  const tw = Math.max(4, Math.round(height * 0.07));
  const top = groundY - height * 0.62;
  // tronco con luz y sombra
  ctx.fillStyle = bark.base;
  ctx.fillRect(Math.round(x - tw / 2), Math.round(top), tw, Math.round(groundY - top));
  ctx.fillStyle = bark.dark;
  ctx.fillRect(Math.round(x + tw / 2 - 2), Math.round(top), 2, Math.round(groundY - top));
  ctx.fillStyle = bark.light;
  ctx.fillRect(Math.round(x - tw / 2 + 1), Math.round(top), 1, Math.round(groundY - top));
  for (let y = top + 6; y < groundY - 4; y += 5 + rnd() * 6) {
    ctx.fillStyle = bark.dark;
    ctx.fillRect(Math.round(x - tw / 2 + 1 + rnd() * (tw - 3)), Math.round(y), 1, 3);
  }
  // raíces
  ctx.fillStyle = bark.base;
  ctx.fillRect(Math.round(x - tw / 2 - 2), groundY - 3, tw + 4, 3);
  ctx.fillRect(Math.round(x - tw / 2 - 4), groundY - 1, tw + 8, 1);
  // ramas
  ctx.fillStyle = bark.dark;
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1;
    const by = top + 10 + rnd() * 12;
    for (let k = 0; k < height * 0.18; k++) ctx.fillRect(Math.round(x + s * (tw / 2 + k)), Math.round(by - k * 0.8), 2, 2);
  }
  canopy(ctx, x, top - height * 0.08, height * 0.75, height * 0.55, leaves, rnd);
}

export function cloud(ctx, x, y, w, rnd) {
  const n = Math.max(3, Math.round(w / 11));
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    pts.push({ x: x + t * w, y: y - Math.sin(t * Math.PI) * (6 + rnd() * 6), r: 5 + Math.sin(t * Math.PI) * 7 + rnd() * 3 });
  }
  for (const p of pts) pxCircle(ctx, p.x, p.y + 2, p.r, '#cfe1f1');
  for (const p of pts) pxCircle(ctx, p.x, p.y, p.r, '#f4f9fd');
  for (const p of pts) pxCircle(ctx, p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.45, '#ffffff');
  ctx.fillStyle = '#cfe1f1';
  ctx.fillRect(Math.round(x - 4), Math.round(y + 5), Math.round(w + 8), 3);
}
