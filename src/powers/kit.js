import { pxCircle, pxRect, pxLine, pxRing } from '../render/pixel.js';
import { applyHit } from '../combat/combat.js';
import { glow, glowLine } from '../render/light.js';

// KIT DE PODERES: piezas reutilizables para armar personajes rápido.
// Cada personaje nuevo combina estas funciones en su archivo.

const enemies = (f, world) => world.fighters.filter((o) => o.team !== f.team && !o.isKO);
const nearestEnemy = (f, world) => {
  let best = null;
  for (const o of enemies(f, world)) if (!best || Math.abs(o.x - f.x) < Math.abs(best.x - f.x)) best = o;
  return best;
};

// Crea un movimiento de "poder" (sin golpe cuerpo a cuerpo) que ejecuta fn al activarse.
export function power(label, cooldown, fn, { anim = 'cast', startup = 8, recovery = 12, float = false, cost = 0 } = {}) {
  return { anim, startup, active: 1, recovery, hitbox: null, smear: false, cooldown, label, onActive: fn, float, cost };
}
export const use = (name) => (f, world) => f.startMove(name, world);

// ---- disparo: { speed, up (0..1 hacia arriba), gravity, size, color, color2, damage, kb, hitstun,
//                 count, spread, life, explode, homing, pierce, onHitTarget(f, t, world), trail }
export function shoot(f, world, o = {}) {
  const count = o.count || 1;
  for (let i = 0; i < count; i++) {
    const spread = count > 1 ? (i - (count - 1) / 2) * (o.spread ?? 0.18) : 0;
    const start = f.localToWorld(f.facing * 16, -(o.height ?? 40));
    const d = f.forward;
    const up = (o.up || 0) + spread;
    const sp = o.speed ?? 480;
    const size = o.size ?? 5;
    world.projectiles.add({
      owner: f, kind: o.kind || 'kit', x: start.x, y: start.y, w: size * 2, h: size * 2,
      vx: d.x * sp, vy: -up * sp, life: o.life ?? 90, pierce: !!o.pierce, solid: o.solid ?? true,
      hit: { damage: o.damage ?? 6, knockback: o.kb ?? { x: 180, y: 100 }, hitstun: o.hitstun ?? 16, hitstop: o.hitstop ?? 4, shake: o.shake ?? 1, explode: o.explode,
        onHit: o.onHitTarget ? (a, t, w) => o.onHitTarget(a, t, w) : undefined },
      update(p, dt, w) {
        if (o.gravity) p.vy += o.gravity * dt;
        if (o.homing && p.age > 8) {
          const t = nearestEnemy(f, w);
          if (t && !(t.invisible > 0)) {
            const c = t.center;
            const L = Math.hypot(c.x - p.x, c.y - p.y) || 1;
            p.vx += ((c.x - p.x) / L) * o.homing * dt;
            p.vy += ((c.y - p.y) / L) * o.homing * dt;
            const v = Math.hypot(p.vx, p.vy) || 1;
            p.vx = (p.vx / v) * sp; p.vy = (p.vy / v) * sp;
          }
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (o.trail && p.age % 2 === 0) w.effects.particles.push({ x: p.x, y: p.y, vx: 0, vy: 0, life: 10, size: 2, color: o.trail, gravity: 0 });
      },
      glowColor: o.color || '#ffd84a',
      netShape: o.netShape, // forma para los celulares de la sala ('n' = nacho)
      onDead(p, w) { if (o.blastOnEnd) areaBlast(f, w, { x: p.x, y: p.y, ...o.blastOnEnd }); },
      draw(ctx, p, time) {
        if (o.draw) return o.draw(ctx, p, time);
        pxCircle(ctx, p.x, p.y, size + 1, o.color2 || '#ffffff');
        pxCircle(ctx, p.x, p.y, size, o.color || '#ffd84a');
        pxRect(ctx, p.x - 1, p.y - 2, 2, 2, '#ffffff');
      },
    });
  }
}

// ---- explosión alrededor (o en {x,y}) que golpea a los enemigos cercanos
export function areaBlast(f, world, o = {}) {
  const x = o.x ?? f.center.x;
  const y = o.y ?? f.center.y;
  const r = o.radius ?? 70;
  world.effects.explosion(x, y, o.size ?? r * 0.5);
  if (o.color) world.effects.ring(x, y, o.color, r);
  world.camera.addShake(o.shake ?? 5);
  for (const t of enemies(f, world)) {
    const c = t.center;
    if (Math.hypot(c.x - x, c.y - y) > r) continue;
    applyHit(f, t, { damage: o.damage ?? 10, knockback: o.kb ?? { x: 320, y: 320 }, hitstun: 30, hitstop: 8, shake: 3, onHit: o.onHitTarget }, world, c.x, c.y, Math.sign(c.x - x) || f.facing);
  }
}

// ---- onda que empuja a todos lejos
export function pushWave(f, world, o = {}) {
  const c = f.center;
  world.effects.ring(c.x, c.y, o.color || '#ffffff', o.radius ?? 120);
  world.effects.ring(c.x, c.y, o.color || '#ffffff', (o.radius ?? 120) * 0.6);
  for (const t of enemies(f, world)) {
    const tc = t.center;
    if (Math.hypot(tc.x - c.x, tc.y - c.y) > (o.radius ?? 120)) continue;
    applyHit(f, t, { damage: o.damage ?? 5, knockback: { x: o.force ?? 520, y: 260 }, hitstun: 26, hitstop: 5, shake: 3 }, world, tc.x, tc.y, Math.sign(tc.x - c.x) || f.facing);
  }
}

// ---- trae al enemigo más cercano hacia uno
export function pullIn(f, world, o = {}) {
  const t = nearestEnemy(f, world);
  if (!t || t.invisible > 0) return;
  const dir = Math.sign(f.x - t.x) || 1;
  world.effects.ring(t.center.x, t.center.y, o.color || '#ff4a4a', 26);
  applyHit(f, t, { damage: o.damage ?? 3, knockback: { x: 0, y: 0 }, hitstun: 26, hitstop: 2 }, world, t.center.x, t.center.y, dir);
  t.vx = dir * (o.speed ?? 620);
  t.vy = -160;
  t.onGround = false;
}

// ---- rayo que cae del cielo sobre el enemigo (con aviso)
export function lightning(f, world, o = {}) {
  const t = nearestEnemy(f, world);
  if (!t) return;
  const x = t.invisible > 0 ? t.x + (Math.random() - 0.5) * 200 : t.x;
  const gy = world.level.groundBelow(x, t.y - 10) ?? t.y;
  world.projectiles.add({
    owner: f, kind: 'rayo', x, y: gy - 40, w: 26, h: 90, life: 40, solid: false, noHit: true,
    update(p, dt, w) {
      if (p.age === 24) {
        w.effects.explosion(x, gy - 10, 18);
        w.screenFlash = 3;
        w.camera.addShake(5);
        for (const e of enemies(f, w)) {
          if (Math.abs(e.x - x) < 26 && Math.abs(e.y - gy) < 120) {
            applyHit(f, e, { damage: o.damage ?? 14, knockback: { x: 120, y: 380 }, hitstun: 34, hitstop: 10, shake: 4 }, w, e.center.x, e.center.y, f.facing);
          }
        }
      }
    },
    draw(ctx, p, time) {
      if (p.age < 24) {
        // aviso: círculo en el piso
        if (Math.floor(time * 20) % 2) pxRing(ctx, x, gy - 2, 16, 4, o.color || '#ffe84a', 2);
        return;
      }
      if (p.age > 32) return;
      glowLine(ctx, x, 64, x, gy, 10, o.color || '#ffe84a', 0.7);
      glow(ctx, x, gy - 6, 40, '#ffffff', 0.6);
      let lx = x;
      for (let y = 64; y < gy; y += 12) {
        const nx = x + (Math.random() - 0.5) * 16;
        pxLine(ctx, lx, y, nx, y + 12, 3, '#ffffff');
        pxLine(ctx, lx + 2, y, nx + 2, y + 12, 1, o.color || '#ffe84a');
        lx = nx;
      }
    },
  });
}

// ---- teletransportes
export function teleportBehind(f, world) {
  const t = nearestEnemy(f, world);
  if (!t || t.invisible > 0) return;
  world.effects.explosion(f.center.x, f.center.y, 8);
  f.x = t.x - (t.facing || 1) * 34;
  f.y = t.y;
  f.facing = Math.sign(t.x - f.x) || 1;
  f.depenetrate(world);
  world.effects.ring(f.center.x, f.center.y, '#c78bff', 24);
}

export function blink(f, world, dist = 160) {
  const from = f.center;
  const L = world.level.ray(from.x, from.y, f.forward.x, 0, dist);
  world.effects.explosion(from.x, from.y, 8);
  f.x += f.forward.x * Math.max(0, L - 16);
  f.depenetrate(world);
  world.effects.ring(f.center.x, f.center.y, '#c78bff', 24);
}

// ---- corte veloz: avanza de golpe y lastima a todos en el camino
export function dashStrike(f, world, o = {}) {
  const from = f.center;
  const dist = world.level.ray(from.x, from.y, f.forward.x, 0, o.distance ?? 170);
  const x0 = f.x;
  f.x += f.forward.x * Math.max(0, dist - 16);
  f.depenetrate(world);
  const lo = Math.min(x0, f.x) - 10;
  const hi = Math.max(x0, f.x) + 10;
  for (let x = lo; x < hi; x += 10) world.effects.particles.push({ x, y: from.y + (Math.random() - 0.5) * 10, vx: 0, vy: 0, life: 14, size: 2, color: o.color || '#ffffff', gravity: 0 });
  for (const t of enemies(f, world)) {
    if (t.x < lo || t.x > hi || Math.abs(t.center.y - from.y) > 40) continue;
    applyHit(f, t, { damage: o.damage ?? 12, knockback: { x: 300, y: 200 }, hitstun: 30, hitstop: 10, shake: 4 }, world, t.center.x, t.center.y, f.forward.x);
  }
}

// ---- curarse
export function heal(f, world, amount = 20) {
  const before = f.health;
  f.health = Math.min(f.stats.maxHealth, f.health + amount);
  const c = f.center;
  for (let i = 0; i < 10; i++) world.effects.particles.push({ x: c.x + (Math.random() - 0.5) * 24, y: c.y + 20, vx: 0, vy: -60 - Math.random() * 40, life: 30, size: 2, color: '#5dff9a', gravity: 0 });
  world.effects.text(c.x, c.y - 44, `+${Math.round(f.health - before)}`, '#5dff9a');
}

// ---- escudo: bloquea golpes (reflect = además devuelve los proyectiles)
export function shield(f, world, ticks = 120, color = '#7fd4ff', reflect = false) {
  f.shield = ticks;
  f.shieldColor = color;
  f.shieldReflect = reflect;
  world.effects.ring(f.center.x, f.center.y, color, 30);
}

// ---- veneno / quemadura: daño cada medio segundo
export function poison(t, ticks = 180, dmg = 2, color = '#7fe85a') {
  t.poison = { ticks, dmg, color };
}

// ===== piezas extra (pack de 28) =====

// lluvia de cosas que caen sobre el rival
export function rainOn(f, world, o = {}) {
  const t = nearestEnemy(f, world);
  if (!t) return;
  const n = o.count ?? 3;
  for (let i = 0; i < n; i++) {
    world.projectiles.add({
      owner: f, kind: 'lluvia', x: t.x + (i - (n - 1) / 2) * 18, y: 72, w: 8, h: 14, vx: 0, vy: 380 + i * 70, life: 90, solid: true,
      hit: { damage: o.damage ?? 5, knockback: { x: 80, y: 120 }, hitstun: 18, hitstop: 4, shake: 1 },
      draw(ctx, p) { pxRect(ctx, p.x - 1, p.y - 7, 3, 14, o.color || '#ffffff'); pxRect(ctx, p.x - 2, p.y + 5, 5, 3, o.color2 || '#888888'); },
    });
  }
}

// ralentizar a un rival
export function slow(t, world, ticks = 150, factor = 0.5) {
  const b = t.baseStats;
  t.applyBuff({ ticks, label: 'LENTO', color: '#9ad', stats: { walkSpeed: b.walkSpeed * factor, dashSpeed: b.dashSpeed * factor, jumpVelocity: b.jumpVelocity * 0.85 } }, world);
}

// aturdir: queda quieto un rato
export function stun(t, world, ticks = 45) {
  t.frozen = t.def.boss ? Math.round(ticks / 2) : ticks;
  world.effects.text(t.center.x, t.center.y - 50, '¡ATURDIDO!', '#ffe84a');
}

// cambiar de lugar con el rival
export function swapPlaces(f, world) {
  const t = nearestEnemy(f, world);
  if (!t || t.invisible > 0) return;
  const a = { x: f.x, y: f.y };
  world.effects.ring(f.center.x, f.center.y, '#ff4a8a', 26);
  world.effects.ring(t.center.x, t.center.y, '#ff4a8a', 26);
  f.x = t.x; f.y = t.y;
  t.x = a.x; t.y = a.y;
  f.depenetrate(world);
  t.depenetrate(world);
  world.effects.text(f.center.x, f.center.y - 50, '¡CAMBIO!', '#ff4a8a');
}

// dejar a los rivales sin energía
export function drainEnergy(f, world) {
  for (const t of enemies(f, world)) {
    t.energy = 0;
    world.effects.text(t.center.x, t.center.y - 50, 'SIN ENERGIA', '#5dff9a');
    world.effects.ring(t.center.x, t.center.y, '#5dff9a', 24);
  }
}

// mejora propia
export function selfBuff(f, world, label, ticks, stats, color = '#ffffff') {
  f.applyBuff({ ticks, label, color, trail: true, stats: stats(f.baseStats) }, world);
}

// hacerse invisible
export function goInvisible(f, world, ticks = 180) {
  f.invisible = ticks;
  world.effects.explosion(f.center.x, f.center.y, 8);
}

// ráfaga de golpes (golpe múltiple)
export function flurryMove(label, cooldown, o = {}) {
  return {
    anim: 'flurry', startup: 3, active: o.active ?? 24, recovery: 10, hitInterval: 3, smear: false, cooldown, label,
    damage: o.damage ?? 2, knockback: { x: 50, y: 0 }, hitstun: 10, hitstop: 1, shake: 0.4, lunge: o.lunge ?? 280,
    hitbox: { x: 4, y: -56, w: 30, h: 30 },
  };
}

// mordida / golpe fuerte que puede robar vida
export function biteMove(label, cooldown, damage = 10, lifesteal = 0) {
  return {
    anim: 'attack1', startup: 6, active: 4, recovery: 14, cooldown, label,
    damage, knockback: { x: 200, y: 80 }, hitstun: 24, hitstop: 8, shake: 2, lunge: 220,
    hitbox: { x: 4, y: -60, w: 30, h: 22 },
    onHit: lifesteal ? (a, t, w) => heal(a, w, lifesteal) : undefined,
  };
}

// boomerang genérico (sale y vuelve): { flag, damage, color, color2, size }
import { throwBoomerang } from './boomerang.js';
export function boomerang(f, world, o = {}) {
  const flag = o.flag || 'boomOut';
  if (f[flag]) return;
  throwBoomerang(f, world, {
    kind: 'boomerang', flag, height: 40, w: (o.size ?? 6) * 3, h: (o.size ?? 6) * 3,
    hit: { damage: o.damage ?? 7, knockback: { x: 240, y: 150 }, hitstun: 20, hitstop: 5, shake: 1.5 },
    draw(ctx, p, time) {
      const a = time * 22;
      const r = o.size ?? 6;
      pxCircle(ctx, p.x, p.y, r, o.color2 || '#3a3a3a');
      pxCircle(ctx, p.x, p.y, r - 2, o.color || '#c0c0c0');
      pxRect(ctx, p.x + Math.cos(a) * r - 1, p.y + Math.sin(a) * r - 1, 3, 3, '#ffffff');
    },
  });
}
