import { defineCharacter } from './base.js';
import { throwBoomerang } from '../powers/boomerang.js';
import { pxRing, pxRect } from '../render/pixel.js';

// Marrón con sombrero de paja y círculos en manos y pies: se vuelve invisible
// y puede tirar su sombrero (que vuelve).
function goInvisible(f, world) {
  if (f.cooldowns.invisible > 0) {
    world.effects.text(f.center.x, f.center.y - 44, `INVISIBLE ${Math.ceil(f.cooldowns.invisible / 60)}S`, '#9ad');
    return false;
  }
  f.invisible = 240;              // 4 segundos
  f.cooldowns.invisible = 600;    // se puede repetir a los 10 s
  const c = f.center;
  world.effects.explosion(c.x, c.y, 10);
  world.effects.text(c.x, c.y - 44, '¡INVISIBLE!', '#e9d9a8');
  return true;
}

function throwHat(f, world) {
  return throwBoomerang(f, world, {
    kind: 'sombrero', flag: 'hatOut', hide: 'strawHat', height: 58, w: 24, h: 12,
    hit: { damage: 7, knockback: { x: 240, y: 150 }, hitstun: 20, hitstop: 5, shake: 1.5 },
    draw(ctx, p, time) {
      const s = Math.abs(Math.cos(time * 16));
      pxRing(ctx, p.x, p.y, 11, 2 + s * 3, '#c8a050', 2);
      pxRect(ctx, p.x - 5, p.y - 4, 10, 4, '#a88038');
      pxRect(ctx, p.x - 5, p.y - 1, 10, 1, '#7a5a24');
    },
  });
}

export default defineCharacter({
  id: 'sombrero',
  name: 'Sombrero Invisible',
  shortName: 'SOMBRERO',
  powers: ['Invisible por 4 s (E)', 'Tirar el sombrero, que vuelve (Q)'],
  buttons: ['INVISIBLE', 'SOMBRERO'],
  cooldownLabels: { invisible: 'INVISIBLE' },
  colors: { body: '#8a5a32', bodyBack: '#6a4424', accent: '#c8a050', accent2: '#e0a828' },
  accessories: ['strawHat', 'handOrbs'],
  stats: { walkSpeed: 170 },
  moves: {
    hatThrow: { anim: 'throw', startup: 7, active: 1, recovery: 12, hitbox: null, onActive: throwHat },
  },
  special: goInvisible,
  specialDown: (f, world) => !f.hatOut && f.startMove('hatThrow', world),
});
