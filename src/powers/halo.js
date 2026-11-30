import { pxRing, pxRect } from '../render/pixel.js';
import { throwBoomerang } from './boomerang.js';

// Aureola boomerang (Ángel Dorado): sale hacia adelante y vuelve a la cabeza.
export function throwHalo(f, world) {
  throwBoomerang(f, world, {
    kind: 'halo', flag: 'haloOut', hide: 'halo',
    hit: { damage: 6, knockback: { x: 220, y: 140 }, hitstun: 18, hitstop: 4, shake: 1.5 },
    draw(ctx, p, time) {
      const spin = Math.abs(Math.cos(time * 18));
      pxRing(ctx, p.x, p.y, 7, 2 + spin * 3, '#ffd84a', 2);
      pxRing(ctx, p.x, p.y, 8, 3 + spin * 3, '#fff6c0', 1);
      if (p.age % 2) pxRect(ctx, p.x - p.vx * 0.02, p.y - p.vy * 0.02, 2, 2, '#fff6c0');
    },
  });
}
