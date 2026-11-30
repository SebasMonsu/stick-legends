import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';
import { throwBoomerang } from '../powers/boomerang.js';
import { pxCircle, pxRect } from '../render/pixel.js';

function throwPan(f, world) {
  throwBoomerang(f, world, {
    kind: 'sarten', flag: 'panOut', height: 40, w: 18, h: 18,
    hit: { damage: 8, knockback: { x: 260, y: 160 }, hitstun: 22, hitstop: 6, shake: 2 },
    draw(ctx, p, time) {
      const a = time * 20;
      pxCircle(ctx, p.x, p.y, 6, '#3a3a3a');
      pxRect(ctx, p.x + Math.cos(a) * 6, p.y + Math.sin(a) * 6, 3, 3, '#6a4a2a');
    },
  });
}

// Chef: Cocinero: sartén boomerang y comida que cura.
export default defineCharacter({
  id: 'chef',
  name: 'Chef',
  shortName: 'CHEF',
  powers: ['Sartén que vuelve (E)', 'Comida: se cura 20 (Q)'],
  buttons: ['SARTEN', 'COMIDA'],
  colors: { body: '#f4f0e8', bodyBack: '#d0c8b8', accent: '#d61f1f', accent2: '#3a3a3a', outline: '#6a6050' },
  accessories: ['chefHat'],
  stats: { walkSpeed: 160 },
  moves: {
    e: power('SARTEN', 150, (f, w) => { if (!f.panOut) throwPan(f, w); }, { anim: 'throw' }),
    q: power('COMIDA', 720, (f, w) => heal(f, w, 20)),
  },
  special: use('e'),
  specialDown: use('q'),
});
