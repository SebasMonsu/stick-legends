import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Búho: Búho nocturno: vuela, tira plumas y chilla.
export default defineCharacter({
  id: 'buho',
  name: 'Búho',
  shortName: 'BUHO',
  powers: ['Vuela', 'Plumas afiladas (E)', 'Chillido que aturde (Q)'],
  buttons: ['PLUMAS', 'CHILLIDO'],
  colors: { body: '#8a6a4a', bodyBack: '#6a4a2a', accent: '#c8a070', accent2: '#ffd84a', wingShade: '#5a3a1a' },
  accessories: ['wings', 'eyes'],
  stats: { canFly: true, flySpeed: 230, flyCost: 14, walkSpeed: 150, weight: 0.85 },
  moves: {
    e: power('PLUMAS', 150, (f, w) => shoot(f, w, { count: 3, spread: 0.15, speed: 560, size: 2, color: '#c8a070', color2: '#5a3a1a', damage: 4 }), { anim: 'throw' }),
    q: power('CHILLIDO', 480, (f, w) => { for (const t of w.fighters) { if (t.team === f.team || t.isKO) continue; if (Math.abs(t.x - f.x) < 130) stun(t, w, 50); } w.effects.ring(f.center.x, f.center.y, '#ffd84a', 130); }),
  },
  special: use('e'),
  specialDown: use('q'),
});
