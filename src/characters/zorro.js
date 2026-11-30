import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Zorro: Zorro astuto: zarpazo y una ilusión que lo hace invisible.
export default defineCharacter({
  id: 'zorro',
  name: 'Zorro',
  shortName: 'ZORRO',
  powers: ['Zarpazo veloz (E)', 'Ilusión: invisible 2.5 s (Q)'],
  buttons: ['ZARPAZO', 'ILUSION'],
  colors: { body: '#e86a1a', bodyBack: '#b84a10', accent: '#ffffff', accent2: '#ffffff', tailTip: '#ffffff' },
  accessories: ['catEars', 'tail'],
  stats: { walkSpeed: 190, airJumps: 2 },
  moves: {
    e: power('ZARPAZO', 200, (f, w) => dashStrike(f, w, { distance: 160, damage: 10, color: '#ffffff' }), { anim: 'dash', startup: 4 }),
    q: power('ILUSION', 600, (f, w) => goInvisible(f, w, 150), { startup: 3 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
