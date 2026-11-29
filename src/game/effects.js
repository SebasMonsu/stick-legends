import { pxRect, pxRing, pxText, pxCircle, pxLine } from '../render/pixel.js';

// Partículas y efectos visuales: chispas, estallidos de impacto, polvo, anillos, números de daño.
export class Effects {
  constructor() {
    this.particles = [];
    this.puffs = [];
    this.rings = [];
    this.bursts = [];
    this.texts = [];
  }

  clear() {
    for (const k of ['particles', 'puffs', 'rings', 'bursts', 'texts']) this[k].length = 0;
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
    for (const t of this.texts) { t.y += t.vy * dt; t.vy *= 0.9; t.life--; }
    this.particles = this.particles.filter((p) => p.life > 0);
    this.puffs = this.puffs.filter((p) => p.life > 0);
    this.rings = this.rings.filter((r) => r.life > 0);
    this.bursts = this.bursts.filter((b) => b.life > 0);
    this.texts = this.texts.filter((t) => t.life > 0);
  }

  draw(ctx) {
    for (const p of this.puffs) {
      ctx.globalAlpha = Math.min(0.8, p.life / p.max);
      pxCircle(ctx, p.x, p.y, p.r, '#e9e2d6');
      pxRect(ctx, p.x - 1, p.y + p.r - 1, 2, 1, '#bfb6a8');
    }
    for (const p of this.particles) {
      ctx.globalAlpha = Math.min(1, p.life / 10);
      pxRect(ctx, p.x, p.y, p.size, p.size, p.color);
    }
    for (const b of this.bursts) {
      const k = 1 - b.life / b.max;               // 0 -> 1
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
    }
    for (const r of this.rings) {
      ctx.globalAlpha = r.life / 12;
      pxRing(ctx, r.x, r.y, r.r, r.r * 0.45, r.color, 2);
    }
    ctx.globalAlpha = 1;
    for (const t of this.texts) {
      ctx.globalAlpha = Math.min(1, t.life / 15);
      pxText(ctx, t.str, t.x, t.y, t.color, 'center', 8);
    }
    ctx.globalAlpha = 1;
  }
}
