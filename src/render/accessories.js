import { pxLine, pxRect, pxRing, pxCircle } from './pixel.js';
import { shade } from './color.js';

// Accesorios del stickman procedural. Cada uno se dibuja en una capa:
//   'back'  (detrás del cuerpo), 'mid' (entre torso y extremidades delanteras), 'front'.
// Reciben: ctx, sk (articulaciones locales), S (articulaciones en pantalla),
// T (convierte punto local -> pantalla), facing, time, colors, vx.

// Escala actual del dibujo (la fija drawStickman); los grosores se adaptan a ella.
let K = 1;
export function setAccessoryScale(k) { K = k; }
const W = (w) => Math.max(1, Math.round(w * K - 0.01));
// tamaño de detalles chicos (ojos, brillos...) según la resolución
const R = (n) => Math.max(1, Math.round((n * K) / 1.5));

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
          pxRect(ctx, T(tip).x, T(tip).y, R(1), R(1), '#ffffff');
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
        pxRect(ctx, tip.x, tip.y, R(1), R(1), colors.accent);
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
      for (let i = -1; i <= 1; i++) pxRect(ctx, kx.x, kx.y + i * Math.round(R / 2), R(2), R(2), '#0b2a55');
      if (ext > 0.95) pxRing(ctx, c.x, c.y, R + 4, R + 4, '#ffffff', 1);
    },
  },

  // Cabeza de reloj con manecillas que giran (Reloj del Tiempo)
  clockHead: {
    layer: 'front',
    draw({ ctx, S, colors, time }) {
      const r = Math.round(4 * K);
      pxCircle(ctx, S.head.x, S.head.y, r, '#f3ecd8');
      pxRing(ctx, S.head.x, S.head.y, r, r, colors.accent2, 1);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        pxRect(ctx, S.head.x + Math.cos(a) * (r - 2), S.head.y + Math.sin(a) * (r - 2), R(1), R(1), '#33287a');
      }
      const a1 = time * 6;
      const a2 = time * 0.5;
      for (let k = 0; k < r - 2; k++) pxRect(ctx, S.head.x + Math.cos(a1) * k, S.head.y + Math.sin(a1) * k, R(1), R(1), '#2a2a2a');
      for (let k = 0; k < r - 4; k++) pxRect(ctx, S.head.x + Math.cos(a2) * k, S.head.y + Math.sin(a2) * k, R(1), R(1), '#d61f1f');
    },
  },

  // Luces cian que giran alrededor de las manos
  timeOrbs: {
    layer: 'front',
    draw({ ctx, S, colors, time }) {
      for (const [p, ph] of [[S.handF, 0], [S.handB, Math.PI]]) {
        const a = time * 7 + ph;
        pxRect(ctx, p.x + Math.cos(a) * 4, p.y + Math.sin(a) * 4, R(2), R(2), colors.accent);
      }
    },
  },

  // Pelota en la mano (Verde Fútbol)
  ballHand: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      const c = T(off(sk.handF, 2.5, 0));
      pxCircle(ctx, c.x, c.y, Math.round(3.6 * K), '#1d5a3c');
      pxCircle(ctx, c.x, c.y, Math.round(3.6 * K) - 1, colors.accent2);
      pxRing(ctx, c.x, c.y, 2.2 * K, 2.2 * K, colors.accent, 1);
    },
  },

  // Sombrero de paja con rayas
  strawHat: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      const h = sk.head;
      line(ctx, T(off(h, -8, -2.5)), T(off(h, 8, -2.5)), 2, colors.accent);
      line(ctx, T(off(h, -7, -1.5)), T(off(h, 7, -1.5)), 1, '#8a6a2a');
      for (let y = -3.5; y >= -7; y -= 1) line(ctx, T(off(h, -4 + (y + 7) * 0.2, y)), T(off(h, 4 - (y + 7) * 0.2, y)), 1, y % 2 ? colors.accent : '#a88038');
    },
  },

  // Círculos dorados / rosas en manos y pies
  handOrbs: {
    layer: 'front',
    draw({ ctx, S, colors }) {
      const r = Math.round(1.6 * K);
      for (const p of [S.handF, S.handB, S.footF, S.footB]) {
        pxCircle(ctx, p.x, p.y, r + 1, shade(colors.accent2, -0.45));
        pxCircle(ctx, p.x, p.y, r, colors.accent2);
      }
    },
  },

  // Moto del Piloto Azul (solo mientras maneja)
  motorcycle: {
    layer: 'mid',
    draw({ ctx, T, colors, fighter, time }) {
      if (!fighter || !(fighter.riding > 0)) return;
      const P = (x, y) => T({ x, y });
      const spin = time * 30;
      for (const wx of [-12, 12]) {
        const c = P(wx, -5);
        pxCircle(ctx, c.x, c.y, Math.round(5.2 * K), '#1c1c24');
        pxCircle(ctx, c.x, c.y, Math.round(2.6 * K), '#8a93a3');
        pxCircle(ctx, c.x, c.y, Math.round(1.2 * K), '#3a4250');
        const a = spin + wx;
        pxRect(ctx, c.x + Math.cos(a) * 2 * K, c.y + Math.sin(a) * 2 * K, R(2), R(2), '#ffffff');
      }
      // cuerpo de la moto
      line(ctx, P(-14, -9), P(12, -9), 3.5, colors.accent);
      line(ctx, P(-7, -12), P(10, -12), 3, '#7a8598');
      line(ctx, P(2, -13.5), P(14, -13), 2, colors.accent2);
      line(ctx, P(11, -9), P(12, -5), 2, '#3a4250');
      line(ctx, P(-14, -9), P(-12, -5), 2, '#3a4250');
      line(ctx, P(8, -12), P(9, -16), 1, '#2a2f38');   // manubrio
      const head = P(14.5, -11);
      pxRect(ctx, head.x - 1, head.y - 1, R(3), R(3), '#ffe9a8');
      if (Math.floor(time * 20) % 2) {
        const ex = P(-16, -8);
        pxRect(ctx, ex.x - 2, ex.y, R(3), R(2), '#9aa0a8');
      }
    },
  },

  // Avión del Piloto Azul (solo mientras vuela)
  airplane: {
    layer: 'mid',
    draw({ ctx, T, colors, fighter, time }) {
      if (!fighter || !(fighter.plane > 0)) return;
      const P = (x, y) => T({ x, y });
      // fuselaje
      line(ctx, P(-18, -9), P(14, -9), 4, '#d9dee6');
      line(ctx, P(-16, -7), P(12, -7), 2, '#9aa3b2');
      line(ctx, P(14, -10), P(18, -9), 3, '#bfc6d2');           // nariz
      // ala de abajo y de arriba (biplano)
      line(ctx, P(-6, -6), P(8, -6), 2, colors.accent);
      line(ctx, P(-6, -20), P(8, -20), 2, colors.accent);
      line(ctx, P(-4, -20), P(-4, -9), 1, '#3a4250');
      line(ctx, P(6, -20), P(6, -9), 1, '#3a4250');
      // cola
      line(ctx, P(-18, -9), P(-20, -16), 2, '#d9dee6');
      line(ctx, P(-22, -16), P(-16, -16), 2, colors.accent);
      // hélice girando
      const n = P(19, -9);
      const s = Math.sin(time * 60) * 5 * K;
      pxRect(ctx, n.x, n.y - Math.abs(s), 1, Math.abs(s) * 2 + 1, '#2a2f38');
      pxRect(ctx, n.x - 1, n.y - 1, R(3), R(3), '#ffd84a');
    },
  },

  // Bufanda roja con puntas al viento
  scarf: {
    layer: 'front',
    draw({ ctx, sk, T, colors, time, vx }) {
      const n = sk.neck;
      const flow = Math.min(8, Math.abs(vx) / 40);
      line(ctx, T(off(n, -2, 0)), T(off(n, 3, 0)), 2, colors.accent);
      line(ctx, T(off(n, -2, -1)), T(off(n, 2, -1)), 2, shade(colors.accent, -0.25));
      const w = Math.sin(time * 9);
      line(ctx, T(off(n, -2, 0)), T(off(n, -9 - flow, 2 + w)), 2, colors.accent);
      line(ctx, T(off(n, -2, 1)), T(off(n, -8 - flow, 5 - w)), 2, shade(colors.accent, -0.2));
    },
  },

  // Mochila en la espalda
  backpack: {
    layer: 'back',
    draw({ ctx, sk, T, colors }) {
      const top = lerpP(sk.neck, sk.hip, 0.15);
      const bot = lerpP(sk.neck, sk.hip, 0.85);
      line(ctx, T(off(top, -3.5, 0)), T(off(bot, -3.5, 0)), 5, colors.accent2);
      line(ctx, T(off(top, -5, 1)), T(off(bot, -5, -1)), 1, shade(colors.accent2, -0.35));
      line(ctx, T(off(top, -1, 0)), T(off(top, -4, 0)), 1, '#1a1a1a');
    },
  },

  // Brazo gigante y musculoso (Rojo Fuerte)
  bigArm: {
    layer: 'front',
    draw({ ctx, sk, T, S, colors }) {
      const dark = shade(colors.body, -0.45);
      line(ctx, T(sk.shoulder), T(sk.elbowF), 4.2, dark);
      line(ctx, T(sk.elbowF), T(sk.handF), 3.6, dark);
      line(ctx, T(sk.shoulder), T(sk.elbowF), 3.4, colors.body);
      line(ctx, T(sk.elbowF), T(sk.handF), 2.8, colors.body);
      const bicep = T(lerpP(sk.shoulder, sk.elbowF, 0.5));
      pxCircle(ctx, bicep.x, bicep.y, Math.round(2.6 * K) + 1, dark);
      pxCircle(ctx, bicep.x, bicep.y, Math.round(2.6 * K), colors.body);
      pxCircle(ctx, bicep.x - 1, bicep.y - 1, Math.round(1.2 * K), colors.accent2);
      const sh = S.shoulder;
      pxCircle(ctx, sh.x, sh.y, Math.round(2.4 * K), colors.body);
      const fist = S.handF;
      pxCircle(ctx, fist.x, fist.y, Math.round(2.7 * K) + 1, dark);
      pxCircle(ctx, fist.x, fist.y, Math.round(2.7 * K), colors.body);
      pxRect(ctx, fist.x - 2, fist.y - 3, R(2), R(2), colors.accent2);
    },
  },

  // Máscara con rejilla de puntitos
  gridMask: {
    layer: 'front',
    draw({ ctx, S, facing }) {
      const r = Math.round(4.2 * K);
      pxCircle(ctx, S.head.x, S.head.y, r + 1, '#1e1c1a');
      pxCircle(ctx, S.head.x, S.head.y, r, '#3a3633');
      const fx = S.head.x + facing * 1;
      pxRect(ctx, fx - 4, S.head.y - 4, R(9), R(8), '#8a8078');
      for (let y = -3; y <= 2; y += 2) for (let x = -3; x <= 3; x += 2) pxRect(ctx, fx + x, S.head.y + y, R(1), R(1), '#1e1c1a');
    },
  },

  // Cuerdas enrolladas en los brazos y colgando
  ropeArms: {
    layer: 'front',
    draw({ ctx, sk, T, colors, time }) {
      for (const [e, h] of [['elbowF', 'handF'], ['elbowB', 'handB']]) {
        for (let k = 0.2; k < 0.95; k += 0.25) {
          const p = T(lerpP(sk[e], sk[h], k));
          pxRect(ctx, p.x - 2, p.y - 1, R(4), R(2), colors.accent2);
        }
      }
      const sw = Math.sin(time * 4) * 1.5;
      line(ctx, T(sk.elbowF), T(off(sk.elbowF, -1 + sw, 8)), 1, colors.accent2);
      line(ctx, T(sk.elbowB), T(off(sk.elbowB, 1 - sw, 9)), 1, colors.accent2);
    },
  },

  // ===== accesorios del pack de 18 personajes =====
  // Pelo de fuego que flamea
  flameHead: {
    layer: 'front',
    draw({ ctx, sk, T, time, colors }) {
      for (let i = -2; i <= 2; i++) {
        const h = 6 + Math.sin(time * 14 + i * 1.7) * 2 + (2 - Math.abs(i));
        line(ctx, T(off(sk.head, i * 1.6, -3)), T(off(sk.head, i * 1.6 - 1.5, -3 - h)), 2, i % 2 ? colors.accent2 : colors.accent);
      }
    },
  },
  // Cristal de hielo sobre la cabeza
  crystalHead: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      const top = off(sk.head, 0, -11);
      line(ctx, T(off(sk.head, -3, -4)), T(top), 2, colors.accent);
      line(ctx, T(off(sk.head, 3, -4)), T(top), 2, colors.accent);
      line(ctx, T(off(sk.head, 0, -4)), T(top), 1, '#ffffff');
    },
  },
  // Rayo en la cabeza
  boltHead: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      const h = sk.head;
      line(ctx, T(off(h, 1, -4)), T(off(h, -2, -8)), 2, colors.accent2);
      line(ctx, T(off(h, -2, -8)), T(off(h, 2, -8)), 2, colors.accent2);
      line(ctx, T(off(h, 2, -8)), T(off(h, -1, -13)), 2, colors.accent2);
    },
  },
  // Ojos de fantasma
  ghostEyes: {
    layer: 'front',
    draw({ ctx, sk, T, colors, facing }) {
      for (const dx of [0.5, 3]) {
        const e = T(off(sk.head, dx, -1));
        pxRect(ctx, e.x - (facing < 0 ? 1 : 0), e.y - 1, R(2), R(3), colors.accent2);
      }
    },
  },
  // Antena de robot
  antenna: {
    layer: 'front',
    draw({ ctx, sk, T, colors, time }) {
      const tip = T(off(sk.head, -1, -10));
      line(ctx, T(off(sk.head, 0, -4)), tip, 1, '#3a4250');
      pxRect(ctx, tip.x - 1, tip.y - 1, R(3), R(3), Math.floor(time * 3) % 2 ? colors.accent2 : '#ffffff');
    },
  },
  // Cruz de médico en el pecho
  medCross: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      const c = T(lerpP(sk.neck, sk.hip, 0.35));
      pxRect(ctx, c.x - 1, c.y - 3, R(3), R(7), colors.accent);
      pxRect(ctx, c.x - 3, c.y - 1, R(7), R(3), colors.accent);
    },
  },
  // Corona
  crown: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      const h = sk.head;
      line(ctx, T(off(h, -4, -4)), T(off(h, 4, -4)), 2, colors.accent2);
      for (const dx of [-4, 0, 4]) line(ctx, T(off(h, dx, -4)), T(off(h, dx, -7.5)), 1, colors.accent2);
      const g = T(off(h, 0, -5));
      pxRect(ctx, g.x - 1, g.y - 1, R(2), R(2), '#ff4a8a');
    },
  },
  // Parche en el ojo
  eyepatch: {
    layer: 'front',
    draw({ ctx, sk, T }) {
      const e = T(off(sk.head, 2.5, -1));
      pxRect(ctx, e.x - 2, e.y - 2, R(4), R(4), '#111111');
      line(ctx, T(off(sk.head, -4, -3)), T(off(sk.head, 4, 0)), 1, '#111111');
    },
  },
  // Sombrero de mago
  wizardHat: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      const h = sk.head;
      line(ctx, T(off(h, -7, -3)), T(off(h, 7, -3)), 2, colors.accent);
      for (let y = 0; y < 12; y++) {
        const w = 5 - y * 0.4;
        line(ctx, T(off(h, -w - y * 0.3, -4 - y)), T(off(h, w - y * 0.3, -4 - y)), 1, colors.accent);
      }
      const s = T(off(h, -2, -8));
      pxRect(ctx, s.x, s.y, R(2), R(2), colors.accent2);
    },
  },
  // Colmillos
  fangs: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      const m = T(off(sk.head, 2.5, 2));
      pxRect(ctx, m.x - 2, m.y, R(1), R(2), colors.accent2);
      pxRect(ctx, m.x + 1, m.y, R(1), R(2), colors.accent2);
    },
  },
  // Rodete de samurái
  topknot: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      const b = T(off(sk.head, -2, -6));
      pxCircle(ctx, b.x, b.y, Math.round(1.6 * K), colors.accent);
      line(ctx, T(off(sk.head, -4, -1)), T(off(sk.head, 4, -1)), 1, colors.accent2);
    },
  },
  // Guantes de boxeo
  gloves: {
    layer: 'front',
    draw({ ctx, S, colors }) {
      for (const p of [S.handB, S.handF]) {
        pxCircle(ctx, p.x, p.y, Math.round(2.6 * K) + 1, '#5a0a0a');
        pxCircle(ctx, p.x, p.y, Math.round(2.6 * K), colors.accent);
        pxRect(ctx, p.x - 2, p.y - 3, R(2), R(2), '#ff8a8a');
      }
    },
  },
  // Casco de astronauta
  spaceHelmet: {
    layer: 'front',
    draw({ ctx, S, colors, facing }) {
      const r = Math.round(5 * K);
      pxRing(ctx, S.head.x, S.head.y, r, r, '#d9dee6', 2);
      pxRect(ctx, S.head.x + (facing > 0 ? 0 : -7), S.head.y - 3, R(7), R(5), colors.accent2);
      pxRect(ctx, S.head.x + (facing > 0 ? 1 : -6), S.head.y - 3, R(2), R(1), '#ffffff');
    },
  },
  // Hojas en la cabeza
  leafHead: {
    layer: 'front',
    draw({ ctx, sk, T, colors, time }) {
      const w = Math.sin(time * 3) * 0.8;
      line(ctx, T(off(sk.head, 0, -4)), T(off(sk.head, -5 + w, -9)), 2, colors.accent2);
      line(ctx, T(off(sk.head, 0, -4)), T(off(sk.head, 4 + w, -10)), 2, colors.accent2);
      const fl = T(off(sk.head, 4 + w, -10));
      pxRect(ctx, fl.x - 1, fl.y - 1, R(3), R(3), colors.accent);
    },
  },
  // Bomba en la mano
  bombHand: {
    layer: 'front',
    draw({ ctx, sk, T, colors, time }) {
      const c = T(off(sk.handF, 2.5, 0));
      pxCircle(ctx, c.x, c.y, Math.round(3 * K), '#111111');
      pxRect(ctx, c.x - 2, c.y - 3, R(2), R(2), '#5a5a5a');
      const f2 = T(off(sk.handF, 3.5, -4));
      pxRect(ctx, f2.x, f2.y, R(2), R(2), Math.floor(time * 10) % 2 ? colors.accent2 : colors.accent);
    },
  },
  // Imán en la cabeza (herradura)
  magnetHead: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      const h = sk.head;
      line(ctx, T(off(h, -4, -3)), T(off(h, -4, -9)), 2, colors.body);
      line(ctx, T(off(h, 4, -3)), T(off(h, 4, -9)), 2, colors.accent);
      line(ctx, T(off(h, -4, -9)), T(off(h, 4, -9)), 2, '#d9dee6');
    },
  },
  // Manchas de piedra y musgo
  rockSpots: {
    layer: 'front',
    draw({ ctx, S, colors }) {
      for (const [p, c] of [[S.kneeF, colors.accent], [S.elbowF, colors.accent2], [S.head, colors.accent], [S.hip, colors.accent2]]) {
        pxRect(ctx, p.x - 2, p.y - 2, R(3), R(3), c);
      }
    },
  },

  // ===== accesorios del pack de 28 =====
  mane: {
    layer: 'back',
    draw({ ctx, S, colors }) {
      const r = Math.round(6.5 * K);
      pxCircle(ctx, S.head.x, S.head.y, r, colors.accent);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        pxRect(ctx, S.head.x + Math.cos(a) * r - 1, S.head.y + Math.sin(a) * r - 1, R(3), R(3), colors.accent2);
      }
    },
  },
  catEars: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      for (const dx of [-3, 2]) {
        line(ctx, T(off(sk.head, dx - 1, -3)), T(off(sk.head, dx, -7)), 2, colors.body);
        line(ctx, T(off(sk.head, dx, -7)), T(off(sk.head, dx + 1.5, -3)), 2, colors.body);
        const c = T(off(sk.head, dx + 0.3, -4.5));
        pxRect(ctx, c.x, c.y, R(1), R(1), colors.accent);
      }
    },
  },
  tail: {
    layer: 'back',
    draw({ ctx, sk, T, colors, time }) {
      let p = sk.hip;
      let a = -1.2;
      for (let i = 0; i < 6; i++) {
        a += 0.25 + Math.sin(time * 4 + i) * 0.08;
        const n = { x: p.x + Math.sin(a) * 2.6, y: p.y + Math.cos(a) * 2.6 };
        line(ctx, T(p), T(n), 1.5, colors.body);
        p = n;
      }
      if (colors.tailTip) { const t = T(p); pxRect(ctx, t.x - 2, t.y - 2, R(4), R(4), colors.tailTip); }
    },
  },
  mohawk: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      for (let i = -3; i <= 2; i++) line(ctx, T(off(sk.head, i, -3)), T(off(sk.head, i - 1, -8 + Math.abs(i + 0.5) * 0.8)), 1.5, colors.accent);
    },
  },
  guitar: {
    layer: 'back',
    draw({ ctx, sk, T, colors }) {
      const a = lerpP(sk.neck, sk.hip, 0.2);
      const b = lerpP(sk.neck, sk.hip, 1.1);
      line(ctx, T(off(a, -5, -6)), T(off(b, -3, 0)), 1.5, '#3a2a1a');
      const body = T(off(b, -3, 0));
      pxCircle(ctx, body.x, body.y, Math.round(3.2 * K), colors.accent2);
      pxCircle(ctx, body.x, body.y, 2, '#1a1a1a');
    },
  },
  chefHat: {
    layer: 'front',
    draw({ ctx, sk, T }) {
      const h = sk.head;
      line(ctx, T(off(h, -4, -4)), T(off(h, 4, -4)), 2, '#ffffff');
      for (const dx of [-3, 0, 3]) {
        const c = T(off(h, dx, -8));
        pxCircle(ctx, c.x, c.y, Math.round(2.4 * K), '#ffffff');
      }
      line(ctx, T(off(h, -4, -4)), T(off(h, 4, -4)), 1, '#cfd6e0');
    },
  },
  shell: {
    layer: 'back',
    draw({ ctx, sk, T, colors }) {
      const c = T(off(lerpP(sk.neck, sk.hip, 0.5), -4, 0));
      const r = Math.round(5.5 * K);
      pxCircle(ctx, c.x, c.y, r + 1, '#2a3a1a');
      pxCircle(ctx, c.x, c.y, r, colors.accent);
      pxRing(ctx, c.x, c.y, r * 0.55, r * 0.55, colors.accent2, 1);
    },
  },
  horns: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      line(ctx, T(off(sk.head, -3, -3)), T(off(sk.head, -5, -8)), 2, colors.accent);
      line(ctx, T(off(sk.head, 3, -3)), T(off(sk.head, 4, -8)), 2, colors.accent);
    },
  },
  banditMask: {
    layer: 'front',
    draw({ ctx, sk, T, colors, facing }) {
      line(ctx, T(off(sk.head, -4, -1)), T(off(sk.head, 4.5, -1)), 2.4, colors.accent);
      for (const dx of [1, 3.2]) {
        const e = T(off(sk.head, dx, -1));
        pxRect(ctx, e.x - (facing < 0 ? 1 : 0), e.y - 1, R(2), R(2), '#ffffff');
      }
    },
  },
  glasses: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      line(ctx, T(off(sk.head, 0, -1)), T(off(sk.head, 5, -1)), 2, colors.glasses || '#1a1a1a');
      const g = T(off(sk.head, 3, -1.5));
      pxRect(ctx, g.x, g.y, R(1), R(1), '#ffffff');
    },
  },
  headphones: {
    layer: 'front',
    draw({ ctx, sk, T, S, colors }) {
      line(ctx, T(off(sk.head, -3, -4)), T(off(sk.head, 3, -4)), 1.5, '#1a1a1a');
      pxCircle(ctx, S.head.x, S.head.y, Math.round(1.8 * K), colors.accent);
    },
  },
  clownNose: {
    layer: 'front',
    draw({ ctx, sk, T }) {
      const n = T(off(sk.head, 4.2, 0));
      pxCircle(ctx, n.x, n.y, Math.round(1.3 * K), '#ff2a2a');
    },
  },
  cap: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      const h = sk.head;
      for (let y = -2.5; y >= -5; y -= 1) line(ctx, T(off(h, -4, y)), T(off(h, 3.5, y)), 1, colors.capColor || colors.accent);
      line(ctx, T(off(h, 2, -2.5)), T(off(h, 7, -2.5)), 1.5, colors.capColor || colors.accent);
    },
  },
  fin: {
    layer: 'back',
    draw({ ctx, sk, T, colors }) {
      const base = lerpP(sk.neck, sk.hip, 0.2);
      line(ctx, T(off(base, -2, 0)), T(off(base, -6, -6)), 2, colors.bodyBack);
      line(ctx, T(off(base, -6, -6)), T(off(base, -2, 4)), 2, colors.bodyBack);
    },
  },

  // ===== accesorios del pack de 39 =====
  bandage: {
    layer: 'front',
    draw({ ctx, sk, T, S, colors }) {
      for (let k = 0.15; k < 1; k += 0.28) {
        const p = T(lerpP(sk.neck, sk.hip, k));
        pxRect(ctx, p.x - 3, p.y, R(6), R(1), colors.accent);
      }
      for (const [a, b] of [['kneeF', 'footF'], ['elbowF', 'handF']]) {
        const p = T(lerpP(sk[a], sk[b], 0.5));
        pxRect(ctx, p.x - 2, p.y, R(4), R(1), colors.accent);
      }
      line(ctx, T(off(sk.head, -4, -2)), T(off(sk.head, 4, 1)), 1, colors.accent);
      line(ctx, T(off(sk.head, -4, 1)), T(off(sk.head, 4, -2)), 1, colors.accent);
    },
  },
  skull: {
    layer: 'front',
    draw({ ctx, sk, T, facing }) {
      for (const dx of [0.5, 3]) {
        const e = T(off(sk.head, dx, -1));
        pxRect(ctx, e.x - (facing < 0 ? 2 : 0), e.y - 1, R(3), R(3), '#111111');
      }
      const m = T(off(sk.head, 2, 2.5));
      pxRect(ctx, m.x - 3, m.y, R(6), R(1), '#111111');
    },
  },
  beard: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      for (let i = 0; i < 4; i++) line(ctx, T(off(sk.head, 1 + i, 2)), T(off(sk.head, 0.5 + i * 0.8, 6 + (i % 2))), 1.5, colors.beard || colors.accent);
    },
  },
  bunnyEars: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      for (const dx of [-2, 1.5]) {
        line(ctx, T(off(sk.head, dx, -3)), T(off(sk.head, dx - 1, -12)), 2, colors.body);
        line(ctx, T(off(sk.head, dx, -5)), T(off(sk.head, dx - 0.8, -11)), 1, colors.accent);
      }
    },
  },
  star: {
    layer: 'front',
    draw({ ctx, sk, T, colors, time }) {
      const c = T(off(sk.head, 0, -10 + Math.sin(time * 4)));
      pxRect(ctx, c.x - 1, c.y - 3, R(3), R(7), colors.accent2);
      pxRect(ctx, c.x - 3, c.y - 1, R(7), R(3), colors.accent2);
      pxRect(ctx, c.x, c.y, R(1), R(1), '#ffffff');
    },
  },
  goggles: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      line(ctx, T(off(sk.head, -4, -1.5)), T(off(sk.head, 4.5, -1.5)), 1, '#1a1a1a');
      for (const dx of [1, 3.5]) {
        const c = T(off(sk.head, dx, -1.5));
        pxCircle(ctx, c.x, c.y, 2, '#1a1a1a');
        pxRect(ctx, c.x - 1, c.y - 1, R(2), R(2), colors.goggles || '#6ac8ff');
      }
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
      if (w === 'sable') {
        // sable gigante: hoja ancha y larga
        line(ctx, at(-3, -3), at(-3, 3), 1, '#c9a040');
        line(ctx, at(-6), at(-3), 2, '#8a1a1a');
        line(ctx, at(0, 0.5), at(26, 0.5), 4, '#c9ced8');
        line(ctx, at(0, -1.3), at(26, -1.3), 1, '#ffffff');
        line(ctx, at(24, 0), at(29, -1), 2, '#c9ced8');
        return;
      }
      if (w === 'espada') {
        line(ctx, at(-2, -2), at(-2, 2), 1, '#c9a040');   // guarda
        line(ctx, at(-4), at(-2), 2, '#5a3d20');           // mango
        line(ctx, at(0), at(17), 2, '#bfe8ff');            // hoja
        line(ctx, at(1, -0.6), at(16, -0.6), 1, '#ffffff');
      } else {
        line(ctx, at(0), at(6), 2, '#3a4a55');             // cañón
        line(ctx, at(1, 1.5), at(1, 3.5), 2, '#2a343c');   // empuñadura
        const tip = at(6.5);
        pxRect(ctx, tip.x, tip.y, R(2), R(2), '#9fe8ff');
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
        pxRect(ctx, e.x - (facing < 0 ? 1 : 0), e.y, R(2), R(2), colors.accent2);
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
      pxRect(ctx, tip.x, tip.y, R(1), R(1), '#222');     // grafito
    },
  },

  // Casco del explorador (borde oscuro alrededor de la cabeza)
  helmet: {
    layer: 'front',
    draw({ ctx, S, colors }) {
      pxCircle(ctx, S.head.x, S.head.y - 1, Math.round(4.8 * K), colors.bodyBack);
      pxCircle(ctx, S.head.x - 1, S.head.y - 2, Math.round(4.2 * K), colors.body);
      pxRect(ctx, S.head.x - 4, S.head.y - 7, R(3), R(1), '#ffffff55');
    },
  },

  // Visor del explorador
  visor: {
    layer: 'front',
    draw({ ctx, sk, T, colors }) {
      const h = sk.head;
      line(ctx, T(off(h, -2, -1)), T(off(h, 5, -1)), 2, colors.accent);
      const g = T(off(h, 3, -2));
      pxRect(ctx, g.x, g.y, R(2), R(1), colors.accent2);
    },
  },
};

import { LEGEND_ACCESSORIES } from './legend.js';
Object.assign(ACCESSORIES, LEGEND_ACCESSORIES);
