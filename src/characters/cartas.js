import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Mago de Cartas: Mago de cartas: tira cartas y cambia de lugar con el rival.
export default defineCharacter({
  id: 'cartas',
  name: 'Mago de Cartas',
  shortName: 'CARTAS',
  powers: ['3 cartas rápidas (E)', 'Cambiar de lugar con el rival (Q)'],
  buttons: ['CARTAS', 'CAMBIO'],
  colors: { body: '#1a1a1a', bodyBack: '#3a0a14', accent: '#d61f1f', accent2: '#ffffff', capColor: '#1a1a1a' },
  accessories: ['cap', 'cape'],
  stats: { walkSpeed: 170 },
  moves: {
    e: power('CARTAS', 150, (f, w) => shoot(f, w, { count: 3, spread: 0.1, speed: 600, size: 3, damage: 4, draw: (ctx, p) => { ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(p.x - 3), Math.round(p.y - 4), 6, 8); ctx.fillStyle = '#d61f1f'; ctx.fillRect(Math.round(p.x - 1), Math.round(p.y - 1), 2, 2); } }), { anim: 'throw' }),
    q: power('CAMBIO', 360, swapPlaces, { startup: 6 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
