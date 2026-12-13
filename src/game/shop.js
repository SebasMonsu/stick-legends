// TIENDA: cada dispositivo (compu o celular) guarda su dinero, sus personajes comprados
// y las mejoras de cada personaje (por separado). Todo queda guardado en este dispositivo.
import { CHARACTERS } from '../characters/index.js';

const KEY = 'stick-legends-tienda';
export const FREE_COUNT = 6;          // los primeros 6 personajes son gratis
export const MAX_UPGRADE = 5;         // cada mejora llega hasta el nivel 5
export const UPGRADES = [
  { key: 'vida', name: 'VIDA', per: 0.10 },      // +10% de vida por nivel
  { key: 'fuerza', name: 'FUERZA', per: 0.08 },  // +8% de daño por nivel
  { key: 'vel', name: 'VELOC', per: 0.06 },      // +6% de velocidad por nivel
];

let data = { coins: 0, owned: [], up: {} };
try {
  const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (raw && typeof raw === 'object') {
    data.coins = Math.max(0, Number(raw.coins) || 0);
    data.owned = Array.isArray(raw.owned) ? raw.owned.filter((x) => typeof x === 'string') : [];
    data.up = raw.up && typeof raw.up === 'object' ? raw.up : {};
  }
} catch { /* nada */ }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* nada */ }
}

export function coins() { return data.coins; }

export function addCoins(n) {
  if (!(n > 0)) return;
  data.coins += Math.round(n);
  save();
}

// precio de un personaje: más caro cuanto más atrás está en la lista
export function priceOf(i) {
  if (i < FREE_COUNT) return 0;
  return 100 + Math.floor(i / 18) * 50;
}

export function isOwned(i) {
  const ch = CHARACTERS[i];
  if (!ch) return false;
  if (i < FREE_COUNT || ch.secret) return true; // los secretos se consiguen con código
  return data.owned.includes(ch.id);
}

// compra un personaje: devuelve '' si salió bien, o el motivo
export function buyCharacter(i) {
  if (isOwned(i)) return '';
  const p = priceOf(i);
  if (data.coins < p) return `TE FALTAN $${p - data.coins}`;
  data.coins -= p;
  data.owned.push(CHARACTERS[i].id);
  save();
  return '';
}

// niveles de mejora de un personaje: [vida, fuerza, velocidad]
export function upgradesOf(i) {
  const ch = CHARACTERS[i];
  const u = (ch && data.up[ch.id]) || [];
  return UPGRADES.map((_, k) => Math.max(0, Math.min(MAX_UPGRADE, u[k] | 0)));
}

export function upgradePrice(level) {
  return 60 * (level + 1);
}

export function buyUpgrade(i, k) {
  if (!isOwned(i)) return 'PRIMERO COMPRA EL PERSONAJE';
  const u = upgradesOf(i);
  if (u[k] >= MAX_UPGRADE) return 'YA ESTA AL MAXIMO';
  const p = upgradePrice(u[k]);
  if (data.coins < p) return `TE FALTAN $${p - data.coins}`;
  data.coins -= p;
  u[k]++;
  data.up[CHARACTERS[i].id] = u;
  save();
  return '';
}

// aplica las mejoras a un luchador (una sola vez)
export function applyUpgrades(f, levels) {
  if (!f || f.upgraded || !Array.isArray(levels)) return;
  const [v, s, sp] = levels.map((x) => Math.max(0, Math.min(MAX_UPGRADE, x | 0)));
  if (!v && !s && !sp) return;
  f.upgraded = true;
  const b = { ...f.baseStats };
  b.maxHealth = Math.round(b.maxHealth * (1 + UPGRADES[0].per * v));
  b.strength = (b.strength || 1) * (1 + UPGRADES[1].per * s);
  const k = 1 + UPGRADES[2].per * sp;
  if (b.walkSpeed) b.walkSpeed *= k;
  if (b.dashSpeed) b.dashSpeed *= k;
  if (b.flySpeed) b.flySpeed *= k;
  f.baseStats = b;
  f.stats = { ...f.stats, maxHealth: b.maxHealth, strength: b.strength, walkSpeed: b.walkSpeed, dashSpeed: b.dashSpeed, flySpeed: b.flySpeed };
  f.health = b.maxHealth;
  f.displayHealth = f.health;
}
