// Ajustes globales del juego. Todas las distancias están en "píxeles de juego"
// (la resolución interna), y las velocidades en píxeles por segundo.
export const CONFIG = {
  WIDTH: 640,          // resolución interna (se escala x2, x3... sin blur). 640x360 -> 1280x720 / 1920x1080
  HEIGHT: 360,
  FIXED_DT: 1 / 60,    // la lógica corre siempre a 60 ticks por segundo

  WORLD_WIDTH: 1000,   // ancho del escenario (la cámara lo recorre siguiendo la pelea)
  GROUND_Y: 318,       // altura del suelo (los pies de los personajes)
  STAGE_LEFT: 16,      // paredes invisibles
  STAGE_RIGHT: 984,
  MAX_SEPARATION: 560, // distancia máxima entre luchadores (para que ambos entren en cámara)

  GRAVITY: 2200,
  FALL_GRAVITY_MULT: 1.35,    // caer es un poco más rápido que subir
  JUMP_CUT_GRAVITY_MULT: 2.4, // si soltás saltar antes, el salto es más corto
  MAX_FALL_SPEED: 900,

  COYOTE_TICKS: 6,      // podés saltar unos frames después de dejar el borde
  JUMP_BUFFER_TICKS: 7, // si apretás saltar justo antes de tocar el suelo, igual salta

  ROUNDS_TO_WIN: 2,
  ROUND_INTRO_TICKS: 80,
  ROUND_RESET_TICKS: 170,
};

// Ancho del mapa de la pelea actual (en FIESTA con muchos jugadores el mapa es más ancho).
export const BASE_WORLD_WIDTH = 1000;
export function setWorldWidth(w) {
  CONFIG.WORLD_WIDTH = w;
  CONFIG.STAGE_RIGHT = w - 16;
}

// Cuánto mide el mapa según la cantidad de luchadores: 2 = normal, 20 = casi el triple.
export function worldWidthFor(players) {
  return Math.min(2900, BASE_WORLD_WIDTH + Math.max(0, players - 2) * 110);
}
