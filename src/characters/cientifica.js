import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Científica: Científica loca: pociones de ácido y de velocidad.
export default defineCharacter({
  id: 'cientifica',
  name: 'Científica',
  shortName: 'CIENTIFICA',
  powers: ['Poción de ácido que envenena (E)', 'Poción de velocidad 5 s (Q)'],
  buttons: ['ACIDO', 'POCION'],
  colors: { body: '#f2f4f8', bodyBack: '#c8ccd6', accent: '#5dff9a', accent2: '#c78bff', outline: '#5a6070', glasses: '#2a2a2a' },
  accessories: ['glasses'],
  stats: { walkSpeed: 160 },
  moves: {
    e: power('ACIDO', 260, (f, w) => shoot(f, w, { speed: 340, up: 0.45, gravity: 900, size: 5, color: '#5dff9a', color2: '#2a6a2a', damage: 5, life: 120, onHitTarget: (a, t) => poison(t, 240, 2, '#5dff9a') }), { anim: 'throw' }),
    q: power('POCION', 720, (f, w) => selfBuff(f, w, 'VELOCIDAD', 300, (b) => ({ walkSpeed: b.walkSpeed * 1.7, dashSpeed: b.dashSpeed * 1.3, strength: 1.2 }), '#c78bff')),
  },
  special: use('e'),
  specialDown: use('q'),
});
