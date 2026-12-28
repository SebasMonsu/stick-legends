import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, dashStrike, heal, shield, poison, slow, stun, selfBuff } from '../powers/kit.js';
import { glow } from '../render/light.js';
import { LEGEND_LOOK } from '../render/legend.js';

// PERSONAJES LEGENDARIOS: solo se consiguen con su CODIGO (botón CODIGO del menú).
// Todos tienen abrigo largo con capucha, cara blanca con una cruz y un aura de energía.
// (el violeta es CIPICO, en cipico.js)

// disparo con forma de media luna (cortes de energía)
const crescent = (c1, c2) => (ctx, p) => {
  const d = p.vx < 0 ? -1 : 1;
  glow(ctx, p.x, p.y, 26, c1, 0.5);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(d, 1);
  ctx.fillStyle = c1;
  ctx.beginPath();
  ctx.arc(-4, 0, 13, -1.25, 1.25);
  ctx.arc(-9, 0, 10, 1.1, -1.1, true);
  ctx.fill();
  ctx.fillStyle = c2;
  ctx.beginPath();
  ctx.arc(-4, 0, 11, -0.9, 0.9);
  ctx.arc(-7, 0, 9.5, 0.8, -0.8, true);
  ctx.fill();
  ctx.restore();
};

// esfera de energía con núcleo oscuro (como un agujero negro chiquito)
const voidOrb = (c1) => (ctx, p, time) => {
  glow(ctx, p.x, p.y, 30, c1, 0.6);
  ctx.fillStyle = c1;
  ctx.beginPath(); ctx.arc(p.x, p.y, 9 + Math.sin(time * 20) * 1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#05050a';
  ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(p.x, p.y, 9, time * 9, time * 9 + 1.8); ctx.stroke();
};

// flecha / rayo de luz alargado
const streak = (c1, c2) => (ctx, p) => {
  const d = p.vx < 0 ? -1 : 1;
  glow(ctx, p.x, p.y, 22, c1, 0.5);
  ctx.fillStyle = c1;
  ctx.fillRect(p.x - d * 18 - (d < 0 ? 0 : 0), p.y - 2, d * 22, 4);
  ctx.fillStyle = c2;
  ctx.fillRect(p.x - d * 14, p.y - 1, d * 18, 2);
  ctx.beginPath();
  ctx.moveTo(p.x + d * 8, p.y);
  ctx.lineTo(p.x + d * 1, p.y - 5);
  ctx.lineTo(p.x + d * 1, p.y + 5);
  ctx.closePath();
  ctx.fill();
};

// cristal de hielo
const shard = (ctx, p) => {
  const d = p.vx < 0 ? -1 : 1;
  glow(ctx, p.x, p.y, 18, '#9fe4ff', 0.5);
  ctx.fillStyle = '#e8fbff';
  ctx.beginPath();
  ctx.moveTo(p.x + d * 10, p.y);
  ctx.lineTo(p.x - d * 6, p.y - 4);
  ctx.lineTo(p.x - d * 9, p.y);
  ctx.lineTo(p.x - d * 6, p.y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7fd4ff';
  ctx.fillRect(p.x - d * 6, p.y - 1, d * 12, 2);
};

const LEGEND_STATS = { maxHealth: 140, strength: 1.45, walkSpeed: 200, energyRegen: 34, damageTaken: 0.8 };
const look = (extra = []) => [...LEGEND_LOOK, ...extra];

function legend(o) {
  return defineCharacter({
    secret: true,
    legendary: true,
    accessories: look(o.extra),
    stats: { ...LEGEND_STATS, ...(o.stats || {}) },
    special: use('e'),
    specialDown: use('q'),
    ...o,
  });
}

export const rayoEterno = legend({
  id: 'leg-rayo', name: 'Rayo Eterno', shortName: 'RAYO ETERNO', nameTag: 'RAYO ETERNO',
  powers: ['Cortes de rayo azul que atraviesan (E)', 'Tormenta: 3 rayos caen sobre el rival y una esfera de energía (Q)'],
  buttons: ['CORTE RAYO', 'TORMENTA'],
  colors: { body: '#0c1020', bodyBack: '#070a14', accent: '#1d55c8', accent2: '#5ab8ff', smear: '#bfe6ff' },
  stats: { walkSpeed: 235, dashSpeed: 640 },
  moves: {
    e: power('CORTE RAYO', 45, (f, w) => shoot(f, w, { speed: 620, size: 10, damage: 9, pierce: true, color: '#5ab8ff', kb: { x: 260, y: 140 }, draw: crescent('#3a8aff', '#e8f6ff') }), { anim: 'attack3', startup: 6 }),
    q: power('TORMENTA', 300, (f, w) => {
      for (let i = 0; i < 3; i++) setTimeout(() => lightning(f, w, { color: '#5ab8ff', damage: 10 }), i * 220);
      shoot(f, w, { speed: 300, size: 9, damage: 10, color: '#5ab8ff', homing: 600, life: 120, draw: voidOrb('#3a8aff') });
    }, { anim: 'cast', startup: 8 }),
  },
});

export const carmesi = legend({
  id: 'leg-carmesi', name: 'Carmesí', shortName: 'CARMESI', nameTag: 'CARMESI',
  powers: ['Dos cortes rojos en media luna (E)', 'Espinas de sangre que salen del piso (Q)'],
  buttons: ['CORTE ROJO', 'ESPINAS'],
  colors: { body: '#14080a', bodyBack: '#0a0405', accent: '#a0101a', accent2: '#ff2a3a', smear: '#ffb0b8' },
  stats: { strength: 1.6 },
  moves: {
    e: power('CORTE ROJO', 40, (f, w) => shoot(f, w, { count: 2, spread: 0.12, speed: 560, size: 10, damage: 8, pierce: true, color: '#ff2a3a', draw: crescent('#ff2a3a', '#ffd0d4') }), { anim: 'spinKick', startup: 6 }),
    q: power('ESPINAS', 260, (f, w) => {
      const x0 = f.x + f.facing * 40;
      for (let i = 0; i < 4; i++) setTimeout(() => areaBlast(f, w, { x: x0 + f.facing * i * 45, y: f.y - 14, radius: 46, damage: 7, color: '#ff2a3a', size: 14, shake: 2 }), i * 110);
    }, { anim: 'sweep', startup: 8 }),
  },
});

export const solDivino = legend({
  id: 'leg-sol', name: 'Sol Divino', shortName: 'SOL DIVINO', nameTag: 'SOL DIVINO',
  powers: ['Flechas de luz dorada (E)', 'Anillo de oro: escudo que devuelve los disparos y cura (Q)'],
  buttons: ['FLECHAS', 'ANILLO'],
  colors: { body: '#f2f0e8', bodyBack: '#c8c2b0', accent: '#f4f1e6', accent2: '#ffd23a', smear: '#fff2b0', outline: '#5a4a10' },
  stats: { maxHealth: 150 },
  moves: {
    e: power('FLECHAS', 40, (f, w) => shoot(f, w, { count: 3, spread: 0.08, speed: 760, size: 5, damage: 6, color: '#ffd23a', draw: streak('#ffd23a', '#fff8d0') }), { anim: 'throw', startup: 5 }),
    q: power('ANILLO', 480, (f, w) => { shield(f, w, 200, '#ffd23a', true); heal(f, w, 18); }, { anim: 'cast', startup: 4 }),
  },
});

export const viento = legend({
  id: 'leg-viento', name: 'Viento Esmeralda', shortName: 'VIENTO', nameTag: 'VIENTO',
  powers: ['Cuchillas de viento verde que persiguen (E)', 'Tornado: empuja a todos lejos y te hace más rápido (Q)'],
  buttons: ['VIENTO', 'TORNADO'],
  colors: { body: '#08140c', bodyBack: '#040a06', accent: '#167a2e', accent2: '#4aff6a', smear: '#c8ffd0' },
  stats: { walkSpeed: 250, jumpVelocity: 760, airJumps: 2 },
  moves: {
    e: power('VIENTO', 38, (f, w) => shoot(f, w, { count: 2, spread: 0.2, speed: 520, size: 9, damage: 7, homing: 700, color: '#4aff6a', draw: crescent('#2ad44a', '#e0ffe4') }), { anim: 'attack2', startup: 5 }),
    q: power('TORNADO', 300, (f, w) => {
      pushWave(f, w, { color: '#4aff6a', radius: 150, damage: 9, force: 640 });
      selfBuff(f, w, 'VIENTO', 240, (b) => ({ walkSpeed: b.walkSpeed * 1.4, dashSpeed: b.dashSpeed * 1.3 }), '#4aff6a');
    }, { anim: 'spinKick', startup: 6 }),
  },
});

export const escarcha = legend({
  id: 'leg-escarcha', name: 'Escarcha Real', shortName: 'ESCARCHA', nameTag: 'ESCARCHA',
  powers: ['Lluvia de cristales de hielo que ponen lento (E)', 'Picos de hielo que congelan (Q)'],
  buttons: ['CRISTALES', 'PICOS'],
  colors: { body: '#e8eef6', bodyBack: '#b8c4d4', accent: '#eef4fa', accent2: '#7fd4ff', smear: '#e8fbff', outline: '#1a2a40' },
  moves: {
    e: power('CRISTALES', 42, (f, w) => shoot(f, w, { count: 4, spread: 0.1, speed: 600, size: 5, damage: 4, color: '#9fe4ff', draw: shard, onHitTarget: (a, t, wd) => slow(t, wd, 120, 0.6) }), { anim: 'throw', startup: 5 }),
    q: power('PICOS', 320, (f, w) => {
      for (let i = 0; i < 3; i++) setTimeout(() => areaBlast(f, w, { x: f.x + f.facing * (40 + i * 50), y: f.y - 14, radius: 48, damage: 7, color: '#bff6ff', size: 12, shake: 2, onHitTarget: (a, t, wd) => stun(t, wd, 40) }), i * 120);
    }, { anim: 'sweep', startup: 8 }),
  },
});

export const cadenas = legend({
  id: 'leg-cadenas', name: 'Señor de las Cadenas', shortName: 'CADENAS', nameTag: 'CADENAS',
  powers: ['Cadena que atrapa y trae al rival (E)', 'Portal oscuro que explota (Q)'],
  buttons: ['CADENA', 'PORTAL'],
  colors: { body: '#0c0a12', bodyBack: '#06050a', accent: '#1a1424', accent2: '#8a4aff', smear: '#d0b8ff' },
  stats: { maxHealth: 160, walkSpeed: 185 },
  moves: {
    e: power('CADENA', 70, (f, w) => pullIn(f, w, { color: '#8a4aff', damage: 8, speed: 680 }), { anim: 'throw', startup: 6 }),
    q: power('PORTAL', 320, (f, w) => {
      const x = f.x + f.facing * 70;
      w.effects.ring(x, f.y - 30, '#8a4aff', 60);
      setTimeout(() => areaBlast(f, w, { x, y: f.y - 30, radius: 95, damage: 16, color: '#8a4aff', size: 40, shake: 6 }), 300);
    }, { anim: 'cast', startup: 8 }),
  },
});

export const infierno = legend({
  id: 'leg-infierno', name: 'Infierno', shortName: 'INFIERNO', nameTag: 'INFIERNO',
  powers: ['Bola de fuego gigante que explota (E)', 'Columna de fuego que quema (Q)'],
  buttons: ['BOLA FUEGO', 'COLUMNA'],
  colors: { body: '#160a04', bodyBack: '#0a0502', accent: '#c2380a', accent2: '#ff8a1a', smear: '#ffd88a' },
  stats: { strength: 1.55 },
  moves: {
    e: power('BOLA FUEGO', 55, (f, w) => shoot(f, w, { speed: 480, size: 11, damage: 10, color: '#ff7a1a', color2: '#ffe27a', trail: '#ff4a10', blastOnEnd: { radius: 50, damage: 6, color: '#ff7a1a' }, onHitTarget: (a, t) => poison(t, 150, 2, '#ff7a1a') }), { anim: 'throw', startup: 7 }),
    q: power('COLUMNA', 300, (f, w) => {
      const x = f.x + f.facing * 60;
      for (let i = 0; i < 5; i++) setTimeout(() => areaBlast(f, w, { x, y: f.y - 20 - i * 26, radius: 40, damage: 4, color: '#ff8a1a', size: 18, shake: 2, onHitTarget: (a, t) => poison(t, 120, 2, '#ff7a1a') }), i * 90);
    }, { anim: 'uppercut', startup: 6 }),
  },
});

export const glitch = legend({
  id: 'leg-glitch', name: 'Glitch', shortName: 'GLITCH', nameTag: 'GLITCH',
  powers: ['Rayo digital que atraviesa todo (E)', 'Se teletransporta atrás del rival y explota en píxeles (Q)'],
  buttons: ['RAYO DIGITAL', 'TELETRANSPORTE'],
  colors: { body: '#0a0c18', bodyBack: '#05060c', accent: '#14142a', accent2: '#ff3ad8', smear: '#7ffcff' },
  stats: { walkSpeed: 230, dashSpeed: 700 },
  moves: {
    e: power('RAYO DIGITAL', 45, (f, w) => shoot(f, w, { speed: 900, size: 6, damage: 9, pierce: true, color: '#7ffcff', draw: streak('#ff3ad8', '#7ffcff') }), { anim: 'throw', startup: 4 }),
    q: power('TELETRANSPORTE', 240, (f, w) => {
      teleportBehind(f, w);
      areaBlast(f, w, { radius: 60, damage: 10, color: '#ff3ad8', size: 16 });
      dashStrike(f, w, { distance: 60, damage: 4, color: '#7ffcff' });
    }, { anim: 'dashStrike', startup: 3 }),
  },
});

export const LEGENDARIOS = [rayoEterno, carmesi, solDivino, viento, escarcha, cadenas, infierno, glitch];
export const LEGEND_CODES = {
  RAYOETERNO: 'leg-rayo', CARMESI: 'leg-carmesi', SOLDIVINO: 'leg-sol', ESMERALDA: 'leg-viento',
  ESCARCHA: 'leg-escarcha', CADENAS: 'leg-cadenas', INFIERNO: 'leg-infierno', GLITCH: 'leg-glitch',
};
