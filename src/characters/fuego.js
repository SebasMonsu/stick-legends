import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, poison } from '../powers/kit.js';

// Llama Ardiente: tira bolas de fuego que queman y explota en llamas.
export default defineCharacter({
  id: 'fuego',
  name: 'Llama Ardiente',
  shortName: 'LLAMA',
  powers: ['Bola de fuego que quema (E)', 'Explosión de fuego alrededor (Q)'],
  buttons: ['FUEGO', 'EXPLOSION'],
  colors: { body: '#ff7a1a', bodyBack: '#d14a10', accent: '#ffd84a', accent2: '#ff3b1a', smear: '#ffd84a' },
  accessories: ['flameHead'],
  stats: { walkSpeed: 170 },
  moves: {
    fireball: power('FUEGO', 70, (f, w) => shoot(f, w, {
      speed: 460, size: 6, color: '#ff7a1a', color2: '#ffd84a', damage: 7, trail: '#ff4a1a',
      onHitTarget: (a, t) => poison(t, 150, 2, '#ff7a1a'),
    })),
    blast: power('EXPLOSION', 360, (f, w) => areaBlast(f, w, { radius: 80, damage: 12, color: '#ff7a1a' })),
  },
  special: use('fireball'),
  specialDown: use('blast'),
});
