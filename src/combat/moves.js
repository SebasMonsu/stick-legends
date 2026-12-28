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
    hitbox: { x: 6, y: -50, w: 31, h: 23 }, lunge: 115, next: 'spin',
  },
  // 4º golpe del combo: patada giratoria
  spin: {
    anim: 'spinKick', startup: 6, active: 8, recovery: 18,
    damage: 9, knockback: { x: 470, y: 380 }, hitstun: 34, hitstop: 8, shake: 4,
    hitbox: { x: -14, y: -50, w: 48, h: 26 }, lunge: 60, smearColor: '#ffffff',
  },
  // abajo + golpe: barrida (después, golpe otra vez = gancho hacia arriba)
  sweep: {
    anim: 'sweep', startup: 6, active: 5, recovery: 16,
    damage: 6, knockback: { x: 90, y: 260 }, hitstun: 30, hitstop: 5, shake: 2,
    hitbox: { x: 4, y: -16, w: 34, h: 16 }, lunge: 90, next: 'uppercut',
  },
  uppercut: {
    anim: 'uppercut', startup: 5, active: 5, recovery: 20,
    damage: 9, knockback: { x: 90, y: 720 }, hitstun: 36, hitstop: 8, shake: 4,
    hitbox: { x: 2, y: -80, w: 24, h: 46 }, lunge: 40,
  },
  // impulso + golpe: rodillazo volador
  dashStrike: {
    anim: 'dashStrike', startup: 3, active: 8, recovery: 14,
    damage: 8, knockback: { x: 380, y: 220 }, hitstun: 26, hitstop: 6, shake: 3,
    hitbox: { x: 4, y: -44, w: 30, h: 26 }, lunge: 260,
  },
  // en el aire + abajo + golpe: patada en picada
  divekick: {
    anim: 'divekick', startup: 5, active: 40, recovery: 8, float: false,
    damage: 8, knockback: { x: 260, y: 300 }, hitstun: 26, hitstop: 6, shake: 3,
    hitbox: { x: 0, y: -22, w: 28, h: 26 }, lunge: 0, dive: true,
  },
  // en el aire + arriba + golpe: mortal con patada
  flipKick: {
    anim: 'flipKick', startup: 4, active: 12, recovery: 10,
    damage: 7, knockback: { x: 220, y: 520 }, hitstun: 28, hitstop: 6, shake: 2,
    hitbox: { x: -20, y: -62, w: 52, h: 52 }, lunge: 0,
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
