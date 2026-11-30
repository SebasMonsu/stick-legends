import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Murciélago: Murciélago: vuela, ondas de sonar y chupa vida.
export default defineCharacter({
  id: 'murcielago',
  name: 'Murciélago',
  shortName: 'MURCIELAGO',
  powers: ['Vuela', 'Sonar que atraviesa (E)', 'Chupar vida (Q)'],
  buttons: ['SONAR', 'CHUPAR'],
  colors: { body: '#3a1a4a', bodyBack: '#2a103a', accent: '#5a3a6a', accent2: '#ff4a6a', wingShade: '#1a0a2a' },
  accessories: ['wings', 'fangs'],
  stats: { canFly: true, flySpeed: 250, flyCost: 14, walkSpeed: 160, weight: 0.8 },
  moves: {
    e: power('SONAR', 180, (f, w) => shoot(f, w, { speed: 480, size: 6, color: '#c78bff', color2: '#ffffff', damage: 5, pierce: true, life: 60 })),
    q: biteMove('CHUPAR', 300, 9, 9),
  },
  special: use('e'),
  specialDown: use('q'),
});
