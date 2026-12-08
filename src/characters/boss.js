import { defineCharacter } from './base.js';
import sombra from './sombra.js';
import { applyHit } from '../combat/combat.js';

// EL JEFE: la Entidad Oscura, pero gigante, más fuerte y con mucha más vida.
// Tiene un ataque propio: el "latigazo de tentáculo" (barre todo el piso adelante suyo).
function tentacleSlam(f, world) {
  const start = f.localToWorld(f.facing * 30, -6);
  world.effects.groundSlam(start.x + f.facing * 60, f.y, 90);
  world.camera.addShake(7);
  for (const o of world.fighters) {
    if (o.team === f.team || o.isKO) continue;
    const dx = (o.x - f.x) * f.facing;
    if (dx > -10 && dx < 220 && Math.abs(o.y - f.y) < 60) {
      applyHit(f, o, { damage: 12, knockback: { x: 380, y: 420 }, hitstun: 34, hitstop: 8, shake: 5 }, world, o.center.x, o.center.y, f.facing);
    }
  }
}

export function buildBoss(twoPlayers) {
  return defineCharacter({
    ...sombra,
    id: 'jefe',
    name: 'Entidad Gigante',
    shortName: 'JEFE',
    boss: true,
    renderScale: 2.25,          // mucho más alto
    moveScale: 1.5,             // golpes con más alcance
    body: { w: 30, h: 84 },
    stats: {
      ...sombra.stats,
      maxHealth: twoPlayers ? 320 : 220,
      walkSpeed: 135, jumpVelocity: 760, weight: 2.6, strength: 1.3, dashSpeed: 520, energyRegen: 18,
    },
    moves: {
      ...sombra.moves,
      tentacle: {
        anim: 'superPunch', startup: 22, active: 1, recovery: 26, hitbox: null, smear: false,
        cooldown: 200, label: 'LATIGAZO', onActive: tentacleSlam,
      },
    },
    special: (f, world) => f.startMove(Math.random() < 0.5 ? 'flurry' : 'tentacle', world),
    specialDown: (f, world) => f.startMove('tentacle', world),
  });
}

// ===================== LOS 5 JEFES (se pelean uno por uno) =====================
import { power, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, rainOn } from '../powers/kit.js';
import { fireLaser } from '../powers/laser.js';
import { megaLaserMove } from '../powers/megalaser.js';
import { shade } from '../render/color.js';
import { extraBossSpecs } from './bosses-extra.js';

// DIFICULTAD de cada jefe (1 = el primero, muy fácil ... 5 = el más difícil)
//   hp: vida · str: fuerza · aggr: qué tan seguido ataca · speed · charge: cuánto tarda en cargar el mega láser
const LEVELS = [
  { hp: 0.5, str: 0.6, aggr: 0.35, speed: 0.8, charge: 200 },
  { hp: 0.8, str: 0.85, aggr: 0.6, speed: 0.9, charge: 170 },
  { hp: 1.0, str: 1.0, aggr: 0.8, speed: 1.0, charge: 150 },
  { hp: 1.25, str: 1.2, aggr: 1.0, speed: 1.05, charge: 130 },
  { hp: 1.5, str: 1.4, aggr: 1.25, speed: 1.12, charge: 110 },
];

export const MIN_BOSSES = 5;
export const MAX_BOSSES = 30;

// dificultad para el jefe i de n: va del primero (muy fácil) al último (el más difícil)
function levelFor(i, n) {
  const t = n <= 1 ? 1 : i / (n - 1);
  const a = LEVELS[0];
  const b = LEVELS[LEVELS.length - 1];
  const mix = (k) => a[k] + (b[k] - a[k]) * t;
  return { hp: mix('hp'), str: mix('str'), aggr: mix('aggr'), speed: mix('speed'), charge: Math.round(mix('charge')) };
}

// vida del jefe según cuántos jugadores pelean juntos (1 = 220, 2 = 320 ... 20 = ~2100)
export function bossBaseHealth(players) {
  return Math.round(220 * (1 + 0.45 * Math.max(0, players - 1)));
}

