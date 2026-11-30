import { pxRing, pxRect, pxCircle } from '../render/pixel.js';

// Poderes del Reloj del Tiempo (personaje creado por Claude).
//  - Burbuja del tiempo (E): si toca al rival, lo congela 2 s (al JEFE, 1 s).
//    Mientras está congelado se le puede pegar: el retroceso se acumula y sale todo junto.
//  - Rebobinar (Q): vuelve a donde estaba hace 2 s y recupera la vida perdida en ese tiempo.
const HISTORY = 120; // 2 segundos

export function recordHistory(f) {
  if (!f.history) f.history = [];
  f.history.push({ x: f.x, y: f.y, health: f.health, grav: f.grav });
  if (f.history.length > HISTORY) f.history.shift();
}

export function throwTimeBubble(f, world) {
  const start = f.localToWorld(f.facing * 16, -40);
  const d = f.forward;
  world.projectiles.add({
    owner: f, kind: 'tiempo', x: start.x, y: start.y, w: 22, h: 22,
    vx: d.x * 300, vy: d.y * 300, life: 110, solid: true, noHit: true,
    update(p, dt, w) {
      p.x += p.vx * dt;
      p.y += p.vy * dt + Math.sin(p.age * 0.2) * 0.6;
      for (const o of w.fighters) {
        if (o.team === f.team || o.isKO) continue;
        const h = o.hurtbox;
        if (p.x + 11 < h.x || p.x - 11 > h.x + h.w || p.y + 11 < h.y || p.y - 11 > h.y + h.h) continue;
        o.frozen = o.def.boss ? 60 : 120;
        o.flash = 0;
        w.effects.ring(o.center.x, o.center.y, '#4fe3ff', 40);
        w.effects.text(o.center.x, o.center.y - 50, '¡CONGELADO!', '#4fe3ff');
        w.impact = { x: o.center.x, y: o.center.y, ticks: 3 };
        p.dead = true;
        return;
      }
    },
    draw(ctx, p, time) {
      ctx.save();
      ctx.globalAlpha = 0.3;
      pxCircle(ctx, p.x, p.y, 11, '#4fe3ff');
      ctx.globalAlpha = 1;
      pxRing(ctx, p.x, p.y, 11, 11, '#bff6ff', 1);
      // manecillas girando adentro
      const a = time * 8;
      for (let r = 0; r < 8; r++) pxRect(ctx, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 1, 1, '#ffd84a');
      for (let r = 0; r < 5; r++) pxRect(ctx, p.x + Math.cos(a / 12) * r, p.y + Math.sin(a / 12) * r, 1, 1, '#ffffff');
      ctx.restore();
    },
  });
}

export function rewind(f, world) {
  if (f.cooldowns.rewind > 0) {
    world.effects.text(f.center.x, f.center.y - 44, `REBOBINAR ${Math.ceil(f.cooldowns.rewind / 60)}S`, '#9ad');
    return false;
  }
  const h = f.history && f.history[0];
  if (!h) return false;
  f.cooldowns.rewind = 900; // 15 s
  const from = f.center;
  // rastro de "cinta rebobinándose" entre el lugar actual y el del pasado
  for (let i = 0; i < f.history.length; i += 8) {
    const s = f.history[i];
    world.effects.puffs.push({ x: s.x, y: s.y - 28, vx: 0, vy: -10, r: 3, life: 24, max: 24 });
  }
  world.effects.ring(from.x, from.y, '#4fe3ff', 30);
  f.setGravity(h.grav, world);
  f.x = h.x;
  f.y = h.y;
  f.vx = 0;
  f.vy = 0;
  const healed = Math.max(0, h.health - f.health);
  f.health = Math.max(f.health, h.health);
  f.history = [];
  f.depenetrate(world);
  f.move = null;
  f.setState('fall');
  world.effects.ring(f.center.x, f.center.y, '#ffd84a', 34);
  world.effects.text(f.center.x, f.center.y - 50, healed ? `¡REBOBINAR! +${Math.round(healed)}` : '¡REBOBINAR!', '#4fe3ff');
  return true;
}
