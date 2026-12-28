// TIENDA: cada dispositivo (compu o celular) guarda su dinero, sus personajes comprados
// y las mejoras de cada personaje (por separado). Todo queda guardado en este dispositivo.
import { CHARACTERS, isSecretUnlocked } from '../characters/index.js';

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
    data.codes = Array.isArray(raw.codes) ? raw.codes.filter((x) => typeof x === 'string') : [];
    data.col = raw.col && typeof raw.col === 'object' ? raw.col : {};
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

// ---- PODER de cada personaje (sale de su vida, fuerza, velocidad, resistencia y si vuela)
// y el PRECIO según el poder: los más poderosos son los más caros.
export const POWER_NAMES = ['DEBIL', 'NORMAL', 'BUENO', 'FUERTE', 'MUY FUERTE', 'LEGENDARIO'];
export const POWER_PRICES = [150, 300, 500, 800, 1200, 2000];
const TIER_CUTS = [0.3, 0.55, 0.75, 0.9, 0.97]; // parte de la lista que entra en cada nivel

function powerScore(c) {
  const s = c.stats || {};
  return ((s.maxHealth || 100) / 100) * 0.35 + (s.strength || 1) * 0.4 + ((s.walkSpeed || 165) / 165) * 0.15
    + (1 / (s.damageTaken || 1)) * 0.1 + (s.canFly ? 0.08 : 0) + (s.wallWalk ? 0.05 : 0) + ((s.airJumps ?? 1) - 1) * 0.03;
}

let tiers = null;
function computeTiers() {
  tiers = new Map();
  const list = CHARACTERS.filter((c) => !c.secret).map((c) => [c.id, powerScore(c)]).sort((a, b) => a[1] - b[1]);
  list.forEach(([id], r) => {
    const p = list.length > 1 ? r / (list.length - 1) : 0;
    let t = 0;
    while (t < TIER_CUTS.length && p >= TIER_CUTS[t]) t++;
    tiers.set(id, t);
  });
}

// nivel de poder 0..5 (los secretos son LEGENDARIOS)
export function powerOf(i) {
  const c = CHARACTERS[i];
  if (!c) return 0;
  if (c.secret) return 5;
  if (!tiers) computeTiers();
  return tiers.get(c.id) ?? 0;
}

// precio de un personaje: según su poder (los primeros 6 son gratis)
export function priceOf(i) {
  if (i < FREE_COUNT) return 0;
  return POWER_PRICES[powerOf(i)];
}

export function isOwned(i) {
  const ch = CHARACTERS[i];
  if (!ch) return false;
  if (ch.secret) return isSecretUnlocked(i); // los secretos solo se consiguen con su código
  if (i < FREE_COUNT) return true;
  return data.owned.includes(ch.id);
}

// compra un personaje: devuelve '' si salió bien, o el motivo
export function buyCharacter(i) {
  if (isOwned(i)) return '';
  if (CHARACTERS[i].secret) return 'SOLO CON CODIGO SECRETO';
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

// ===================== CÓDIGOS (se escriben en el botón CODIGO del menú) =====================
const PACKS = {
  PIEDRAS: ['rubi', 'zafiro', 'esmeralda', 'diamante', 'obsidiana', 'ambar', 'perla', 'bronce', 'plata', 'oro'],
  ESPACIO: ['astronauta', 'alien', 'cometa', 'meteoro', 'nebulosa', 'eclipse', 'aurora', 'solar', 'lunar', 'estelar', 'piloto-espacial'],
  FANTASIA: ['mago', 'hada', 'bruja', 'elfa', 'enano', 'ogro', 'genio', 'duende', 'druida', 'paladin', 'hechicera'],
  ENEMIGO: ['sombra'],
};

function unlockIds(ids) {
  let n = 0;
  for (const id of ids) {
    if (CHARACTERS.some((c) => c.id === id) && !data.owned.includes(id)) { data.owned.push(id); n++; }
  }
  return n;
}

// devuelve { text, xp } si el código existe, o null
export function redeemCode(raw) {
  const code = String(raw || '').trim().toUpperCase();
  data.codes = Array.isArray(data.codes) ? data.codes : [];
  const once = () => {
    if (data.codes.includes(code)) return false;
    data.codes.push(code);
    return true;
  };
  let out = null;
  if (PACKS[code]) {
    const n = unlockIds(PACKS[code]);
    out = { text: n ? `¡DESBLOQUEASTE ${n} PERSONAJE${n === 1 ? '' : 'S'}!` : 'YA TENIAS TODOS ESOS PERSONAJES' };
  } else if (code === 'TODOS') {
    const n = unlockIds(CHARACTERS.filter((c) => !c.secret).map((c) => c.id));
    out = { text: `¡TODOS LOS PERSONAJES DESBLOQUEADOS! (${n} NUEVOS)` };
  } else if (code === 'SUPERHEROE') {
    data.up['heroe-capa'] = UPGRADES.map(() => MAX_UPGRADE);
    out = { text: '¡EL HEROE TIENE TODAS LAS MEJORAS AL MAXIMO!' };
  } else if (code === 'NIVEL') {
    if (!once()) return { text: 'YA USASTE ESTE CODIGO EN ESTE DISPOSITIVO' };
    out = { text: '¡+500 DE EXPERIENCIA!', xp: 500, noCoins: true };
  }
  if (out) save();
  return out;
}

// ---- COLORES: cada personaje puede tener otros colores (se compran con monedas)
export const COLOR_PRICE = 100;
export const COLOR_COUNT = 7; // (0 = el normal, gratis)

export function colorsOf(i) {
  const c = (data.col || {})[i] || {};
  return { own: Array.isArray(c.own) ? c.own : [], sel: Number.isInteger(c.sel) ? c.sel : 0 };
}
export function colorOwned(i, v) { return v === 0 || colorsOf(i).own.includes(v); }
export function selectedColor(i) {
  const c = colorsOf(i);
  return colorOwned(i, c.sel) ? c.sel : 0;
}
export function selectColor(i, v) {
  if (!colorOwned(i, v)) return;
  data.col = data.col || {};
  data.col[i] = { ...colorsOf(i), sel: v };
  save();
}
export function buyColor(i, v) {
  if (!isOwned(i)) return 'PRIMERO TENES QUE TENER ESTE PERSONAJE';
  if (colorOwned(i, v)) { selectColor(i, v); return ''; }
  if (data.coins < COLOR_PRICE) return `UN COLOR CUESTA $${COLOR_PRICE} · TE FALTAN $${COLOR_PRICE - data.coins}`;
  data.coins -= COLOR_PRICE;
  data.col = data.col || {};
  const c = colorsOf(i);
  data.col[i] = { own: [...c.own, v], sel: v };
  save();
  return '';
}
