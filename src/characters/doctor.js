import { defineCharacter } from './base.js';
import { power, use, shoot, heal, poison } from '../powers/kit.js';

// Doctora Cura: se cura y tira dardos de veneno.
export default defineCharacter({
  id: 'doctor',
  name: 'Doctora Cura',
  shortName: 'DOCTORA',
  powers: ['Curarse 22 de vida (E)', 'Dardo de veneno (Q)'],
  buttons: ['CURAR', 'VENENO'],
  colors: { body: '#f2f4f8', bodyBack: '#c8ccd6', accent: '#e0322a', accent2: '#5dff9a', outline: '#5a6070' },
  accessories: ['medCross'],
  stats: { walkSpeed: 165 },
  moves: {
    cure: power('CURAR', 720, (f, w) => heal(f, w, 22)),
    dart: power('VENENO', 300, (f, w) => shoot(f, w, {
      speed: 560, size: 3, color: '#7fe85a', color2: '#2a6a2a', damage: 3,
      onHitTarget: (a, t) => poison(t, 240, 2, '#7fe85a'),
    }), { anim: 'shoot' }),
  },
  special: use('cure'),
  specialDown: use('dart'),
});
