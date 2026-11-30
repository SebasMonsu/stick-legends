import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Serpiente: Serpiente: escupe veneno y aprieta al rival.
export default defineCharacter({
  id: 'serpiente',
  name: 'Serpiente',
  shortName: 'SERPIENTE',
  powers: ['Escupir veneno (E)', 'Constrictor: lo trae y lo aturde (Q)'],
  buttons: ['VENENO', 'APRETAR'],
  colors: { body: '#4ab84a', bodyBack: '#2a8a2a', accent: '#ffffff', accent2: '#ffd84a' },
  accessories: ['fangs', 'tail'],
  stats: { walkSpeed: 175 },
  moves: {
    e: power('VENENO', 180, (f, w) => shoot(f, w, { speed: 500, size: 3, color: '#a8ff4a', color2: '#2a6a2a', damage: 3, onHitTarget: (a, t) => poison(t, 240, 2, '#a8ff4a') }), { anim: 'shoot' }),
    q: power('APRETAR', 420, (f, w) => { pullIn(f, w, { color: '#4ab84a' }); for (const t of w.fighters) if (t.team !== f.team && !t.isKO && !(t.invisible > 0)) stun(t, w, 40); }),
  },
  special: use('e'),
  specialDown: use('q'),
});
