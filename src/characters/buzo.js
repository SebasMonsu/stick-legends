import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';
import { throwRope } from '../powers/rope.js';

// Buzo: Buzo: arpón que atrapa y burbuja protectora.
export default defineCharacter({
  id: 'buzo',
  name: 'Buzo',
  shortName: 'BUZO',
  powers: ['Arpón que atrapa (E)', 'Burbuja: bloquea 2 s (Q)'],
  buttons: ['ARPON', 'BURBUJA'],
  colors: { body: '#ffd21a', bodyBack: '#d8a810', accent: '#1a1a1a', accent2: '#6ac8ff', goggles: '#6ac8ff' },
  accessories: ['goggles'],
  stats: { walkSpeed: 155 },
  moves: {
    e: power('ARPON', 300, (f, w) => throwRope(f, w, 'lasso'), { anim: 'shoot', startup: 5 }),
    q: power('BURBUJA', 540, (f, w) => shield(f, w, 120, '#6ac8ff')),
  },
  special: use('e'),
  specialDown: use('q'),
});
