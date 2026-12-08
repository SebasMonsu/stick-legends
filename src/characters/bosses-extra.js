import { power, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, rainOn, poison, slow, stun, heal } from '../powers/kit.js';

// 25 JEFES MÁS (para poder pelear hasta 30 seguidos).
// Cada uno combina dos ataques de "elemento" con su color y su aspecto.
const pick = (...names) => (f, world) => f.startMove(names[Math.floor(Math.random() * names.length)], world);

// ataques armados a partir de un color principal (c) y otro secundario (c2)
const A = {
  bolas: (c, c2) => power('BOLAS', 140, (f, w) => shoot(f, w, { count: 3, spread: 0.2, speed: 380, size: 7, color: c, color2: c2, damage: 7, height: 70, trail: c }), { startup: 12 }),
  lluvia: (c, c2) => power('LLUVIA', 150, (f, w) => rainOn(f, w, { count: 6, damage: 5, color: c, color2: c2 }), { startup: 12 }),
  rayo: (c) => power('RAYO', 150, (f, w) => lightning(f, w, { damage: 12, color: c }), { startup: 10 }),
  explosion: (c) => power('EXPLOSION', 190, (f, w) => areaBlast(f, w, { radius: 130, damage: 11, color: c, size: 28 }), { anim: 'superPunch', startup: 18 }),
  onda: (c) => power('ONDA', 180, (f, w) => pushWave(f, w, { radius: 170, force: 600, damage: 8, color: c }), { startup: 10 }),
  remolino: (c) => power('REMOLINO', 210, (f, w) => { pullIn(f, w, { color: c }); areaBlast(f, w, { radius: 110, damage: 10, color: c, size: 24 }); }, { anim: 'superPunch', startup: 18 }),
  misiles: (c, c2) => power('MISILES', 160, (f, w) => shoot(f, w, { count: 2, spread: 0.3, speed: 300, homing: 700, size: 6, color: c, color2: c2, damage: 8, explode: true, height: 70, life: 170, trail: c2 }), { anim: 'shoot', startup: 12 }),
  terremoto: (c) => power('TERREMOTO', 190, (f, w) => { w.effects.groundSlam(f.x, f.y, 150); areaBlast(f, w, { x: f.x, y: f.y - 10, radius: 150, damage: 11, color: c, size: 22 }); }, { anim: 'superPunch', startup: 22 }),
  veneno: (c) => power('VENENO', 170, (f, w) => areaBlast(f, w, { radius: 120, damage: 6, color: c, size: 20, onHitTarget: (a, t) => poison(t, 180, 2, c) }), { startup: 14 }),
  hielo: (c) => power('CONGELAR', 190, (f, w) => areaBlast(f, w, { radius: 120, damage: 7, color: c, size: 20, onHitTarget: (a, t, ww) => slow(t, ww, 150, 0.5) }), { startup: 14 }),
  aturdir: (c) => power('ATURDIR', 220, (f, w) => pushWave(f, w, { radius: 150, force: 300, damage: 6, color: c }) || w.fighters.forEach((t) => { if (t.team !== f.team && !t.isKO && Math.abs(t.x - f.x) < 150) stun(t, w, 40); }), { startup: 16 }),
  teleport: () => power('DESAPARECER', 200, teleportBehind, { startup: 8 }),
  curar: (c) => power('CURARSE', 420, (f, w) => heal(f, w, 25), { startup: 20 }),
};

