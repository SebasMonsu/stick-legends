import { pxLine, pxRect, pxRing, pxCircle } from './pixel.js';

// Accesorios del stickman procedural. Cada uno se dibuja en una capa:
//   'back'  (detrás del cuerpo), 'mid' (entre torso y extremidades delanteras), 'front'.
// Reciben: ctx, sk (articulaciones locales), S (articulaciones en pantalla),
// T (convierte punto local -> pantalla), facing, time, colors, vx.

// Escala actual del dibujo (la fija drawStickman); los grosores se adaptan a ella.
let K = 1;
export function setAccessoryScale(k) { K = k; }
const W = (w) => Math.max(1, Math.round(w * K - 0.01));

const off = (p, dx, dy) => ({ x: p.x + dx, y: p.y + dy });
const lerpP = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
const line = (ctx, a, b, w, c) => pxLine(ctx, a.x, a.y, b.x, b.y, W(w), c);

export const ACCESSORIES = {
  // Capa roja que flamea según la velocidad
  cape: {
    layer: 'back',
    draw({ ctx, sk, T, time, colors, vx }) {
      const flow = Math.min(12, Math.abs(vx) / 28);
      const wave = Math.sin(time * 9) * 1.5;
      const root = off(sk.neck, -1, 1);
      const A = off(sk.neck, -3, 17);
      const B = off(sk.neck, -9 - flow, 15 - flow * 0.8 + wave);
      for (let i = 0; i <= 7; i++) {
        const k = i / 7;
        const bottom = off(lerpP(A, B, k), 0, Math.sin(time * 9 + k * 3) * 1.2);
        line(ctx, T(root), T(bottom), 2, i < 2 ? colors.accent2 : colors.accent);
      }
    },
  },

  // Alas doradas con aleteo
  wings: {
    layer: 'back',
    draw({ ctx, sk, T, time, colors, pose }) {
      const flap = Math.sin(time * (pose.airborne ? 12 : 4)) * (pose.airborne ? 0.45 : 0.15);
      const root = off(sk.shoulder, -2, 1);
      // dos alas en "V": una hacia atrás-arriba y otra hacia adelante-arriba
      [[-2.55, -1, colors.wingShade || colors.bodyBack], [2.75, 1, colors.accent]].forEach(([base, out, col]) => {
        for (let i = 0; i < 5; i++) {
          const a = base + out * (i * 0.16 - flap * 0.6);
          const len = 24 - i * 2.6;
          const tip = { x: root.x + Math.sin(a) * len, y: root.y + Math.cos(a) * len };
          line(ctx, T(root), T(tip), 2, col);
          pxRect(ctx, T(tip).x, T(tip).y, 1, 1, '#ffffff');
        }
      });
    },
  },

  // Aureola sobre la cabeza
  halo: {
    layer: 'front',
    draw({ ctx, sk, T, time, colors }) {
      const c = T(off(sk.head, 0, -8 + Math.sin(time * 3) * 0.8));
      pxRing(ctx, c.x, c.y, 4 * K, 1.5 * K, colors.accent2, 2);
    },
  },

  // Tentáculos que salen de la espalda, con garras en la punta
  tentacles: {
    layer: 'back',
    draw({ ctx, sk, T, time, colors }) {
      const root = lerpP(sk.neck, sk.hip, 0.3);
      for (let i = 0; i < 4; i++) {
        let p = root;
        let a = -1.0 - i * 0.55;
        const segs = 8;
        for (let j = 0; j < segs; j++) {
          a += Math.sin(time * 4 + i * 1.7 + j * 0.6) * 0.18;
          const n = { x: p.x + Math.sin(a) * 3, y: p.y + Math.cos(a) * 3 };
          line(ctx, T(p), T(n), j < 3 ? 3 : j < 6 ? 2 : 1, colors.bodyBack);
          p = n;
        }
        const tip = T(p);
        pxRect(ctx, tip.x, tip.y, 1, 1, colors.accent);
      }
    },
  },

  // Un tentáculo enorme que sale del hombro, se curva hasta el suelo y termina en garra
  bigTentacle: {
    layer: 'back',
    draw({ ctx, sk, T, time, colors }) {
      let p = sk.shoulder;
      let a = -2.3;
      for (let j = 0; j < 14; j++) {
        a += 0.24 + Math.sin(time * 3 + j * 0.5) * 0.05;
        const n = { x: p.x + Math.sin(a) * 4, y: p.y + Math.cos(a) * 4 };
        line(ctx, T(p), T(n), j < 9 ? 3 : 2, colors.bodyBack);
        p = n;
      }
      for (const s of [-0.6, 0, 0.6]) {
        const ca = a + s;
        line(ctx, T(p), T({ x: p.x + Math.sin(ca) * 4, y: p.y + Math.cos(ca) * 4 }), 1, colors.accent);
      }
    },
  },

  // Dos brazos extra con garras (la Entidad ataca con 4 manos)
  clawArms: {
    layer: 'back',
    draw({ ctx, sk, T, time, colors, anim }) {
      const root = lerpP(sk.shoulder, sk.hip, 0.15);
      const fast = anim === 'flurry';
      [0, 1].forEach((i) => {
        const ph = time * (fast ? 50 : 3) + i * Math.PI + Math.PI / 2;
        const u = fast ? 1.45 + Math.sin(ph) * 0.4 : (i ? -0.4 : 1.1) + Math.sin(ph) * 0.1;
        const l = fast ? 1.55 + Math.sin(ph) * 0.5 : (i ? 0.5 : 2.4);
        const el = { x: root.x + Math.sin(u) * 7, y: root.y + Math.cos(u) * 7 };
        const ha = { x: el.x + Math.sin(l) * 7, y: el.y + Math.cos(l) * 7 };
        line(ctx, T(root), T(el), 2, colors.bodyBack);
        line(ctx, T(el), T(ha), 2, colors.bodyBack);
        for (const sp of [-0.5, 0, 0.5]) {
          const ca = l + sp;
          line(ctx, T(ha), T({ x: ha.x + Math.sin(ca) * 3.5, y: ha.y + Math.cos(ca) * 3.5 }), 1, colors.accent);
        }
      });
    },
  },

  // Puño gigante del Azul: el brazo se estira, la mano crece, golpea y vuelve
  giantFist: {
    layer: 'front',
    draw({ ctx, sk, T, colors, anim, fighter }) {
      if (anim !== 'giantPunch' || !fighter || !fighter.move) return;
      const m = fighter.move;
      const t = fighter.moveTick;
      const total = m.startup + m.active + m.recovery;
      let ext; // 0..1 cuánto está estirado
      if (t < m.startup) ext = (t / m.startup) * 0.15;
      else if (t < m.startup + 4) ext = 0.15 + ((t - m.startup) / 4) * 0.85;
      else if (t < m.startup + m.active) ext = 1;
      else ext = Math.max(0, 1 - (t - m.startup - m.active) / (total - m.startup - m.active - 4));
      const grow = 1 + ext * 2.4;
      const reach = 8 + ext * 56;
      const hand = { x: sk.shoulder.x + reach, y: sk.shoulder.y - 1 };
      line(ctx, T(sk.shoulder), T(hand), 3, colors.body);
      line(ctx, T(off(sk.shoulder, 0, -1)), T(off(hand, 0, -1)), 1, colors.accent2);
      const c = T(hand);
      const R = Math.round(3 * K * grow);
      pxCircle(ctx, c.x, c.y, R + 1, '#0b2a55');
      pxCircle(ctx, c.x, c.y, R, colors.body);
      pxCircle(ctx, c.x - 2, c.y - 2, Math.max(1, R - 3), '#7fd0ff');
      // nudillos
      const kx = T(off(hand, 2.2 * grow, 0));
      for (let i = -1; i <= 1; i++) pxRect(ctx, kx.x, kx.y + i * Math.round(R / 2), 2, 2, '#0b2a55');
      if (ext > 0.95) pxRing(ctx, c.x, c.y, R + 4, R + 4, '#ffffff', 1);
    },
  },

  // Mira en la cabeza (Rojo Portal)
  crosshair: {
    layer: 'front',
    draw({ ctx, sk, T, S, colors }) {
      const h = sk.head;
      pxRing(ctx, S.head.x, S.head.y, 3.2 * K, 3.2 * K, colors.accent, 1);
      line(ctx, T(off(h, 0, -4)), T(off(h, 0, 4)), 1, colors.accent);
      line(ctx, T(off(h, -4, 0)), T(off(h, 4, 0)), 1, colors.accent);
    },
  },

  // Arma equipada (Explorador): espada o bláster en la mano delantera
  weapon: {
    layer: 'front',
    draw({ ctx, sk, T, fighter }) {
      const w = fighter && fighter.weapon;
      if (!w) return;
      const dx = sk.handF.x - sk.elbowF.x;
      const dy = sk.handF.y - sk.elbowF.y;
      const L = Math.hypot(dx, dy) || 1;
      const u = { x: dx / L, y: dy / L };
      const at = (k2, n = 0) => T(off(sk.handF, u.x * k2 - u.y * n, u.y * k2 + u.x * n));
      if (w === 'espada') {
        line(ctx, at(-2, -2), at(-2, 2), 1, '#c9a040');   // guarda
        line(ctx, at(-4), at(-2), 2, '#5a3d20');           // mango
        line(ctx, at(0), at(17), 2, '#bfe8ff');            // hoja
        line(ctx, at(1, -0.6), at(16, -0.6), 1, '#ffffff');
      } else {
        line(ctx, at(0), at(6), 2, '#3a4a55');             // cañón
        line(ctx, at(1, 1.5), at(1, 3.5), 2, '#2a343c');   // empuñadura
        const tip = at(6.5);
        pxRect(ctx, tip.x, tip.y, 2, 2, '#9fe8ff');
      }
    },
  },

  // Garras en las manos
  claws: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      for (const [e, h] of [['elbowF', 'handF'], ['elbowB', 'handB']]) {
        const dx = sk[h].x - sk[e].x;
        const dy = sk[h].y - sk[e].y;
        const L = Math.hypot(dx, dy) || 1;
        const ux = dx / L;
        const uy = dy / L;
        for (const spread of [-0.5, 0, 0.5]) {
          const cx = ux * Math.cos(spread) - uy * Math.sin(spread);
          const cy = ux * Math.sin(spread) + uy * Math.cos(spread);
          line(ctx, T(sk[h]), T(off(sk[h], cx * 4, cy * 4)), 1, colors.accent);
        }
      }
    },
  },

  // Ojos rojos brillantes
  eyes: {
    layer: 'front',
    draw({ ctx, sk, T, colors, facing }) {
      // (la Entidad)
      for (const dx of [0.5, 3]) {
        const e = T(off(sk.head, dx, -1));
        pxRect(ctx, e.x - (facing < 0 ? 1 : 0), e.y, 2, 2, colors.accent2);
      }
    },
  },

  // Par de brazos extra, levantados (personaje azul multi-extremidades)
  extraArms: {
    layer: 'back',
    draw({ ctx, sk, T, time, colors }) {
      const root = sk.shoulder;
      const wave = Math.sin(time * 5) * 0.2;
      for (const [u, l, col] of [[2.3 + wave, 3.0, colors.body], [-2.3 - wave, -3.0, colors.accent2]]) {
        const el = { x: root.x + Math.sin(u) * 7, y: root.y + Math.cos(u) * 7 };
        const ha = { x: el.x + Math.sin(l) * 7, y: el.y + Math.cos(l) * 7 };
        line(ctx, T(root), T(el), 2, col);
        line(ctx, T(el), T(ha), 2, col);
      }
    },
  },

  // Sombrero de vaquero
  hat: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      const h = sk.head;
      line(ctx, T(off(h, -7, -3)), T(off(h, 7, -3)), 2, colors.accent);
      for (let y = -4; y >= -7; y--) line(ctx, T(off(h, -3, y)), T(off(h, 3, y)), 1, colors.accent);
      line(ctx, T(off(h, -3, -4)), T(off(h, 3, -4)), 1, colors.accent2);
    },
  },

  // Aro pequeño flotando sobre el sombrero
  hoop: {
    layer: 'front',
    draw({ ctx, sk, T, time, colors }) {
      const c = T(off(sk.head, 0, -12 + Math.sin(time * 3) * 1));
      pxRing(ctx, c.x, c.y, 2 * K, 2 * K, colors.accent2, 1);
    },
  },

  // Vincha ninja con colas al viento
  headband: {
    layer: 'front',
    draw({ ctx, sk, T, time, colors, vx }) {
      const h = sk.head;
      const flow = Math.min(6, Math.abs(vx) / 50);
      line(ctx, T(off(h, -4, -1)), T(off(h, 4, -1)), 1, colors.accent);
      const w = Math.sin(time * 10);
      line(ctx, T(off(h, -4, -1)), T(off(h, -9 - flow, 1 + w)), 1, colors.accent);
      line(ctx, T(off(h, -4, -1)), T(off(h, -8 - flow, 3 - w)), 1, colors.accent);
    },
  },

  // Lápiz común en la mano delantera
  pencil: {
    layer: 'front',
    draw({ ctx, sk, T, fighter }) {
      if (fighter && fighter.weapon) return; // tiene la espada en la mano
      const dx = sk.handF.x - sk.elbowF.x;
      const dy = sk.handF.y - sk.elbowF.y;
      const L = Math.hypot(dx, dy) || 1;
      const u = { x: dx / L, y: dy / L };
      const at = (k) => T(off(sk.handF, u.x * k, u.y * k));
      line(ctx, at(-9), at(-6), 3, '#ff8fa3');      // goma
      line(ctx, at(-6), at(-4), 3, '#c0c0c0');      // virola metálica
      line(ctx, at(-4), at(12), 3, '#f2c230');      // cuerpo amarillo
      line(ctx, at(12), at(15), 2, '#e8c39e');      // madera
      const tip = at(16);
      pxRect(ctx, tip.x, tip.y, 1, 1, '#222');     // grafito
    },
  },

  // Casco del explorador (borde oscuro alrededor de la cabeza)
  helmet: {
    layer: 'front',
    draw({ ctx, S, colors }) {
      pxCircle(ctx, S.head.x, S.head.y - 1, Math.round(4.8 * K), colors.bodyBack);
      pxCircle(ctx, S.head.x - 1, S.head.y - 2, Math.round(4.2 * K), colors.body);
      pxRect(ctx, S.head.x - 4, S.head.y - 7, 3, 1, '#ffffff55');
    },
  },

  // Visor del explorador
  visor: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      const h = sk.head;
      line(ctx, T(off(h, -2, -1)), T(off(h, 5, -1)), 2, colors.accent);
      const g = T(off(h, 3, -2));
      pxRect(ctx, g.x, g.y, 2, 1, colors.accent2);
    },
  },
};
