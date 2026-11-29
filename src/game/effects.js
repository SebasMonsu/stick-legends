import { pxRect, pxRing, pxText } from '../render/pixel.js';

// Partículas y efectos visuales: chispas de impacto, polvo, anillos, números de daño.
export class Effects {
  constructor() {
    this.particles = [];
    this.rings = [];
    this.texts = [];
  }

  clear() {
    this.particles.length = 0;
    this.rings.length = 0;
    this.texts.length = 0;
  }

  spark(x, y, dir, count = 8, color = '#fff6a0') {
    for (let i = 0; i < count; i++) {
      const a = (Math.random() - 0.5) * 1.6;
      const sp = 80 + Math.random() * 180;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp * dir, vy: Math.sin(a) * sp - 40,
        life: 14 + Math.random() * 10, max: 24, size: Math.random() < 0.3 ? 2 : 1,
        color, gravity: 300,
      });
    }
  }

  dust(x, y, count = 5, dir = 0) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 8, y: y - 1,
        vx: (dir || (Math.random() < 0.5 ? -1 : 1)) * (20 + Math.random() * 50),
        vy: -10 - Math.random() * 30,
        life: 14 + Math.random() * 10, max: 24, size: 2,
        color: 'rgba(180,170,160,0.8)', gravity: 40,
      });
    }
  }

  ring(x, y, color = '#ffffff', maxR = 12) {
    this.rings.push({ x, y, r: 2, maxR, color, life: 12 });
  }

  text(x, y, str, color = '#ffffff') {
    this.texts.push({ x, y, str, color, life: 40, vy: -30 });
  }

  update(dt) {
    for (const p of this.particles) {
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life--;
    }
    for (const r of this.rings) {
      r.r += (r.maxR - r.r) * 0.3;
      r.life--;
    }
    for (const t of this.texts) {
      t.y += t.vy * dt;
      t.vy *= 0.92;
      t.life--;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    this.rings = this.rings.filter((r) => r.life > 0);
    this.texts = this.texts.filter((t) => t.life > 0);
  }

  draw(ctx) {
    for (const p of this.particles) {
      ctx.globalAlpha = Math.min(1, p.life / 10);
      pxRect(ctx, p.x, p.y, p.size, p.size, p.color);
    }
    for (const r of this.rings) {
      ctx.globalAlpha = r.life / 12;
      pxRing(ctx, r.x, r.y, r.r, r.r * 0.5, r.color);
    }
    ctx.globalAlpha = 1;
    for (const t of this.texts) {
      ctx.globalAlpha = Math.min(1, t.life / 15);
      pxText(ctx, t.str, t.x, t.y, t.color, 'center');
    }
    ctx.globalAlpha = 1;
  }
}
