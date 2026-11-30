import { defineCharacter } from './base.js';
import { power, use, pullIn, pushWave } from '../powers/kit.js';

// Imán: atrae al rival y lo repele.
export default defineCharacter({
  id: 'iman',
  name: 'Imán',
  shortName: 'IMAN',
  powers: ['Atraer al rival (E)', 'Repeler a todos (Q)'],
  buttons: ['ATRAER', 'REPELER'],
  colors: { body: '#d61f1f', bodyBack: '#a01818', accent: '#3a6aff', accent2: '#d9dee6' },
  accessories: ['magnetHead'],
  stats: { walkSpeed: 160 },
  moves: {
    attract: power('ATRAER', 240, (f, w) => pullIn(f, w, { speed: 700, color: '#ff4a4a' })),
    repel: power('REPELER', 300, (f, w) => pushWave(f, w, { radius: 140, force: 640, damage: 4, color: '#3a6aff' })),
  },
  special: use('attract'),
  specialDown: use('repel'),
});
