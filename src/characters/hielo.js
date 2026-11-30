import { defineCharacter } from './base.js';
import { power, use, shoot, shield } from '../powers/kit.js';

// Escarcha: dardo de hielo que congela y escudo de hielo.
export default defineCharacter({
  id: 'hielo',
  name: 'Escarcha',
  shortName: 'ESCARCHA',
  powers: ['Dardo de hielo: congela 1 s (E)', 'Escudo de hielo 2.5 s (Q)'],
  buttons: ['HIELO', 'ESCUDO'],
  colors: { body: '#9fe6ff', bodyBack: '#5fb8e0', accent: '#e8fbff', accent2: '#4fa8ff', outline: '#2a6a8a', smear: '#e8fbff' },
  accessories: ['crystalHead'],
  stats: { walkSpeed: 165 },
  moves: {
    iceDart: power('HIELO', 300, (f, w) => shoot(f, w, {
      speed: 540, size: 4, color: '#bff6ff', color2: '#4fa8ff', damage: 5, trail: '#e8fbff',
      onHitTarget: (a, t, world) => { t.frozen = 60; world.effects.text(t.center.x, t.center.y - 50, '¡CONGELADO!', '#bff6ff'); },
    }), { anim: 'shoot' }),
    iceShield: power('ESCUDO', 600, (f, w) => shield(f, w, 150, '#bff6ff')),
  },
  special: use('iceDart'),
  specialDown: use('iceShield'),
});
