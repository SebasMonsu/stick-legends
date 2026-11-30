import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';
import { throwRope } from '../powers/rope.js';

// Momia: Momia antigua: vendas que atrapan y maldición venenosa.
export default defineCharacter({
  id: 'momia',
  name: 'Momia',
  shortName: 'MOMIA',
  powers: ['Vendas que atrapan (E)', 'Maldición venenosa (Q)'],
  buttons: ['VENDAS', 'MALDICION'],
  colors: { body: '#c8b890', bodyBack: '#a89870', accent: '#f0e8d0', accent2: '#5dff9a' },
  accessories: ['bandage'],
  stats: { walkSpeed: 140, damageTaken: 0.9 },
  moves: {
    e: power('VENDAS', 300, (f, w) => throwRope(f, w, 'lasso'), { anim: 'shoot', startup: 5 }),
    q: power('MALDICION', 420, (f, w) => areaBlast(f, w, { radius: 90, damage: 6, size: 12, color: '#5dff9a', onHitTarget: (a, t) => poison(t, 240, 2, '#5dff9a') })),
  },
  special: use('e'),
  specialDown: use('q'),
});
