// Movimientos de ataque definidos como DATOS. Los tiempos están en ticks (1/60 s).
//
//   startup  : frames antes de que el golpe sea activo
//   active   : frames en los que el hitbox puede pegar
//   recovery : frames de recuperación (vulnerable)
//   hitbox   : rectángulo relativo a los pies del atacante, mirando a la derecha
//              (x hacia adelante, y negativo = hacia arriba)
//   knockback: {x, y} velocidad de retroceso que recibe el rival (y = hacia arriba)
//   hitstun  : ticks que el rival queda aturdido
//   hitstop  : ticks de "congelamiento" de impacto (da peso al golpe)
//   lunge    : impulso hacia adelante al empezar el ataque
//   next     : siguiente golpe del combo si se vuelve a apretar ataque
//   anim     : nombre de la animación a usar
export const BASE_MOVES = {
  jab1: {
    anim: 'attack1', startup: 4, active: 3, recovery: 10,
    damage: 5, knockback: { x: 130, y: 0 }, hitstun: 16, hitstop: 4, shake: 1,
    hitbox: { x: 7, y: -50, w: 26, h: 14 }, lunge: 70, next: 'jab2',
  },
  jab2: {
    anim: 'attack2', startup: 4, active: 3, recovery: 12,
    damage: 6, knockback: { x: 160, y: 0 }, hitstun: 18, hitstop: 5, shake: 1.5,
    hitbox: { x: 7, y: -50, w: 27, h: 14 }, lunge: 85, next: 'jab3',
  },
  jab3: {
    anim: 'attack3', startup: 7, active: 4, recovery: 18,
    damage: 10, knockback: { x: 430, y: 400 }, hitstun: 32, hitstop: 8, shake: 4,
    hitbox: { x: 6, y: -50, w: 31, h: 23 }, lunge: 115,
  },
  air: {
    anim: 'airAttack', startup: 4, active: 7, recovery: 12,
    damage: 7, knockback: { x: 275, y: 200 }, hitstun: 22, hitstop: 6, shake: 2,
    hitbox: { x: 3, y: -33, w: 28, h: 25 }, lunge: 0,
  },
};

// Combina movimientos base con los cambios de cada personaje (o de un arma).
// Campos extra posibles en un movimiento:
//   hitbox: null      -> no golpea cuerpo a cuerpo (ej. disparos, poderes)
//   hitInterval       -> golpe múltiple: vuelve a pegar cada N ticks mientras está activo
//   float             -> no cae mientras dura (ej. disparar el láser en el aire)
//   cost / cooldown   -> energía que gasta / ticks hasta poder repetirlo
//   onStart(f, world), onActive(f, world), onTick(f, world, tick) -> lógica del poder
//   smear / smearColor -> estela del golpe
export function resolveMoves(overrides = {}, base = BASE_MOVES) {
  const moves = {};
  for (const name of new Set([...Object.keys(base), ...Object.keys(overrides)])) {
    const b = base[name] || {};
    const o = overrides[name] || {};
    const hitbox = o.hitbox === null ? null : (b.hitbox || o.hitbox) ? { ...b.hitbox, ...o.hitbox } : null;
    moves[name] = {
      ...b, ...o,
      knockback: { x: 0, y: 0, ...b.knockback, ...o.knockback },
      hitbox,
      name,
    };
  }
  return moves;
}