// [id, nombre, corto, colores, accesorios, ataques, extras]
const LIST = [
  ['jefe-dragon', 'Dragón de Lava', 'DRAGON', { body: '#8a1a0a', bodyBack: '#5a0a00', accent: '#ff7a1a', accent2: '#ffd84a' }, ['wings', 'horns', 'tail', 'eyes'], ['bolas', 'explosion', 'onda'], { renderScale: 2.5 }],
  ['jefe-yeti', 'Yeti Gigante', 'YETI', { body: '#e8f0ff', bodyBack: '#b8c8e0', accent: '#4fb8ff', accent2: '#ffffff', outline: '#5a6a80' }, ['mane', 'eyes'], ['hielo', 'lluvia', 'terremoto'], { stats: { walkSpeed: 115, weight: 3 } }],
  ['jefe-pulpo', 'Pulpo Abisal', 'PULPO', { body: '#5a1a6a', bodyBack: '#3a0a4a', accent: '#ff6ad8', accent2: '#7fd4ff' }, ['tentacles', 'eyes'], ['remolino', 'bolas', 'veneno'], {}],
  ['jefe-faraon', 'Faraón Eterno', 'FARAON', { body: '#e0c070', bodyBack: '#a08040', accent: '#2a6aff', accent2: '#ffd84a' }, ['bandage', 'crown', 'eyes'], ['lluvia', 'teleport', 'veneno'], {}],
  ['jefe-tormenta', 'Rey Tormenta', 'TORMENTA', { body: '#2a3a6a', bodyBack: '#1a2a4a', accent: '#ffe84a', accent2: '#7fd4ff' }, ['boltHead', 'cape'], ['rayo', 'onda', 'rayo'], { stats: { walkSpeed: 155 } }],
  ['jefe-arana', 'Reina Araña', 'ARANA', { body: '#1a1a1a', bodyBack: '#3a1a1a', accent: '#c81d1d', accent2: '#7fe85a' }, ['extraArms', 'fangs', 'eyes'], ['veneno', 'remolino', 'bolas'], { stats: { walkSpeed: 160 } }],
  ['jefe-vampiro', 'Conde Vampiro', 'CONDE', { body: '#2a0a1a', bodyBack: '#1a0010', accent: '#ff2a3a', accent2: '#ffffff' }, ['cape', 'fangs'], ['teleport', 'remolino', 'curar'], {}],
  ['jefe-cristal', 'Coloso de Cristal', 'CRISTAL', { body: '#7fe0ff', bodyBack: '#4fb0d0', accent: '#ffffff', accent2: '#c78bff' }, ['crystalHead'], ['lluvia', 'explosion', 'hielo'], { stats: { damageTaken: 0.85 } }],
  ['jefe-ninja', 'Shogun Sombra', 'SHOGUN', { body: '#101018', bodyBack: '#2a2a3a', accent: '#c81d1d', accent2: '#ffd84a' }, ['headband', 'weapon'], ['teleport', 'bolas', 'aturdir'], { stats: { walkSpeed: 175 } }],
  ['jefe-robot', 'Robot Destructor', 'DESTRUCTOR', { body: '#5a6070', bodyBack: '#3a4050', accent: '#ffd84a', accent2: '#ff4a4a' }, ['antenna', 'visor', 'bigArm'], ['misiles', 'explosion', 'onda'], { renderScale: 2.45 }],
  ['jefe-planta', 'Planta Carnívora', 'PLANTA', { body: '#2a8a3a', bodyBack: '#1a5a2a', accent: '#ff4a8a', accent2: '#ffd84a' }, ['leafHead', 'fangs'], ['veneno', 'lluvia', 'remolino'], { stats: { walkSpeed: 110 } }],
  ['jefe-pirata', 'Capitán Fantasma', 'CAPITAN', { body: '#cfe8e0', bodyBack: '#8ab0a8', accent: '#2a2a2a', accent2: '#ffd84a' }, ['hat', 'eyepatch', 'ghostEyes'], ['bolas', 'teleport', 'lluvia'], {}],
  ['jefe-samurai', 'Samurái de Hierro', 'SAMURAI', { body: '#4a4a5a', bodyBack: '#2a2a3a', accent: '#d8a020', accent2: '#c81d1d' }, ['helmet', 'weapon'], ['onda', 'aturdir', 'terremoto'], { stats: { strength: 1.45 } }],
  ['jefe-bruja', 'Bruja Suprema', 'BRUJA', { body: '#3a1a5a', bodyBack: '#2a0a4a', accent: '#7fe85a', accent2: '#c78bff' }, ['wizardHat', 'handOrbs'], ['veneno', 'rayo', 'curar'], {}],
  ['jefe-titan', 'Titán de Piedra', 'TITAN', { body: '#8a8070', bodyBack: '#5a5040', accent: '#ff9a3a', accent2: '#ffd84a' }, ['rockSpots', 'eyes'], ['terremoto', 'lluvia', 'explosion'], { renderScale: 2.7, body: { w: 36, h: 96 }, stats: { walkSpeed: 95, weight: 3.4 } }],
  ['jefe-fenix', 'Fénix Llameante', 'FENIX', { body: '#ff6a1a', bodyBack: '#c83a0a', accent: '#ffd84a', accent2: '#ffffff' }, ['wings', 'flameHead'], ['bolas', 'curar', 'explosion'], { stats: { walkSpeed: 160 } }],
  ['jefe-alien', 'Emperador Alien', 'ALIEN', { body: '#5ad87a', bodyBack: '#3aa85a', accent: '#c78bff', accent2: '#ffffff' }, ['antenna', 'eyes'], ['misiles', 'teleport', 'rayo'], {}],
  ['jefe-zombi', 'Zombi Rey', 'ZOMBI', { body: '#7a9a6a', bodyBack: '#5a7a4a', accent: '#8a1a1a', accent2: '#ffd84a' }, ['crown', 'bandage'], ['veneno', 'lluvia', 'curar'], { stats: { walkSpeed: 100, damageTaken: 0.9 } }],
  ['jefe-mago', 'Archimago', 'ARCHIMAGO', { body: '#2a3a8a', bodyBack: '#1a2a6a', accent: '#ffd84a', accent2: '#7fd4ff' }, ['wizardHat', 'beard', 'handOrbs'], ['rayo', 'teleport', 'hielo'], {}],
  ['jefe-tiburon', 'Tiburón Martillo', 'TIBURON', { body: '#5a7a9a', bodyBack: '#3a5a7a', accent: '#ffffff', accent2: '#ff4a4a' }, ['fin', 'fangs'], ['remolino', 'onda', 'lluvia'], { stats: { walkSpeed: 165 } }],
  ['jefe-caballero', 'Caballero Negro', 'CABALLERO', { body: '#1a1a24', bodyBack: '#2a2a3a', accent: '#7a1a1a', accent2: '#c8c8d8' }, ['helmet', 'cape', 'weapon'], ['aturdir', 'onda', 'explosion'], { stats: { damageTaken: 0.8 } }],
  ['jefe-payaso', 'Payaso Siniestro', 'PAYASO', { body: '#f0f0f0', bodyBack: '#c0c0c0', accent: '#ff2a3a', accent2: '#3a8aff' }, ['clownNose', 'mohawk'], ['bolas', 'teleport', 'explosion'], {}],
  ['jefe-sol', 'Dios del Sol', 'SOL', { body: '#ffd84a', bodyBack: '#e0a020', accent: '#ff7a1a', accent2: '#ffffff' }, ['halo', 'crown'], ['rayo', 'explosion', 'curar'], {}],
  ['jefe-vacio', 'Vacío Infinito', 'VACIO', { body: '#0a0a14', bodyBack: '#1a1a2a', accent: '#c78bff', accent2: '#4fe3ff' }, ['ghostEyes', 'bigTentacle'], ['remolino', 'teleport', 'aturdir'], { renderScale: 2.5 }],
  ['jefe-hielo', 'Reina de Hielo', 'REINA', { body: '#bfe8ff', bodyBack: '#8ac8f0', accent: '#ffffff', accent2: '#4fb8ff' }, ['crown', 'crystalHead'], ['hielo', 'lluvia', 'onda'], {}],
];

export function extraBossSpecs() {
  return LIST.map(([id, name, shortName, colors, accessories, attacks, extra]) => {
    const moves = {};
    attacks.forEach((a, i) => { moves[`${a}${i}`] = A[a](colors.accent, colors.accent2); });
    const names = Object.keys(moves);
    return {
      id, name, shortName, colors, accessories, moves,
      ...extra,
      stats: { ...(extra.stats || {}) },
      special: pick(...names.slice(0, 2)),
      specialDown: pick(...names.slice(1)),
    };
  });
}
