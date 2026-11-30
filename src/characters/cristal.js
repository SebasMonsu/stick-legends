import { defineCharacter } from './base.js';
import { power, use, shield } from '../powers/kit.js';
import { pxRect } from '../render/pixel.js';

// Cristal: escudo espejo que DEVUELVE los proyectiles y lluvia de cristales.
function crystalRain(f, world) {
  const t = world.fighters.find((o) => o.team !== f.team && !o.isKO);
  if (!t) return;
  for (let i = 0; i < 3; i++) {
    world.projectiles.add({
      owner: f, kind: 'cristal', x: t.x + (i - 1) * 18, y: 72, w: 10, h: 14, vx: 0, vy: 380 + i * 90, life: 90, solid: true,
      hit: { damage: 6, knockback: { x: 80, y: 120 }, hitstun: 18, hitstop: 4, shake: 1 },
      draw(ctx, p) { pxRect(ctx, p.x - 2, p.y - 6, 4, 12, '#4fe3ff'); pxRect(ctx, p.x - 1, p.y - 6, 1, 10, '#ffffff'); },
    });
  }
}

export default defineCharacter({
  id: 'cristal',
  name: 'Cristal',
  shortName: 'CRISTAL',
  powers: ['Escudo espejo: devuelve los proyectiles (E)', 'Lluvia de cristales sobre el rival (Q)'],
  buttons: ['ESPEJO', 'LLUVIA'],
  colors: { body: '#4fe3ff', bodyBack: '#2ab0d0', accent: '#bff6ff', accent2: '#ffffff', outline: '#1a6a8a', smear: '#ffffff' },
  accessories: ['crystalHead'],
  stats: { walkSpeed: 165 },
  moves: {
    mirror: power('ESPEJO', 480, (f, w) => shield(f, w, 120, '#bff6ff', true), { startup: 3 }),
    rain: power('LLUVIA', 300, crystalRain),
  },
  special: use('mirror'),
  specialDown: use('rain'),
});
