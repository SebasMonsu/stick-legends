import { CONFIG } from '../config.js';

// Geometría común a todos los escenarios: suelo, paredes laterales y techo.
// (el techo está debajo del HUD y permite caminar "de cabeza")
export const CEILING_Y = 64;

export function baseGeometry() {
  const G = CONFIG.GROUND_Y;
  const W = CONFIG.WORLD_WIDTH;
  return [
    { x: -40, y: G, w: W + 80, h: 80 },                          // suelo
    { x: -60, y: 0, w: 60 + CONFIG.STAGE_LEFT, h: CONFIG.HEIGHT }, // pared izquierda
    { x: CONFIG.STAGE_RIGHT, y: 0, w: 60 + W - CONFIG.STAGE_RIGHT, h: CONFIG.HEIGHT }, // pared derecha
    { x: -40, y: 0, w: W + 80, h: CEILING_Y },                    // techo
  ];
}
