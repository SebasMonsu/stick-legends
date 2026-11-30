// Valores por defecto compartidos por todos los personajes.
export const DEFAULT_STATS = {
  maxHealth: 100,
  walkSpeed: 165,     // px/s
  groundAccel: 2200,
  airAccel: 1400,
  jumpVelocity: 640,
  airJumps: 1,        // saltos extra en el aire (1 = doble salto)
  dashSpeed: 480,     // "impulso"
  dashTicks: 10,
  dashCooldown: 30,
  dashInvulnTicks: 5,
  weight: 1.0,        // más peso = menos retroceso
  strength: 1.0,      // multiplica daño y retroceso de sus golpes (súper fuerza > 1)
  damageTaken: 1.0,   // multiplica el daño que recibe (< 1 = más resistente)
  energyRegen: 14,    // energía por segundo (la gastan los poderes)
  canFly: false,      // vuela al saltar en el aire sin saltos restantes
  flySpeed: 230,
  flyCost: 22,        // energía por segundo volando
  wallWalk: false,    // camina por paredes y techo
  wallTime: 300,      // ticks máximos fuera del piso normal (5 s); después se cae
  wallCooldown: 120,  // espera antes de poder volver a subir (2 s)
};

// Formato ESTÁNDAR de hoja de sprites: una fila por animación, frames de izquierda
// a derecha, el personaje mirando a la DERECHA, pies apoyados en el ancla.
// Podés cambiar cualquier fila/cantidad desde el archivo de cada personaje.
export const STANDARD_ANIMATIONS = {
  idle:      { row: 0,  count: 4, fps: 6 },
  walk:      { row: 1,  count: 6, fps: 10 },
  jump:      { row: 2,  count: 2, fps: 8, loop: false },
  fall:      { row: 3,  count: 2, fps: 8 },
  dash:      { row: 4,  count: 3, fps: 18, loop: false },
  attack1:   { row: 5,  count: 4, loop: false },
  attack2:   { row: 6,  count: 4, loop: false },
  attack3:   { row: 7,  count: 5, loop: false },
  airAttack: { row: 8,  count: 4, loop: false },
  hurt:      { row: 9,  count: 2, fps: 8, loop: false },
  ko:        { row: 10, count: 3, fps: 6, loop: false },
};

export const DEFAULT_SPRITE = {
  frameWidth: 96,
  frameHeight: 96,
  anchorX: 48,  // punto entre los pies, dentro del frame
  anchorY: 95,
  scale: 1,
};

// Arma la definición final de un personaje a partir de lo que escribas en su archivo.
export function defineCharacter(def) {
  const sprite = def.sprite === false ? null : {
    src: `assets/sprites/${def.id}/sheet.png`,
    ...DEFAULT_SPRITE,
    ...def.sprite,
    animations: { ...STANDARD_ANIMATIONS, ...(def.sprite && def.sprite.animations) },
  };
  return {
    shortName: def.name,
    powers: [],          // texto que se muestra en el menú
    buttons: ['PODER', null], // nombre de los botones de poder en el celular (null = sin botón)
    role: null,          // 'enemigo' para el villano
    accessories: [],
    moves: {},
    special: null,       // poder con E / J
    specialDown: null,   // poder con abajo + E / J
    ...def,
    colors: { body: '#111', bodyBack: '#2a2a2a', accent: '#c22', accent2: '#ffd23f', outline: null, ...def.colors },
    stats: { ...DEFAULT_STATS, ...def.stats },
    body: { w: 20, h: 56, ...def.body },
    sprite,
  };
}