// aplica la dificultad y agrega el MEGA LÁSER (que carga y se puede interrumpir)
function withLevel(def, L, level, players) {
  const base = bossBaseHealth(players);
  const st = def.stats;
  const special = def.special;
  const out = {
    ...def,
    aggression: L.aggr,
    level,
    stats: { ...st, maxHealth: Math.round(base * L.hp), strength: (st.strength || 1) * L.str, walkSpeed: st.walkSpeed * L.speed },
    moves: { ...def.moves, megaLaser: megaLaserMove(L.charge) },
    // a veces, en vez de su poder normal, carga el mega láser
    special: (f, world) => (!(f.cooldowns.megaLaser > 0) && Math.random() < 0.35 ? f.startMove('megaLaser', world) : special(f, world)),
  };
  // colores de la SEGUNDA FORMA (más oscuro, ojos y detalles encendidos)
  out.colors2 = { ...def.colors, body: shade(def.colors.body, -0.35), bodyBack: shade(def.colors.bodyBack, -0.35), accent: '#ff2a3a', accent2: '#ffd84a' };
  return out;
}

function makeBoss(spec, twoPlayers) {
  return defineCharacter({
    boss: true,
    moveScale: 1.5,
    body: { w: 30, h: 84 },
    renderScale: 2.25,
    ...spec,
    stats: {
      walkSpeed: 135, jumpVelocity: 760, weight: 2.6, strength: 1.3, dashSpeed: 520, energyRegen: 18,
      ...spec.stats,
      maxHealth: twoPlayers ? 320 : 220,
    },
  });
}

const pick = (...names) => (f, world) => f.startMove(names[Math.floor(Math.random() * names.length)], world);

// players: cuántos jugadores (o true/false = 2/1) · count: cuántos jefes seguidos (5 a 30)
export function buildBosses(players, count = MIN_BOSSES) {
  if (typeof players === 'boolean') players = players ? 2 : 1;
  const n = Math.max(MIN_BOSSES, Math.min(MAX_BOSSES, count | 0));
  const twoPlayers = players > 1;
  const all = buildBossList(twoPlayers);
  const final = all.pop(); // el Señor del Caos siempre es el último
  const list = [...all.slice(0, n - 1), final];
  return list.map((def, i) => {
    const d = withLevel(def, levelFor(i, n), i, players);
    // necesitamos los movimientos nuevos dentro de una definición completa
    return defineCharacter({ ...d, moves: d.moves, stats: d.stats });
  });
}

