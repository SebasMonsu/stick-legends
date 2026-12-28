// Accesorios de los PERSONAJES LEGENDARIOS: abrigo largo con capucha, cara blanca
// con una cruz, aura de energía que flamea y partículas que flotan alrededor.
// Usan colors.accent (color del abrigo) y colors.accent2 (color del brillo).
import { shade } from './color.js';

const off = (p, dx, dy) => ({ x: p.x + dx, y: p.y + dy });
const lerpP = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

function poly(ctx, pts, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
  ctx.fill();
}

function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// número pseudo-aleatorio fijo por índice (para que las partículas no salten)
const hash = (i) => {
  const s = Math.sin(i * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

export const LEGEND_ACCESSORIES = {
  // aura de energía (detrás de todo): llamas que suben + brillo
  legendAura: {
    layer: 'back',
    draw({ ctx, sk, T, time, colors, k }) {
      const c = colors.accent2;
      if (!c || c === '#ffffff' && colors.body === '#ffffff') return; // (golpeado: todo blanco)
      const mid = T(lerpP(sk.hip, sk.neck, 0.4));
      const R = 26 * k;
      const g = ctx.createRadialGradient(mid.x, mid.y, 0, mid.x, mid.y, R);
      g.addColorStop(0, rgba(c, 0.38));
      g.addColorStop(0.5, rgba(c, 0.16));
      g.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = g;
      ctx.fillRect(mid.x - R, mid.y - R, R * 2, R * 2);
      // llamas de energía alrededor del cuerpo
      const base = [sk.footF, sk.kneeB, sk.hip, sk.shoulder, sk.footB, sk.kneeF];
      for (let i = 0; i < 9; i++) {
        const b = base[i % base.length];
        const side = i % 2 ? 1 : -1;
        const ph = time * (2.2 + hash(i) * 1.5) + i * 1.7;
        const h = 9 + hash(i + 3) * 10 + Math.sin(ph) * 3;
        const x0 = b.x + side * (3 + hash(i + 7) * 4);
        const p0 = T({ x: x0 - 1.6, y: b.y });
        const p1 = T({ x: x0 + 1.6, y: b.y });
        const tip = T({ x: x0 + side * 3 + Math.sin(ph * 1.3) * 3, y: b.y - h });
        const cp = T({ x: x0 + side * 4, y: b.y - h * 0.5 });
        ctx.fillStyle = rgba(c, 0.32 + 0.15 * Math.sin(ph));
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(cp.x, cp.y, tip.x, tip.y);
        ctx.quadraticCurveTo(cp.x, cp.y, p1.x, p1.y);
        ctx.closePath();
        ctx.fill();
      }
      // partículas que flotan y suben
      for (let i = 0; i < 10; i++) {
        const t = (time * (0.5 + hash(i) * 0.6) + hash(i + 11)) % 1;
        const px = (hash(i + 5) - 0.5) * 34;
        const p = T({ x: px + Math.sin(time * 3 + i) * 2, y: -4 - t * 40 });
        const r = Math.max(1, (1 - t) * 1.6 * k * 0.6);
        ctx.fillStyle = rgba(i % 3 ? c : '#ffffff', 0.85 * (1 - t));
        ctx.fillRect(p.x - r / 2, p.y - r / 2, r, r);
      }
    },
  },

  // abrigo largo que flamea por detrás (con bordes rotos)
  legendCloak: {
    layer: 'back',
    draw({ ctx, sk, T, time, colors, vx }) {
      const flow = Math.min(10, Math.abs(vx) / 30);
      const wave = (i) => Math.sin(time * 6 + i * 1.3) * 1.6;
      const top = off(sk.neck, -1, 0);
      const pts = [T(off(top, 1.5, 0)), T(off(sk.shoulder, -2.5, 2))];
      const hemY = Math.max(sk.footF.y, sk.footB.y) - 1.5;
      const n = 6;
      for (let i = 0; i <= n; i++) {
        const q = i / n;
        const x = sk.hip.x - 4 - q * (6 + flow);
        const y = hemY - q * (2 + flow * 0.8) + wave(i) + (i % 2 ? -2.5 : 0);
        pts.push(T({ x, y }));
      }
      pts.push(T(off(sk.hip, 2, 3)));
      poly(ctx, pts, colors.body === '#ffffff' ? '#ffffff' : shade(colors.accent, -0.35));
      // forro brillante
      ctx.strokeStyle = rgba(colors.accent2 || '#ffffff', 0.7);
      ctx.lineWidth = Math.max(1, ctx.lineWidth);
      ctx.beginPath();
      pts.slice(2, 2 + n + 1).forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
    },
  },

  // frente del abrigo: sobre el torso y hasta las rodillas, con ribete brillante
  legendCoat: {
    layer: 'mid',
    draw({ ctx, sk, T, time, colors, k }) {
      const col = colors.body === '#ffffff' ? '#ffffff' : colors.accent;
      const kneeX = (sk.kneeF.x + sk.kneeB.x) / 2;
      const kneeY = Math.max(sk.kneeF.y, sk.kneeB.y) + 3;
      const sw = Math.sin(time * 5) * 0.8;
      const pts = [
        T(off(sk.neck, 2.2, -0.5)),
        T(off(sk.shoulder, 3, 2)),
        T(off(sk.hip, 3.4, 0)),
        T({ x: Math.max(sk.kneeF.x, sk.kneeB.x) + 3 + sw, y: kneeY }),
        T({ x: kneeX - 1, y: kneeY + 2 }),
        T({ x: Math.min(sk.kneeF.x, sk.kneeB.x) - 4 - sw, y: kneeY - 1 }),
        T(off(sk.hip, -3.6, 0)),
        T(off(sk.shoulder, -3, 2)),
        T(off(sk.neck, -2.4, -0.5)),
      ];
      poly(ctx, pts, col);
      // sombra del costado
      poly(ctx, [pts[6], pts[7], pts[8], T(off(sk.neck, -0.8, 1)), T(off(sk.hip, -1.5, 0))], shade(col, -0.25));
      // ribete brillante en el borde de adelante y abajo
      const g = colors.accent2 || '#ffffff';
      ctx.strokeStyle = rgba(g, 0.9);
      ctx.lineWidth = Math.max(1, 0.55 * k);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (const p of pts.slice(1, 6)) ctx.lineTo(p.x, p.y);
      ctx.stroke();
      // cinturón
      const b1 = T(off(sk.hip, -3.4, -2));
      const b2 = T(off(sk.hip, 3.4, -2));
      ctx.strokeStyle = shade(col, -0.5);
      ctx.lineWidth = Math.max(1, 1.1 * k);
      ctx.beginPath(); ctx.moveTo(b1.x, b1.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();
      // pliegues
      ctx.strokeStyle = shade(col, -0.35);
      ctx.lineWidth = Math.max(1, 0.35 * k);
      for (const q of [0.35, 0.7]) {
        const a = T(lerpP(off(sk.hip, -2, 0), off(sk.hip, 2, 0), q));
        const b = T({ x: lerpP(sk.kneeB, sk.kneeF, q).x, y: kneeY });
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    },
  },

  // capucha alrededor de la cabeza (se dibuja antes que la cabeza)
  legendHood: {
    layer: 'mid',
    draw({ ctx, sk, T, colors, k }) {
      const col = colors.body === '#ffffff' ? '#ffffff' : shade(colors.accent, -0.2);
      const h = T(sk.head);
      const R = 4 * k * 1.38;
      const tip = T(off(sk.head, -6.5, -3));
      const nk = T(off(sk.neck, -2, 1));
      poly(ctx, [T(off(sk.head, -1, -5.4)), tip, T(off(sk.head, -4, 2)), nk], col);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(h.x, h.y, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = rgba(colors.accent2 || '#ffffff', 0.8);
      ctx.lineWidth = Math.max(1, 0.45 * k);
      ctx.beginPath(); ctx.arc(h.x, h.y, R, 0, Math.PI * 2); ctx.stroke();
    },
  },

  // cara blanca con una cruz negra
  crossFace: {
    layer: 'front',
    draw({ ctx, sk, T, k, colors }) {
      const h = T(sk.head);
      const R = 4 * k * 0.98;
      ctx.fillStyle = '#0a0a10';
      ctx.beginPath(); ctx.arc(h.x, h.y, R + 0.5 * k, 0, Math.PI * 2); ctx.fill();
      const g = ctx.createRadialGradient(h.x - R * 0.35, h.y - R * 0.4, R * 0.1, h.x, h.y, R);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.75, '#eef0f6');
      g.addColorStop(1, '#b8bccb');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(h.x, h.y, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0a0a10';
      ctx.lineWidth = Math.max(1, 0.55 * k);
      ctx.beginPath();
      ctx.moveTo(h.x, h.y - R * 0.78); ctx.lineTo(h.x, h.y + R * 0.78);
      ctx.moveTo(h.x - R * 0.78, h.y); ctx.lineTo(h.x + R * 0.78, h.y);
      ctx.stroke();
      // un brillito del color del aura
      if (colors.accent2) {
        ctx.fillStyle = rgba(colors.accent2, 0.35);
        ctx.beginPath(); ctx.arc(h.x, h.y, R * 1.12, Math.PI * 0.1, Math.PI * 0.6); ctx.lineTo(h.x, h.y); ctx.fill();
      }
    },
  },

  // manos que brillan
  legendHands: {
    layer: 'front',
    draw({ ctx, S, k, colors, time }) {
      const c = colors.accent2;
      if (!c) return;
      for (const p of [S.handF, S.handB]) {
        const R = (3.2 + Math.sin(time * 8) * 0.6) * k;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
        g.addColorStop(0, rgba('#ffffff', 0.8));
        g.addColorStop(0.35, rgba(c, 0.6));
        g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g;
        ctx.fillRect(p.x - R, p.y - R, R * 2, R * 2);
      }
    },
  },
};

export const LEGEND_LOOK = ['legendAura', 'legendCloak', 'legendCoat', 'legendHood', 'crossFace', 'legendHands'];
