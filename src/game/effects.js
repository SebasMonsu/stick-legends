import { pxRect, pxRing, pxText, pxCircle, pxLine } from '../render/pixel.js';
import { glow } from '../render/light.js';

// Partículas y efectos visuales: chispas, estallidos de impacto, polvo, anillos, números de daño.
export class Effects {
  constructor() {
    this.particles = [];
    this.puffs = [];
    this.rings = [];
    this.bursts = [];
    this.texts = [];
    this.blasts = [];
    this.smoke = [];
  }

  clear() {
    for (const k of ['particles', 'puffs', 'rings', 'bursts', 'texts', 'blasts', 'smoke']) this[k].length = 0;
  }

  // EXPLOSIÓN: bola de fuego, humo, escombros y onda expansiva
  explosion(x, y, size = 30) {
    this.blasts.push({ x, y, r: size * 0.3, max: size, life: 16, maxLife: 16 });
    this.ring(x, y, '#ffffff', size * 1.4);
    this.ring(x, y, '#ffb02e', size * 1.0);
    for (let i = 0; i < size * 0.8; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 80 + Math.random() * size * 9;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120,
        life: 18 + Math.random() * 20, size: Math.random() < 0.4 ? 3 : 2,
        color: ['#ffd84a', '#ff8a2a', '#ff4a1a', '#3a3030'][Math.floor(Math.random() * 4)], gravity: 700,
      });
    }
    for (let i = 0; i < size * 0.35; i++) {
      this.smoke.push({
        x: x + (Math.random() - 0.5) * size, y: y + (Math.random() - 0.5) * size * 0.6,
        vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 50,
        r: 3 + Math.random() * size * 0.25, life: 40 + Math.random() * 30, max: 70,
      });
    }
  }

  // onda de golpe contra el piso (polvo hacia los costados)
  groundSlam(x, y, size = 60) {
    this.ring(x, y, '#ffffff', size);
    this.ring(x, y, '#e9e2d6', size * 0.7);
    for (let i = 0; i < 18; i++) {
      const dir = i % 2 ? 1 : -1;
      this.puffs.push({
        x: x + dir * Math.random() * 10, y: y - 2,
        vx: dir * (120 + Math.random() * 260), vy: -20 - Math.random() * 60,
        r: 2 + Math.random() * 3, life: 26 + Math.random() * 14, max: 40,
      });
    }
    for (let i = 0; i < 14; i++) {
      this.particles.push({
        x, y: y - 2, vx: (Math.random() - 0.5) * 360, vy: -150 - Math.random() * 300,
        life: 24 + Math.random() * 16, size: 2, color: '#6a5a4a', gravity: 900,
      });
    }
  }

  spark(x, y, dir, count = 8, color = '#fff6a0') {
    for (let i = 0; i < count; i++) {
      const a = (Math.random() - 0.5) * 1.8;
      const sp = 120 + Math.random() * 260;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp * dir, vy: Math.sin(a) * sp - 60,
        life: 14 + Math.random() * 12, size: Math.random() < 0.35 ? 2 : 1,
        color, gravity: 500,
      });
    }
  }

  // estallido en forma de estrella en el punto de impacto
  burst(x, y, size = 14, color = '#ffffff') {
    this.bursts.push({ x, y, size, color, life: 9, max: 9, rot: Math.random() * Math.PI });
  }

  dust(x, y, count = 5, dir = 0) {
    for (let i = 0; i < count; i++) {
      this.puffs.push({
        x: x + (Math.random() - 0.5) * 12, y: y - 2 - Math.random() * 3,
        vx: (dir || (Math.random() < 0.5 ? -1 : 1)) * (30 + Math.random() * 70),
        vy: -10 - Math.random() * 30,
        r: 1 + Math.random() * 2, life: 18 + Math.random() * 10, max: 28,
      });
    }
  }

  ring(x, y, color = '#ffffff', maxR = 16) {
    this.rings.push({ x, y, r: 2, maxR, color, life: 12 });
  }

  text(x, y, str, color = '#ffffff') {
    this.texts.push({ x, y, str, color, life: 45, vy: -50 });
  }

  update(dt) {
    for (const p of this.particles) {
      p.vy += p.gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life--;
    }
    for (const p of this.puffs) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.9; p.vy *= 0.9; p.r += 0.15; p.life--;
    }
    for (const r of this.rings) { r.r += (r.maxR - r.r) * 0.3; r.life--; }
    for (const b of this.bursts) b.life--;
    for (const b of this.blasts) { b.r += (b.max - b.r) * 0.35; b.life--; }
    for (const s of this.smoke) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy *= 0.97; s.r += 0.12; s.life--; }
    this.blasts = this.blasts.filter((b) => b.life > 0);
    this.smoke = this.smoke.filter((s) => s.life > 0);
    for (const t of this.texts) { t.y += t.vy * dt; t.vy *= 0.9; t.life--; }
    this.particles = this.particles.filter((p) => p.life > 0);
    this.puffs = this.puffs.filter((p) => p.life > 0);
    this.rings = this.rings.filter((r) => r.life > 0);
    this.bursts = this.bursts.filter((b) => b.life > 0);
    this.texts = this.texts.filter((t) => t.life > 0);
  }

  draw(ctx, xf = null, zAt = null) {
    // en 3D (xf): cada efecto se dibuja a su profundidad
    const at = (x, y, fn) => {
      if (!xf) return fn();
      ctx.save();
      if (xf(ctx, x, y, zAt ? zAt(x, y) : 0) !== false) fn();
      ctx.restore();
    };
    for (const s of this.smoke) at(s.x, s.y, () => {
      ctx.globalAlpha = Math.min(0.75, s.life / s.max);
      pxCircle(ctx, s.x, s.y, s.r, s.life > s.max * 0.75 ? '#6a5a50' : '#4a4444');
      pxCircle(ctx, s.x - s.r * 0.3, s.y - s.r * 0.3, s.r * 0.5, '#7a706a');
    });
    for (const b of this.blasts) at(b.x, b.y, () => {
      const k = b.life / b.maxLife; // 1 -> 0
      glow(ctx, b.x, b.y, b.r * 3, '#ff9a3a', 0.9 * k);
      glow(ctx, b.x, b.y, b.r * 1.6, '#fff0c0', 0.8 * k);
      ctx.globalAlpha = Math.min(1, k * 1.5);
      pxCircle(ctx, b.x, b.y, b.r, k > 0.75 ? '#ffffff' : '#ff6a1a');
      pxCircle(ctx, b.x, b.y, b.r * 0.75, k > 0.6 ? '#ffffff' : '#ffb02e');
      pxCircle(ctx, b.x, b.y, b.r * 0.45, k > 0.4 ? '#ffffff' : '#ffe48a');
    });
    for (const p of this.puffs) at(p.x, p.y, () => {
      ctx.globalAlpha = Math.min(0.8, p.life / p.max);
      pxCircle(ctx, p.x, p.y, p.r, '#e9e2d6');
      pxRect(ctx, p.x - 1, p.y + p.r - 1, 2, 1, '#bfb6a8');
    });
    for (const p of this.particles) at(p.x, p.y, () => {
      ctx.globalAlpha = Math.min(1, p.life / 10);
      pxRect(ctx, p.x, p.y, p.size, p.size, p.color);
    });
    for (const b of this.bursts) at(b.x, b.y, () => {
      const k = 1 - b.life / b.max;               // 0 -> 1
      glow(ctx, b.x, b.y, b.size * 1.6, '#fff6c0', 0.55 * (1 - k));
      const len = b.size * (0.4 + k * 0.8);
      ctx.globalAlpha = 1 - k * 0.6;
      for (let i = 0; i < 8; i++) {
        const a = b.rot + (i / 8) * Math.PI * 2;
        const L = i % 2 ? len * 0.55 : len;
        const inner = len * k * 0.5;
        pxLine(ctx, b.x + Math.cos(a) * inner, b.y + Math.sin(a) * inner,
          b.x + Math.cos(a) * L, b.y + Math.sin(a) * L, k < 0.5 ? 2 : 1, i % 2 ? '#ffd84a' : b.color);
      }
      if (k < 0.4) pxCircle(ctx, b.x, b.y, 3 - k * 5, '#ffffff');
    });
    for (const r of this.rings) at(r.x, r.y, () => {
      ctx.globalAlpha = r.life / 12;
      pxRing(ctx, r.x, r.y, r.r, r.r * 0.45, r.color, 2);
    });
    ctx.globalAlpha = 1;
    for (const t of this.texts) at(t.x, t.y, () => {
      ctx.globalAlpha = Math.min(1, t.life / 15);
      pxText(ctx, t.str, t.x, t.y, t.color, 'center', 8);
    });
    ctx.globalAlpha = 1;
  }
}
