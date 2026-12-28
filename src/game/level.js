// Geometría del escenario: suelo, paredes, techo, plataformas y objetos creados
// durante la pelea (por ejemplo, los dibujos del Ninja del Lápiz).
//   { x, y, w, h }            bloque sólido (se choca por todos los lados)
//   { ..., oneWay: true }     plataforma: solo se pisa desde arriba (abajo+saltar la atraviesa)
import { pxRect } from '../render/pixel.js';

export function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class Level {
  constructor(geometry) {
    // las espinas no son sólidas: lastiman al tocarlas
    this.static = geometry.filter((s) => s.type !== 'spikes' && s.type !== 'lava').map((s) => ({ ...s }));
    this.hazards = geometry.filter((s) => s.type === 'spikes' || s.type === 'lava').map((s) => ({ ...s }));
    this.dynamic = [];
  }

  get solids() {
    return this.dynamic.length ? this.static.concat(this.dynamic) : this.static;
  }

  add(obj) {
    this.dynamic.push(obj);
    return obj;
  }

  remove(obj) {
    this.dynamic = this.dynamic.filter((d) => d !== obj);
  }

  update() {
    for (const d of this.dynamic) d.life--;
    this.dynamic = this.dynamic.filter((d) => d.life > 0);
  }

  // altura del primer piso debajo de (x, y)
  groundBelow(x, y) {
    let best = null;
    for (const s of this.solids) {
      if (x >= s.x && x <= s.x + s.w && s.y >= y - 1 && (best === null || s.y < best)) best = s.y;
    }
    return best;
  }

  // rayo recto (horizontal o vertical) hasta el primer sólido. Devuelve la distancia.
  ray(x, y, dx, dy, maxLen) {
    let best = maxLen;
    for (const s of this.solids) {
      if (s.oneWay) continue;
      if (dy === 0) {
        if (y < s.y || y > s.y + s.h) continue;
        if (dx > 0 && s.x + s.w > x) best = Math.min(best, Math.max(0, s.x - x));
        if (dx < 0 && s.x < x) best = Math.min(best, Math.max(0, x - (s.x + s.w)));
      } else {
        if (x < s.x || x > s.x + s.w) continue;
        if (dy > 0 && s.y + s.h > y) best = Math.min(best, Math.max(0, s.y - y));
        if (dy < 0 && s.y < y) best = Math.min(best, Math.max(0, y - (s.y + s.h)));
      }
    }
    return best;
  }

  // objetos dibujados con lápiz: papel con contorno de grafito y rayado
  drawDynamic(ctx) {
    for (const d of this.dynamic) {
      if (d.kind === 'arco') { drawGoal(ctx, d); continue; }
      ctx.save();
      ctx.globalAlpha = d.life < 60 ? (d.life / 60) * (d.life % 8 < 4 ? 1 : 0.6) : 1;
      const x = Math.round(d.x);
      const y = Math.round(d.y);
      pxRect(ctx, x, y, d.w, d.h, '#f4efe2');
      ctx.fillStyle = '#b9b2a2';
      for (let i = -d.h; i < d.w; i += 4) {
        for (let k = 0; k < d.h; k++) {
          const px = i + k;
          if (px >= 0 && px < d.w && (k % 2 === 0)) ctx.fillRect(x + px, y + k, 1, 1);
        }
      }
      ctx.fillStyle = '#34343c';
      ctx.fillRect(x, y, d.w, 1);
      ctx.fillRect(x, y + d.h - 1, d.w, 1);
      ctx.fillRect(x, y, 1, d.h);
      ctx.fillRect(x + d.w - 1, y, 1, d.h);
      ctx.fillRect(x - 1, y + 2, 1, Math.max(1, d.h - 5)); // trazo "a mano" doble
      if (d.kind === 'casa') {
        // techo, puerta y ventana dibujados a lápiz
        for (let i = 0; i <= d.w / 2; i++) {
          const ry = Math.round(y - (i * 22) / (d.w / 2));
          ctx.fillRect(x + i, ry, 1, 1);
          ctx.fillRect(x + d.w - i, ry, 1, 1);
        }
        ctx.fillStyle = '#c94a4a';
        for (let i = 2; i < d.w / 2; i++) {
          const ry = Math.round(y - (i * 22) / (d.w / 2)) + 1;
          ctx.fillRect(x + i, ry, d.w - i * 2, 1);
        }
        ctx.fillStyle = '#34343c';
        ctx.fillRect(x + 8, y + d.h - 18, 12, 18);
        ctx.fillRect(x + 9, y + d.h - 17, 10, 16);
        ctx.fillStyle = '#8a5a3a';
        ctx.fillRect(x + 9, y + d.h - 17, 10, 16);
        ctx.fillStyle = '#34343c';
        ctx.fillRect(x + 30, y + 8, 14, 12);
        ctx.fillStyle = '#9fd3ff';
        ctx.fillRect(x + 31, y + 9, 12, 10);
        ctx.fillStyle = '#34343c';
        ctx.fillRect(x + 36, y + 9, 1, 10);
        ctx.fillRect(x + 31, y + 14, 12, 1);
      }
      ctx.restore();
    }
  }
}

// Arco de fútbol (Verde Fútbol): palos blancos con red
function drawGoal(ctx, d) {
  ctx.save();
  ctx.globalAlpha = d.life < 40 ? d.life / 40 : 1;
  const x = Math.round(d.x);
  const y = Math.round(d.y);
  const front = d.facing > 0 ? x : x + d.w - 3; // el palo de adelante mira al rival
  const back = d.facing > 0 ? x + d.w - 2 : x;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(x, y, d.w, d.h);
  ctx.fillStyle = '#d8dde6';
  for (let k = 4; k < d.h; k += 5) ctx.fillRect(x, y + k, d.w, 1);
  for (let k = 3; k < d.w; k += 5) ctx.fillRect(x + k, y, 1, d.h);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(front, y, 3, d.h);
  ctx.fillRect(x, y, d.w, 3);
  ctx.fillStyle = '#9aa3b2';
  ctx.fillRect(back, y, 2, d.h);
  ctx.restore();
}