function buildBossList(twoPlayers) {
  return [
    // 1) la Entidad Gigante (el de siempre)
    buildBoss(twoPlayers),
    // 2) Gólem Colosal: terremotos y rocas
    makeBoss({
      id: 'jefe-golem', name: 'Gólem Colosal', shortName: 'GOLEM',
      colors: { body: '#7a6a5a', bodyBack: '#5a4a3a', accent: '#4a3a2a', accent2: '#a8d060' },
      accessories: ['rockSpots', 'eyes'],
      renderScale: 2.5, body: { w: 34, h: 92 }, moveScale: 1.6,
      stats: { walkSpeed: 105, weight: 3.2, damageTaken: 0.9 },
      moves: {
        quake: power('TERREMOTO', 180, (f, w) => { w.effects.groundSlam(f.x, f.y, 160); areaBlast(f, w, { x: f.x, y: f.y - 10, radius: 160, damage: 12, size: 24 }); }, { anim: 'superPunch', startup: 22 }),
        rocks: power('ROCAS', 150, (f, w) => shoot(f, w, { count: 3, spread: 0.25, speed: 420, up: 0.4, gravity: 900, size: 9, color: '#7a6a5a', color2: '#4a3a2a', damage: 10, height: 70, life: 140 }), { anim: 'throw', startup: 14 }),
      },
      special: pick('quake', 'rocks'),
      specialDown: pick('quake'),
    }, twoPlayers),
    // 3) Rey Esqueleto: lluvia de huesos y teletransporte
    makeBoss({
      id: 'jefe-esqueleto', name: 'Rey Esqueleto', shortName: 'REY ESQ.',
      colors: { body: '#f0ece0', bodyBack: '#c8c0b0', accent: '#5a1a8a', accent2: '#ffd84a', outline: '#4a4a4a' },
      accessories: ['cape', 'crown', 'skull'],
      stats: { walkSpeed: 150 },
      moves: {
        bones: power('HUESOS', 150, (f, w) => rainOn(f, w, { count: 6, damage: 5, color: '#f0ece0', color2: '#8a8070' }), { startup: 12 }),
        skulls: power('CALAVERAS', 150, (f, w) => shoot(f, w, { count: 3, spread: 0.2, speed: 320, homing: 600, size: 6, color: '#f0ece0', color2: '#5a1a8a', damage: 6, height: 70, life: 150 }), { startup: 12 }),
        vanish: power('DESAPARECER', 200, teleportBehind, { startup: 8 }),
      },
      special: pick('bones', 'skulls'),
      specialDown: pick('vanish'),
    }, twoPlayers),
    // 4) Mecha Titán: misiles y láser
    makeBoss({
      id: 'jefe-mecha', name: 'Mecha Titán', shortName: 'MECHA',
      colors: { body: '#8a93a3', bodyBack: '#5a6070', accent: '#ff4a4a', accent2: '#4fe3ff' },
      accessories: ['antenna', 'visor', 'bigArm'],
      renderScale: 2.4, body: { w: 32, h: 88 },
      stats: { walkSpeed: 125, damageTaken: 0.85 },
      moves: {
        missiles: power('MISILES', 150, (f, w) => shoot(f, w, { count: 2, spread: 0.3, speed: 300, homing: 800, size: 6, color: '#d9dee6', color2: '#ff4a4a', damage: 9, explode: true, height: 70, life: 170, trail: '#9aa0a8' }), { anim: 'shoot', startup: 12 }),
        laser: { anim: 'laser', startup: 18, active: 40, recovery: 18, hitbox: null, float: true, cooldown: 200, label: 'LASER', onActive: fireLaser },
      },
      special: pick('missiles', 'laser'),
      specialDown: pick('laser'),
    }, twoPlayers),
    // 25 jefes más (bosses-extra.js) para elegir hasta 30
    ...extraBossSpecs().map((spec) => makeBoss(spec, twoPlayers)),
    // 5) Señor del Caos: el JEFE FINAL (rayos, fuego, explosiones)
    makeBoss({
      id: 'jefe-caos', name: 'Señor del Caos', shortName: 'CAOS',
      colors: { body: '#2a0a1a', bodyBack: '#4a1030', accent: '#ff3b1a', accent2: '#ffd84a', smear: '#ff6a3a' },
      accessories: ['cape', 'horns', 'flameHead', 'eyes'],
      renderScale: 2.5, body: { w: 32, h: 92 },
      stats: { walkSpeed: 150, strength: 1.4 },
      moves: {
        storm: power('TORMENTA', 140, (f, w) => { lightning(f, w, { damage: 13, color: '#ff3b1a' }); }, { startup: 10 }),
        fire: power('FUEGO', 140, (f, w) => shoot(f, w, { count: 5, spread: 0.15, speed: 420, size: 6, color: '#ff7a1a', color2: '#ffd84a', damage: 5, height: 70, trail: '#ff3b1a' }), { startup: 12 }),
        chaos: power('CAOS', 220, (f, w) => { pullIn(f, w, { color: '#ff3b1a' }); areaBlast(f, w, { radius: 120, damage: 12, color: '#ff3b1a', size: 30 }); }, { anim: 'superPunch', startup: 20 }),
        wave: power('ONDA', 200, (f, w) => pushWave(f, w, { radius: 180, force: 640, damage: 8, color: '#ff3b1a' }), { startup: 10 }),
      },
      special: pick('storm', 'fire', 'chaos'),
      specialDown: pick('wave', 'storm'),
    }, twoPlayers),
  ];
}
