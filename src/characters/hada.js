import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Hada: Hada voladora: polvo mágico que aturde y curación.
export default defineCharacter({
  id: 'hada',
  name: 'Hada',
  shortName: 'HADA',
  powers: ['Vuela', 'Polvo mágico que aturde (E)', 'Curarse 15 (Q)'],
  buttons: ['POLVO', 'CURAR'],
  colors: { body: '#c8a8ff', bodyBack: '#9a7ad8', accent: '#f0e8ff', accent2: '#ffd84a', wingShade: '#d8c8ff' },
  accessories: ['wings'],
  stats: { canFly: true, flySpeed: 240, flyCost: 12, walkSpeed: 160, weight: 0.75 },
  moves: {
    e: power('POLVO', 300, (f, w) => shoot(f, w, { count: 3, spread: 0.15, speed: 360, size: 3, color: '#fff6a0', color2: '#c8a8ff', damage: 2, life: 60, onHitTarget: (a, t, world) => stun(t, world, 30) })),
    q: power('CURAR', 720, (f, w) => heal(f, w, 15)),
  },
  special: use('e'),
  specialDown: use('q'),
});
