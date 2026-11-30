import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';
import { fireLaser } from '../powers/laser.js';

// Señora Luz: Hecha de luz: rayo de luz y destello que aturde.
export default defineCharacter({
  id: 'luz',
  name: 'Señora Luz',
  shortName: 'LUZ',
  powers: ['Rayo de luz (E)', 'Destello: aturde a los que están cerca (Q)'],
  buttons: ['RAYO', 'DESTELLO'],
  colors: { body: '#fff6c8', bodyBack: '#e8d890', accent: '#ffffff', accent2: '#ffd84a', outline: '#b89a30' },
  accessories: ['halo'],
  stats: { walkSpeed: 170 },
  moves: {
    laser: { anim: 'laser', startup: 10, active: 22, recovery: 12, hitbox: null, float: true, cooldown: 300, label: 'RAYO', onActive: fireLaser },
    q: power('DESTELLO', 480, (f, w) => { w.screenFlash = 6; for (const t of w.fighters) { if (t.team === f.team || t.isKO) continue; if (Math.abs(t.x - f.x) < 140) stun(t, w, 60); } }),
  },
  special: use('laser'), // (el rayo necesita que el movimiento se llame 'laser')
  specialDown: use('q'),
});
