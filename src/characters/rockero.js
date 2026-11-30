import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Rockero: Rockero con guitarra: ondas de sonido.
export default defineCharacter({
  id: 'rockero',
  name: 'Rockero',
  shortName: 'ROCKERO',
  powers: ['Onda de sonido que atraviesa (E)', 'Solo de guitarra: empuja a todos (Q)'],
  buttons: ['SONIDO', 'SOLO'],
  colors: { body: '#6a2ab0', bodyBack: '#4a1a80', accent: '#ff2a8a', accent2: '#d61f1f' },
  accessories: ['guitar', 'mohawk'],
  stats: { walkSpeed: 165 },
  moves: {
    e: power('SONIDO', 200, (f, w) => shoot(f, w, { speed: 420, size: 9, color: '#ff8ad8', color2: '#ffffff', damage: 6, pierce: true, life: 60, kb: { x: 260, y: 80 } })),
    q: power('SOLO', 420, (f, w) => pushWave(f, w, { radius: 150, force: 600, damage: 7, color: '#ff2a8a' })),
  },
  special: use('e'),
  specialDown: use('q'),
});
