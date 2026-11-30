import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Payaso: Payaso: torta en la cara que aturde y confeti explosivo.
export default defineCharacter({
  id: 'payaso',
  name: 'Payaso',
  shortName: 'PAYASO',
  powers: ['Torta en la cara: aturde (E)', 'Confeti explosivo (Q)'],
  buttons: ['TORTA', 'CONFETI'],
  colors: { body: '#ff8a2a', bodyBack: '#3a8aff', accent: '#ffd84a', accent2: '#ff2a8a' },
  accessories: ['clownNose', 'mohawk'],
  stats: { walkSpeed: 165 },
  moves: {
    e: power('TORTA', 300, (f, w) => shoot(f, w, { speed: 380, up: 0.1, gravity: 300, size: 6, color: '#fff0d8', color2: '#ff8ab0', damage: 3, onHitTarget: (a, t, world) => stun(t, world, 50) }), { anim: 'throw' }),
    q: power('CONFETI', 360, (f, w) => areaBlast(f, w, { radius: 80, damage: 9, size: 18, color: '#ff2a8a' })),
  },
  special: use('e'),
  specialDown: use('q'),
});
