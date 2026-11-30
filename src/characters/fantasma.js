import { defineCharacter } from './base.js';
import { power, use, teleportBehind } from '../powers/kit.js';

// Fantasma: aparece detrás del rival y puede atravesar los golpes.
export default defineCharacter({
  id: 'fantasma',
  name: 'Fantasma',
  shortName: 'FANTASMA',
  powers: ['Aparecer detrás del rival (E)', 'Atravesar: nada lo toca 1.5 s (Q)'],
  buttons: ['DETRAS', 'ATRAVESAR'],
  colors: { body: '#e8ecf4', bodyBack: '#b8c0d0', accent: '#8a6aff', accent2: '#2a2a3a', outline: '#6a7088' },
  accessories: ['ghostEyes'],
  stats: { weight: 0.8, airJumps: 2, walkSpeed: 160 },
  moves: {
    behind: power('DETRAS', 240, teleportBehind, { startup: 5 }),
    phase: power('ATRAVESAR', 600, (f, w) => { f.invuln = 90; f.invisible = 90; w.effects.ring(f.center.x, f.center.y, '#8a6aff', 30); }, { startup: 3 }),
  },
  special: use('behind'),
  specialDown: use('phase'),
});
