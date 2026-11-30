import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Tortuga Ninja: Tortuga: caparazón giratorio y se esconde en él.
export default defineCharacter({
  id: 'tortuga',
  name: 'Tortuga Ninja',
  shortName: 'TORTUGA',
  powers: ['Caparazón giratorio (E)', 'Esconderse: bloquea 2.5 s (Q)', 'Muy resistente'],
  buttons: ['GIRO', 'CAPARAZON'],
  colors: { body: '#4ab04a', bodyBack: '#2e8a2e', accent: '#8a6a2a', accent2: '#c8a050' },
  accessories: ['shell'],
  stats: { walkSpeed: 150, damageTaken: 0.85, weight: 1.3 },
  moves: {
    e: power('GIRO', 260, (f, w) => dashStrike(f, w, { distance: 210, damage: 11, color: '#8a6a2a' }), { anim: 'dash', startup: 4 }),
    q: power('CAPARAZON', 600, (f, w) => shield(f, w, 150, '#c8a050')),
  },
  special: use('e'),
  specialDown: use('q'),
});
