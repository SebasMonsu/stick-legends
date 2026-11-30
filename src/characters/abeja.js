import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Abeja Reina: Vuela y pica: aguijón venenoso y enjambre.
export default defineCharacter({
  id: 'abeja',
  name: 'Abeja Reina',
  shortName: 'ABEJA',
  powers: ['Vuela', 'Aguijón venenoso (E)', 'Enjambre que persigue (Q)'],
  buttons: ['AGUIJON', 'ENJAMBRE'],
  colors: { body: '#ffd21a', bodyBack: '#1a1a1a', accent: '#e8f4ff', accent2: '#1a1a1a', wingShade: '#b8d8f0', outline: '#5a4a00' },
  accessories: ['wings', 'antenna'],
  stats: { canFly: true, flySpeed: 250, flyCost: 14, walkSpeed: 165, weight: 0.8 },
  moves: {
    e: power('AGUIJON', 150, (f, w) => shoot(f, w, { speed: 620, size: 2, color: '#1a1a1a', color2: '#ffd21a', damage: 4, onHitTarget: (a, t) => poison(t, 180, 2, '#ffd21a') }), { anim: 'shoot' }),
    q: power('ENJAMBRE', 360, (f, w) => shoot(f, w, { count: 4, spread: 0.3, speed: 300, homing: 700, size: 2, color: '#ffd21a', color2: '#1a1a1a', damage: 3, life: 130 })),
  },
  special: use('e'),
  specialDown: use('q'),
});
