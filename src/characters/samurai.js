import { defineCharacter } from './base.js';
import { power, use, dashStrike, shield } from '../powers/kit.js';

// Samurái: corte veloz que atraviesa y guardia que bloquea.
export default defineCharacter({
  id: 'samurai',
  name: 'Samurái',
  shortName: 'SAMURAI',
  powers: ['Corte veloz que atraviesa (E)', 'Guardia: bloquea 1 s (Q)'],
  buttons: ['CORTE', 'GUARDIA'],
  colors: { body: '#c81e2a', bodyBack: '#8a141c', accent: '#1a1a1a', accent2: '#e8e0c8', smear: '#ffffff' },
  accessories: ['topknot'],
  stats: { walkSpeed: 175 },
  moves: {
    slash: power('CORTE', 300, (f, w) => dashStrike(f, w, { distance: 200, damage: 14, color: '#ffffff' }), { anim: 'dash', startup: 6 }),
    guard: power('GUARDIA', 240, (f, w) => shield(f, w, 60, '#ffffff'), { startup: 2, recovery: 6 }),
  },
  special: use('slash'),
  specialDown: use('guard'),
});
