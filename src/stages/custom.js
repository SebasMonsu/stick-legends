import { STAGES } from './index.js';
import { baseGeometry, drawPieces } from './geometry.js';

// Mapas creados por el jugador (botón "CREAR MAPA").
// Se guardan en este navegador (localStorage). Cada mapa es:
//   { id, name, theme (índice del fondo en STAGES), pieces: [{x,y,w,h,oneWay}] }
const KEY = 'stick-legends-mapas';
export const MAX_MAPS = 12;

export function loadCustomMaps() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(list) ? list.filter((m) => m && Array.isArray(m.pieces)) : [];
  } catch {
    return [];
  }
}

export function saveCustomMaps(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX_MAPS)));
    return true;
  } catch {
    return false;
  }
}

// Arma un escenario jugable a partir de un mapa creado: usa el fondo elegido
// y en lugar de las plataformas originales pone las que dibujó el jugador.
export function buildCustomStage(map) {
  const theme = STAGES[map.theme] || STAGES[0];
  return {
    name: map.name,
    custom: true,
    themeIndex: map.theme | 0,
    pieces: map.pieces,
    layers: theme.layers,
    palette: theme.palette,
    tint: theme.tint,
    geometry: [...baseGeometry(), ...map.pieces.map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h, oneWay: !!p.oneWay, type: p.type || null }))],
    paintGeometry(ctx, rnd) {
      if (theme.paintCeiling) theme.paintCeiling(ctx, rnd);
      drawPieces(ctx, map.pieces, theme.palette);
    },
  };
}
