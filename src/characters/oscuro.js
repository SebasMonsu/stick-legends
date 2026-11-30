import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Señor Oscuro: Señor de la oscuridad: orbe que persigue y drena vida.
export default defineCharacter({
  id: 'oscuro',
  name: 'Señor Oscuro',
  shortName: 'OSCURO',
  powers: ['Orbe oscuro que persigue (E)', 'Drenar vida alrededor (Q)'],
  buttons: ['ORBE', 'DRENAR'],
  colors: { body: '#1a0a2a', bodyBack: '#2a1a3a', accent: '#7a3fd0', accent2: '#c78bff' },
  accessories: ['eyes', 'cape'],
  stats: { walkSpeed: 160 },
  moves: {
    e: power('ORBE', 240, (f, w) => shoot(f, w, { speed: 300, homing: 700, size: 6, color: '#3a1a5a', color2: '#c78bff', damage: 8, life: 160 })),
    q: power('DRENAR', 540, (f, w) => areaBlast(f, w, { radius: 90, damage: 8, size: 12, color: '#c78bff', onHitTarget: (a, t, world) => heal(a, world, 8) })),
  },
  special: use('e'),
  specialDown: use('q'),
});
