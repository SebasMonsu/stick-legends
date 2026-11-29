import { pxRing, pxRect } from '../render/pixel.js';

// Portales del Rojo Portal: dos portales (A y B). Lo que entra por uno sale por el otro:
// luchadores (incluido el rival) y proyectiles.
const COLORS = ['#2ad1ff', '#ff7a2a'];
const RX = 9;
const RY = 24;

export class PortalSystem {
  constructor() {
    this.pairs = new Map(); // dueño -> [portalA, portalB]
  }

  clearAll() {
    this.pairs.clear();
  }

  place(owner, world) {
    const arr = this.pairs.get(owner) || [null, null];
    const i = owner.nextPortal || 0;
    const c = owner.center;
    arr[i] = { x: c.x, y: c.y, color: COLORS[i], born: world.time };
    owner.nextPortal = 1 - i;
    owner.portalLock = arr[i]; // no teletransportarse al instante por estar parado encima
    this.pairs.set(owner, arr);
    world.effects.ring(c.x, c.y, COLORS[i], 26);
    world.effects.spark(c.x, c.y, 1, 10, COLORS[i]);
  }

  clear(owner, world) {
    const arr = this.pairs.get(owner);
    if (arr) for (const p of arr) if (p) world.effects.ring(p.x, p.y, p.color, 20);
    this.pairs.delete(owner);
    owner.nextPortal = 0;
  }

  inside(p, x, y) {
    return Math.abs(x - p.x) < RX + 2 && Math.abs(y - p.y) < RY;
  }

  update(world) {
    for (const [, arr] of this.pairs) {
      if (!arr[0] || !arr[1]) continue;
      for (const f of world.fighters) {
        const c = f.center;
        if (f.portalLock) {
          if (!this.inside(f.portalLock, c.x, c.y)) f.portalLock = null;
          continue;
        }
        for (let i = 0; i < 2; i++) {
          if (!this.inside(arr[i], c.x, c.y)) continue;
          const to = arr[1 - i];
          f.x += to.x - c.x;
          f.y += to.y - c.y;
          f.portalLock = to;
          f.depenetrate(world);
          world.effects.ring(arr[i].x, arr[i].y, arr[i].color, 22);
          world.effects.ring(to.x, to.y, to.color, 22);
          break;
        }
      }
    }
  }

  teleportProjectile(p, world) {
    for (const [, arr] of this.pairs) {
      if (!arr[0] || !arr[1]) continue;
      if (p.portalLock) {
        if (!this.inside(p.portalLock, p.x, p.y)) p.portalLock = null;
        continue;
      }
      for (let i = 0; i < 2; i++) {
        if (!this.inside(arr[i], p.x, p.y)) continue;
        const to = arr[1 - i];
        p.x = to.x; p.y = to.y;
        p.portalLock = to;
        world.effects.ring(to.x, to.y, to.color, 16);
        return;
      }
    }
  }

  draw(ctx, time) {
    for (const [, arr] of this.pairs) {
      const linked = arr[0] && arr[1];
      for (const p of arr) {
        if (!p) continue;
        ctx.save();
        ctx.globalAlpha = linked ? 1 : 0.55;
        ctx.globalAlpha *= 0.35;
        for (let k = 0; k < 3; k++) pxRing(ctx, p.x, p.y, RX - 3 - k, RY - 5 - k * 2, p.color, 2);
        ctx.globalAlpha = linked ? 1 : 0.55;
        pxRing(ctx, p.x, p.y, RX, RY, p.color, 2);
        pxRing(ctx, p.x, p.y, RX + 1, RY + 1, '#ffffff', 1);
        for (let i = 0; i < 6; i++) {
          const a = time * 5 + (i / 6) * Math.PI * 2;
          pxRect(ctx, p.x + Math.cos(a) * (RX - 3), p.y + Math.sin(a) * (RY - 4), 2, 2, '#ffffff');
        }
        ctx.restore();
      }
    }
  }
}
