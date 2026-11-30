import { defineCharacter } from './base.js';
import { power, use, pushWave } from '../powers/kit.js';

// Rey Púrpura: onda real que empuja a todos y furia real (pega más fuerte).
function royalFury(f, world) {
  f.applyBuff({ ticks: 300, label: 'FURIA', color: '#ffd84a', trail: true, stats: { strength: 1.5, walkSpeed: f.baseStats.walkSpeed * 1.2 } }, world);
}

export default defineCharacter({
  id: 'rey',
  name: 'Rey Púrpura',
  shortName: 'REY',
  powers: ['Onda real que empuja lejos (E)', 'Furia real: pega más fuerte 5 s (Q)'],
  buttons: ['ONDA', 'FURIA'],
  colors: { body: '#7a3fd0', bodyBack: '#552a9a', accent: '#d61f6a', accent2: '#ffd84a' },
  accessories: ['cape', 'crown'],
  stats: { walkSpeed: 155, weight: 1.1 },
  moves: {
    wave: power('ONDA', 360, (f, w) => pushWave(f, w, { radius: 130, force: 560, damage: 6, color: '#ffd84a' })),
    fury: power('FURIA', 900, royalFury),
  },
  special: use('wave'),
  specialDown: use('fury'),
});
