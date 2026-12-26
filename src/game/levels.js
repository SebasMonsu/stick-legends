// NIVELES: cada dispositivo (compu o celular) guarda su experiencia y su nivel.
// Se gana experiencia jugando: ganar rondas en FIESTA, derrotar jefes, etc.
import { addCoins } from './shop.js';

const KEY = 'stick-legends-nivel';

let xp = 0;
try { xp = Math.max(0, Number(localStorage.getItem(KEY)) || 0); } catch { xp = 0; }

// nivel 2 con 40 xp, 3 con 160, 4 con 360, 5 con 640... (cada vez cuesta más)
export function levelOf(points) {
  return Math.floor(Math.sqrt(Math.max(0, points) / 40)) + 1;
}

const xpForLevel = (lv) => 40 * (lv - 1) * (lv - 1);

export function myXp() { return xp; }
export function myLevel() { return levelOf(xp); }

// avance dentro del nivel actual (0..1)
export function levelProgress(points = xp) {
  const lv = levelOf(points);
  const a = xpForLevel(lv);
  const b = xpForLevel(lv + 1);
  return (points - a) / (b - a);
}

// suma experiencia; devuelve el nivel nuevo si subió (o 0)
export function addXp(n, withCoins = true) {
  if (!(n > 0)) return 0;
  if (withCoins) addCoins(n); // jugando también ganás dinero (lo mismo que la experiencia)
  const before = levelOf(xp);
  xp += Math.round(n);
  try { localStorage.setItem(KEY, String(xp)); } catch { /* nada */ }
  const after = levelOf(xp);
  return after > before ? after : 0;
}
