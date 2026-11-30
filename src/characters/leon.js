import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// León Dorado: Rey de la selva: rugido y zarpazo.
export default defineCharacter({
  id: 'leon',
  name: 'León Dorado',
  shortName: 'LEON',
  powers: ['Rugido que empuja (E)', 'Zarpazo veloz (Q)'],
  buttons: ['RUGIDO', 'ZARPAZO'],
  colors: { body: '#e8a83a', bodyBack: '#b87a20', accent: '#8a4a1a', accent2: '#c86a20', smear: '#ffe0a0' },
  accessories: ['mane'],
  stats: { walkSpeed: 175, strength: 1.1 },
  moves: {
    e: power('RUGIDO', 300, (f, w) => pushWave(f, w, { radius: 140, force: 560, damage: 6, color: '#ffd84a' })),
    q: power('ZARPAZO', 240, (f, w) => dashStrike(f, w, { distance: 170, damage: 12, color: '#ffe0a0' }), { anim: 'dash', startup: 5 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
