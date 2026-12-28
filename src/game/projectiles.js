import { overlap } from './level.js';
import { applyHit } from '../combat/combat.js';
import { glow } from '../render/light.js';

// Proyectiles y rayos (láser, aureola, balas...). Cada uno es un objeto con:
//   x, y (centro), w, h, vx, vy, owner, hit { damage, knockback, hitstun, hitstop }
//   life (ticks), pierce (atraviesa rivales), solid (se rompe contra paredes, por defecto sí)
//   rehit (ticks para volver a golpear al mismo rival), update(p, dt, world), draw(ctx, p, time), onDead(p, world)
export class Projectiles {
  constructor() {
    this.list = [];
  }

  add(p) {
    p.hits = new Map();
    if (p.z === undefined) p.z = (p.owner && p.owner.z) || 0;
    p.age = 0;
    p.dead = false;
    this.list.push(p);
    return p;
  }

  clear() {
    this.list.length = 0;
  }

  box(p) {
    return { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h };
  }

  update(dt, world) {
    for (const p of this.list) {
      p.age++;
      if (p.update) p.update(p, dt, world);
      else { p.x += p.vx * dt; p.y += p.vy * dt; }
      if (p.dead) continue;
      world.portals.teleportProjectile(p, world);
      const box = this.box(p);
      if (p.solid !== false && world.level.solids.some((s) => !s.oneWay && overlap(box, s))) {
        p.dead = true;
        world.effects.spark(p.x, p.y, -Math.sign(p.vx) || 1, 6, '#ffffff');
        continue;
      }
      for (const f of (world.lava ? world.fighters.concat(world.lava.targets()) : world.fighters)) {
        if (p.noHit) break;
        if (f === p.owner || (p.owner && f.team === p.owner.team) || f.isKO) continue;
        const last = p.hits.get(f);
        if (last !== undefined && (!p.rehit || p.age - last < p.rehit)) continue;
        if (!overlap(box, f.hurtbox)) continue;
        if (Math.abs((f.z || 0) - p.z) > 40) continue;
        // escudo espejo: devuelve el proyectil
        if (f.shield > 0 && f.shieldReflect && !p.noReflect) {
          p.vx = -p.vx; p.vy = -p.vy; p.owner = f; p.hits.clear(); p.portalLock = null;
          world.effects.ring(p.x, p.y, '#bff6ff', 16);
          break;
        }
        p.hits.set(f, p.age);
        const dir = p.dir || Math.sign(p.vx) || Math.sign(f.center.x - p.x) || 1;
        applyHit(p.owner, f, p.hit, world, f.center.x - dir * 6, p.y, dir);
        if (!p.pierce) p.dead = true;
      }
      if (--p.life <= 0) p.dead = true;
    }
    for (const p of this.list) if (p.dead && p.onDead) p.onDead(p, world);
    this.list = this.list.filter((p) => !p.dead);
  }

  draw(ctx, time, xf = null) {
    for (const p of this.list) {
      if (xf) { ctx.save(); if (xf(ctx, p.x, p.y, p.z) !== false) this.drawOne(ctx, p, time); ctx.restore(); continue; }
      this.drawOne(ctx, p, time);
    }
  }

  drawOne(ctx, p, time) {
    {
      if (p.glowColor) glow(ctx, p.x, p.y, Math.max(p.w, p.h) * 2.2, p.glowColor, 0.55);
      if (p.draw) p.draw(ctx, p, time);
    }
  }
}
