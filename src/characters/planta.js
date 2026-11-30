import { defineCharacter } from './base.js';
import { power, use, heal } from '../powers/kit.js';
import { throwRope } from '../powers/rope.js';

// Enredadera: raíces que atrapan y se cura con el sol.
export default defineCharacter({
  id: 'planta',
  name: 'Enredadera',
  shortName: 'PLANTA',
  powers: ['Raíz que atrapa y trae (E)', 'Fotosíntesis: se cura 18 (Q)'],
  buttons: ['RAIZ', 'CURAR'],
  colors: { body: '#3aa83a', bodyBack: '#2a7a2a', accent: '#e84a8a', accent2: '#8ae85a' },
  accessories: ['leafHead'],
  stats: { walkSpeed: 160 },
  moves: {
    root: power('RAIZ', 300, (f, w) => throwRope(f, w, 'lasso'), { anim: 'shoot', startup: 5 }),
    sun: power('CURAR', 720, (f, w) => heal(f, w, 18)),
  },
  special: use('root'),
  specialDown: use('sun'),
});
