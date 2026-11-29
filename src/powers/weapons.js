import { pxRect } from '../render/pixel.js';

// Armas del Explorador Verde. E cambia entre: sin arma -> espada -> bláster -> sin arma.
export const WEAPON_CYCLE = [null, 'espada', 'blaster'];
export const WEAPON_NAMES = { espada: 'ESPADA', blaster: 'BLASTER' };

export function cycleWeapon(f, world) {
  const i = WEAPON_CYCLE.indexOf(f.weapon);
  f.weapon = WEAPON_CYCLE[(i + 1) % WEAPON_CYCLE.length];
  const c = f.center;
  world.effects.ring(c.x, c.y, f.def.colors.accent, 20);
  world.effects.text(c.x, c.y - 44, f.weapon ? WEAPON_NAMES[f.weapon] : 'SIN ARMA', '#bfe8ff');
}

export const MAG_SIZE = 3;          // disparos antes de recargar
export const RELOAD_TICKS = 120;    // 2 segundos

// se llama cada tick (desde el archivo del Explorador)
export function updateAmmo(f) {
  if (f.ammo === undefined) f.ammo = MAG_SIZE;
  if (f.reload > 0 && --f.reload === 0) f.ammo = MAG_SIZE;
}

export function fireBullet(f, world) {
  if (f.ammo <= 0) return;
  f.ammo--;
  if (f.ammo === 0) {
    f.reload = RELOAD_TICKS;
    world.effects.text(f.center.x, f.center.y - 44, 'RECARGANDO', '#9fe8ff');
  }
  const hand = f.localToWorld(f.facing * 26, -42);
  const d = f.forward;
  world.effects.burst(hand.x, hand.y, 8, '#9fe8ff');
  world.projectiles.add({
    owner: f, kind: 'bullet', x: hand.x, y: hand.y, w: d.x ? 8 : 3, h: d.x ? 3 : 8,
    vx: d.x * 650, vy: d.y * 650, life: 70,
    hit: { damage: 4, knockback: { x: 110, y: 0 }, hitstun: 12, hitstop: 2, shake: 0.5 },
    draw(ctx, p) {
      pxRect(ctx, p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, '#9fe8ff');
      pxRect(ctx, p.x - 2, p.y - 1, 4, 2, '#ffffff');
    },
  });
}
