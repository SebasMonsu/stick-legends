import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Ninja del Viento: Ninja del viento: tornado que atraviesa y desaparece.
export default defineCharacter({
  id: 'viento',
  name: 'Ninja del Viento',
  shortName: 'VIENTO',
  powers: ['Tornado que atraviesa (E)', 'Teletransporte (Q)'],
  buttons: ['TORNADO', 'TELEPORT'],
  colors: { body: '#c8d0d8', bodyBack: '#9aa4b0', accent: '#6ac8ff', accent2: '#ffffff' },
  accessories: ['scarf'],
  stats: { walkSpeed: 195, airJumps: 2 },
  moves: {
    e: power('TORNADO', 240, (f, w) => shoot(f, w, { speed: 340, size: 10, color: '#d8f0ff', color2: '#6ac8ff', damage: 6, pierce: true, life: 80, kb: { x: 120, y: 420 } })),
    q: power('TELEPORT', 180, (f, w) => blink(f, w, 170), { startup: 3 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
