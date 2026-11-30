import { applyHit } from '../combat/combat.js';
import { STATE } from '../game/fighter.js';

// Moto del Piloto Azul: va rápido hacia adelante; si choca al rival (o apretás GOLPE)
// la moto EXPLOTA.
export const RIDE_TICKS = 240;   // 4 segundos de moto
export const PLANE_TICKS = 190;  // ~3 segundos de avión
const SPEED = 440;

export function startRide(f, world) {
  if (f.riding > 0) { explodeMoto(f, world); return true; }
  if (f.cooldowns.moto > 0) {
    world.effects.text(f.center.x, f.center.y - 44, `MOTO ${Math.ceil(f.cooldowns.moto / 60)}S`, '#9ad');
    return false;
  }
  f.riding = RIDE_TICKS;
  f.cooldowns.moto = 480;
  f.animOverride = 'ride';
  world.effects.dust(f.x, f.y, 8, -f.forward.x);
  world.effects.text(f.center.x, f.center.y - 44, '¡A LA MOTO!', '#bfe8ff');
  return true;
}

// AVIÓN: vuela un rato hacia adelante (W/S para subir y bajar) y después desaparece.
export function startPlane(f, world) {
  if (f.plane > 0) { endPlane(f, world); return true; }
  if (f.riding > 0) return false;
  if (f.cooldowns.moto > 0) {
    world.effects.text(f.center.x, f.center.y - 44, `AVION ${Math.ceil(f.cooldowns.moto / 60)}S`, '#9ad');
    return false;
  }
  f.plane = PLANE_TICKS;
  f.cooldowns.moto = 480;
  f.animOverride = 'ride';
  f.noGravity = true;
  f.flying = false;
  f.onGround = false;
  f.setLocalVel(f.facing * 300, -260); // despega
  world.effects.dust(f.x, f.y, 8, -f.forward.x);
  world.effects.text(f.center.x, f.center.y - 44, '¡AVION!', '#bfe8ff');
  return true;
}

function endPlane(f, world) {
  f.plane = 0;
  f.noGravity = false;
  f.animOverride = null;
  const c = f.center;
  world.effects.explosion(c.x, c.y + 10, 8);
  world.effects.text(c.x, c.y - 44, 'SE TERMINO EL AVION', '#cccccc');
}

function updatePlane(f, world) {
  f.plane--;
  if (f.state === STATE.HURT || f.isKO) { f.plane = 0; f.noGravity = false; f.animOverride = null; return explodeMoto(f, world); }
  if (f.state === STATE.ATTACK) { f.move = null; f.setState(STATE.FALL); return explodeMoto(f, world); }
  if (f.state === STATE.DASH) f.setState(STATE.FALL);
  const inp = f.lastIntent || {};
  const target = inp.jumpHeld || inp.up ? -230 : inp.down ? 230 : 0;
  f.vx = f.forward.x * 360;
  f.vy += (target - f.vy) * 0.15;
  // si choca con una pared, da la vuelta
  if (f.contacts.left || f.contacts.right) f.facing = -f.facing;
  if (f.stateTicks % 2 === 0) world.effects.puffs.push({ x: f.x - f.forward.x * 26, y: f.y - 12, vx: -f.forward.x * 40, vy: -5, r: 1.5, life: 18, max: 18 });
  if (hitsRival(f, world)) { f.plane = 0; f.noGravity = false; f.animOverride = null; return explodeMoto(f, world); }
  if (f.plane <= 0) endPlane(f, world);
}

function hitsRival(f, world) {
  const box = f.hurtbox;
  const front = { x: box.x - 16, y: box.y + box.h / 2, w: box.w + 32, h: box.h / 2 };
  for (const o of world.fighters) {
    if (o.team === f.team || o.isKO) continue;
    const h = o.hurtbox;
    if (front.x < h.x + h.w && front.x + front.w > h.x && front.y < h.y + h.h && front.y + front.h > h.y) return true;
  }
  return false;
}

export function updateRide(f, world) {
  if (f.plane > 0) return updatePlane(f, world);
  if (f.riding <= 0) return;
  f.riding--;
  // si lo golpean, la moto explota
  if (f.state === STATE.HURT || f.isKO) return explodeMoto(f, world);
  // GOLPE mientras maneja = detonar
  if (f.state === STATE.ATTACK) {
    f.move = null;
    f.setState(STATE.IDLE);
    return explodeMoto(f, world);
  }
  if (f.state === STATE.DASH) f.setState(STATE.IDLE);
  f.setLocalVel(f.facing * SPEED, f.lvy);
  if (f.stateTicks % 3 === 0 && f.onGround) world.effects.dust(f.x - f.forward.x * 18, f.y, 1, -f.forward.x);
  // ¿chocó al rival?
  if (hitsRival(f, world)) return explodeMoto(f, world);
  if (f.riding === 0) explodeMoto(f, world);
}

export function explodeMoto(f, world) {
  const p = f.localToWorld(f.facing * 12, -14);
  f.riding = 0;
  f.animOverride = null;
  world.effects.explosion(p.x, p.y, 48);
  world.camera.addShake(9);
  world.screenFlash = 4;
  world.impact = { x: p.x, y: p.y, ticks: 5 };
  for (const o of world.fighters) {
    if (o.team === f.team || o.isKO) continue;
    const c = o.center;
    if (Math.hypot(c.x - p.x, c.y - p.y) < 80) {
      const dir = Math.sign(c.x - p.x) || f.forward.x || 1;
      applyHit(f, o, { damage: 18, knockback: { x: 520, y: 420 }, hitstun: 44, hitstop: 12, shake: 6 }, world, c.x, c.y, dir);
    }
  }
  // el piloto sale volando para arriba
  f.vy = -420;
  f.vx = -f.forward.x * 140;
  f.onGround = false;
  f.flash = 6;
}
