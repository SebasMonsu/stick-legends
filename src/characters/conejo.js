import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Conejo: Conejo: patada potente y súper salto.
export default defineCharacter({
  id: 'conejo',
  name: 'Conejo',
  shortName: 'CONEJO',
  powers: ['Patada potente (E)', 'Súper saltos 5 s (Q)'],
  buttons: ['PATADA', 'SUPERSALTO'],
  colors: { body: '#f4f4f4', bodyBack: '#d8d8e0', accent: '#ff9ac0', accent2: '#ff9ac0', outline: '#7a7a8a' },
  accessories: ['bunnyEars'],
  stats: { walkSpeed: 185, jumpVelocity: 700 },
  moves: {
    e: power('PATADA', 220, (f, w) => dashStrike(f, w, { distance: 150, damage: 11, color: '#ff9ac0' }), { anim: 'attack3', startup: 6 }),
    q: power('SUPERSALTO', 600, (f, w) => selfBuff(f, w, 'SALTOS', 300, (b) => ({ jumpVelocity: b.jumpVelocity * 1.35, airJumps: 3 }), '#ff9ac0')),
  },
  special: use('e'),
  specialDown: use('q'),
});
