import { defineCharacter } from './base.js';
import { power, use, shoot } from '../powers/kit.js';
import { pxRect } from '../render/pixel.js';

// PERSONAJE SECRETO (se desbloquea con el código NACHO):
// naranja, bajito y muy fuerte. Tira nachos: al que le pegan, pierde vida y se queda
// quieto comiendo nachos de una bolsa (no puede moverse ni atacar por un rato).

// el rival se queda comiendo nachos (los jefes menos tiempo; al Inmortal no le hace nada)
export function makeEat(t, world, ticks = 150) {
  if (!t || t.def.immortal) return;
  t.eating = Math.max(t.eating || 0, t.def.boss ? Math.round(ticks * 0.4) : ticks);
  const c = t.center;
  world.effects.text(c.x, c.y - 50, '¡A COMER NACHOS!', '#ffb02e');
}

// un nacho: triangulito naranja con puntitos
export function drawNacho(ctx, p, time) {
  const s = 7;
  const a = (p.age || 0) * 0.3;
  const pts = [0, 1, 2].map((k) => [p.x + Math.cos(a + (k * Math.PI * 2) / 3) * s, p.y + Math.sin(a + (k * Math.PI * 2) / 3) * s]);
  ctx.fillStyle = '#ff9a1a';
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  ctx.lineTo(pts[1][0], pts[1][1]);
  ctx.lineTo(pts[2][0], pts[2][1]);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c85a00';
  ctx.lineWidth = 1;
  ctx.stroke();
  pxRect(ctx, p.x - 1, p.y - 1, 2, 2, '#ffd84a');
  pxRect(ctx, p.x + 2, p.y + 1, 1, 1, '#c83a10');
}

const nachos = (count, damage) => (f, w) => shoot(f, w, {
  count, spread: 0.12, speed: 460, size: 6, color: '#ff9a1a', color2: '#ffd84a', damage, height: 30,
  kb: { x: 220, y: 120 }, life: 80, netShape: 'n', draw: drawNacho,
  onHitTarget: (a, t, world) => makeEat(t, world),
});

export default defineCharacter({
  id: 'nacho',
  name: 'Nacho',
  shortName: 'NACHO',
  secret: true,
  powers: ['Bajito pero MUY fuerte', 'Tira nachos (E): el rival se queda comiendo y no puede atacar', 'Lluvia de nachos (Q)'],
  buttons: ['NACHOS', 'LLUVIA NACHOS'],
  colors: { body: '#ff8a1a', bodyBack: '#d86a00', accent: '#ffd84a', accent2: '#c83a10', smear: '#ffb02e' },
  accessories: ['eyes'],
  stats: { maxHealth: 140, strength: 2.2, walkSpeed: 190, weight: 1.4, jumpVelocity: 640, energyRegen: 30 },
  renderScale: 1.1,
  moveScale: 0.9,
  body: { w: 16, h: 42 },
  moves: {
    e: power('NACHOS', 70, nachos(3, 9), { anim: 'throw', startup: 8 }),
    q: power('LLUVIA NACHOS', 200, nachos(7, 7), { anim: 'throw', startup: 12 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
