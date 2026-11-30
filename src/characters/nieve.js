import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Copo de Nieve: Hecho de nieve: bolas que ralentizan y avalancha.
export default defineCharacter({
  id: 'nieve',
  name: 'Copo de Nieve',
  shortName: 'NIEVE',
  powers: ['Bola de nieve que ralentiza (E)', 'Avalancha que empuja (Q)'],
  buttons: ['BOLA', 'AVALANCHA'],
  colors: { body: '#ffffff', bodyBack: '#d8e8f4', accent: '#2a2a2a', accent2: '#ff7a1a', outline: '#7a9ab8', capColor: '#d61f1f' },
  accessories: ['cap'],
  stats: { walkSpeed: 155 },
  moves: {
    e: power('BOLA', 150, (f, w) => shoot(f, w, { speed: 420, up: 0.15, gravity: 400, size: 6, color: '#ffffff', color2: '#9ab8d8', damage: 5, onHitTarget: (a, t, world) => slow(t, world, 150, 0.5) }), { anim: 'throw' }),
    q: power('AVALANCHA', 420, (f, w) => pushWave(f, w, { radius: 150, force: 520, damage: 8, color: '#ffffff' })),
  },
  special: use('e'),
  specialDown: use('q'),
});
