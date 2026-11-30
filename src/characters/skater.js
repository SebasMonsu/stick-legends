import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Skater: Skater: patineta veloz y truco.
export default defineCharacter({
  id: 'skater',
  name: 'Skater',
  shortName: 'SKATER',
  powers: ['Patineta que atropella (E)', 'Truco: salto y teletransporte (Q)'],
  buttons: ['PATINETA', 'TRUCO'],
  colors: { body: '#3a8ad8', bodyBack: '#2a6ab0', accent: '#ff7a1a', accent2: '#ffe84a', capColor: '#ff7a1a', glasses: '#1a1a1a' },
  accessories: ['cap', 'glasses'],
  stats: { walkSpeed: 185 },
  moves: {
    e: power('PATINETA', 220, (f, w) => dashStrike(f, w, { distance: 260, damage: 9, color: '#ff7a1a' }), { anim: 'dash', startup: 3 }),
    q: power('TRUCO', 200, (f, w) => { f.vy = -700; f.onGround = false; blink(f, w, 100); }, { startup: 3 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
