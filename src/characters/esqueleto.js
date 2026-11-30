import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Esqueleto: Esqueleto: tira huesos y se desarma para esquivar.
export default defineCharacter({
  id: 'esqueleto',
  name: 'Esqueleto',
  shortName: 'ESQUELETO',
  powers: ['Hueso que vuelve (E)', 'Desarmarse: esquiva y reaparece (Q)'],
  buttons: ['HUESO', 'DESARMAR'],
  colors: { body: '#f0ece0', bodyBack: '#c8c0b0', accent: '#111111', accent2: '#ffffff', outline: '#5a5a5a' },
  accessories: ['skull'],
  stats: { walkSpeed: 170, weight: 0.85 },
  moves: {
    e: power('HUESO', 150, (f, w) => boomerang(f, w, { flag: 'boneOut', damage: 7, color: '#f0ece0', color2: '#8a8070' }), { anim: 'throw' }),
    q: power('DESARMAR', 420, (f, w) => { f.invuln = 50; blink(f, w, 140); }, { startup: 3 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
