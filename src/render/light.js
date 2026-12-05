// ILUMINACIÓN: brillos suaves (luz), viñeta y luz ambiente. Le da un look más realista
// a las explosiones, rayos, disparos y al escenario.

// brillo circular que "suma luz" (modo lighter)
export function glow(ctx, x, y, r, color, alpha = 0.6) {
  if (r <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// brillo a lo largo de una línea (láser)
export function glowLine(ctx, x0, y0, x1, y1, width, color, alpha = 0.5) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (const [w, a] of [[width * 3, 0.25], [width * 1.8, 0.45], [width, 0.8]]) {
    ctx.globalAlpha = alpha * a;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
  ctx.restore();
}

// sombra suave y redonda bajo un personaje
export function softShadow(ctx, x, y, w, alpha = 0.35) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.25);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w);
  g.addColorStop(0, `rgba(0,0,0,${alpha})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-w, -w, w * 2, w * 2);
  ctx.restore();
}

// luz ambiente + viñeta sobre toda la escena (W x H en coordenadas del juego)
export function atmosphere(ctx, W, H, tint = 'rgba(255,240,210,0.07)') {
  ctx.save();
  // luz desde arriba, un poco más oscuro abajo
  const top = ctx.createLinearGradient(0, 0, 0, H);
  top.addColorStop(0, tint);
  top.addColorStop(0.55, 'rgba(0,0,0,0)');
  top.addColorStop(1, 'rgba(10,10,30,0.14)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, W, H);
  // viñeta (bordes más oscuros)
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
