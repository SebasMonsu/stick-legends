// Ajustes globales del juego. Todas las distancias están en "píxeles de juego"
// (la resolución interna), y las velocidades en píxeles por segundo.
export const CONFIG = {
  WIDTH: 480,          // resolución interna (se escala x2, x3, x4... sin blur)
  HEIGHT: 270,
  FIXED_DT: 1 / 60,    // la lógica corre siempre a 60 ticks por segundo

  GROUND_Y: 232,       // altura del suelo (los pies de los personajes)
  STAGE_LEFT: 12,      // paredes invisibles del escenario
  STAGE_RIGHT: 468,

  GRAVITY: 1500,
  FALL_GRAVITY_MULT: 1.35,  // caer es un poco más rápido que subir (se siente mejor)
  JUMP_CUT_GRAVITY_MULT: 2.4, // si soltás el salto antes, el salto es más corto
  MAX_FALL_SPEED: 620,

  COYOTE_TICKS: 6,     // podés saltar unos frames después de dejar el borde
  JUMP_BUFFER_TICKS: 7, // si apretás saltar justo antes de tocar el suelo, igual salta

  BODY_WIDTH: 14,      // caja de colisión/daño por defecto (hurtbox)
  BODY_HEIGHT: 38,

  ROUND_RESET_TICKS: 150,
};
