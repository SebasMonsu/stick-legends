import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// DJ Bajo: DJ: el bajo retumba y el ritmo lo acelera.
export default defineCharacter({
  id: 'dj',
  name: 'DJ Bajo',
  shortName: 'DJ',
  powers: ['Bajo que retumba alrededor (E)', 'Ritmo: más rápido 5 s (Q)'],
  buttons: ['BAJO', 'RITMO'],
  colors: { body: '#1a1a2a', bodyBack: '#2e2e44', accent: '#3fe0ff', accent2: '#ff2a8a' },
  accessories: ['headphones'],
  stats: { walkSpeed: 170 },
  moves: {
    e: power('BAJO', 300, (f, w) => areaBlast(f, w, { radius: 75, damage: 9, size: 14, color: '#3fe0ff', kb: { x: 380, y: 200 } })),
    q: power('RITMO', 720, (f, w) => selfBuff(f, w, 'RITMO', 300, (b) => ({ walkSpeed: b.walkSpeed * 1.6, dashCooldown: 10, airAccel: b.airAccel * 1.4 }), '#ff2a8a')),
  },
  special: use('e'),
  specialDown: use('q'),
});
