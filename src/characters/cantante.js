import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Cantante: Cantante: notas musicales que persiguen y grito poderoso.
export default defineCharacter({
  id: 'cantante',
  name: 'Cantante',
  shortName: 'CANTANTE',
  powers: ['3 notas que persiguen (E)', 'Grito que empuja (Q)'],
  buttons: ['NOTAS', 'GRITO'],
  colors: { body: '#ff5aa8', bodyBack: '#d83a88', accent: '#ffffff', accent2: '#ffe84a' },
  accessories: ['headphones', 'star'],
  stats: { walkSpeed: 165 },
  moves: {
    e: power('NOTAS', 220, (f, w) => shoot(f, w, { count: 3, spread: 0.2, speed: 380, homing: 500, size: 3, color: '#ffffff', color2: '#ff5aa8', damage: 4, life: 110 })),
    q: power('GRITO', 360, (f, w) => pushWave(f, w, { radius: 150, force: 580, damage: 7, color: '#ff5aa8' })),
  },
  special: use('e'),
  specialDown: use('q'),
});
