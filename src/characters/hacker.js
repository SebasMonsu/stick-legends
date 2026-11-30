import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Hacker: Hacker: virus que persigue y apagón que deja sin energía.
export default defineCharacter({
  id: 'hacker',
  name: 'Hacker',
  shortName: 'HACKER',
  powers: ['Virus que persigue y envenena (E)', 'Apagón: el rival queda sin energía y lento (Q)'],
  buttons: ['VIRUS', 'APAGON'],
  colors: { body: '#1a1a1a', bodyBack: '#2a2a2a', accent: '#5dff9a', accent2: '#5dff9a', glasses: '#5dff9a' },
  accessories: ['glasses'],
  stats: { walkSpeed: 165 },
  moves: {
    e: power('VIRUS', 300, (f, w) => shoot(f, w, { speed: 260, homing: 800, size: 4, color: '#5dff9a', color2: '#1a1a1a', damage: 4, life: 180, onHitTarget: (a, t) => poison(t, 200, 2, '#5dff9a') })),
    q: power('APAGON', 600, (f, w) => { drainEnergy(f, w); for (const t of w.fighters) if (t.team !== f.team && !t.isKO) slow(t, w, 180, 0.6); }),
  },
  special: use('e'),
  specialDown: use('q'),
});
