import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Cazador de Sombras: Cazador nocturno: shurikens y desaparece.
export default defineCharacter({
  id: 'cazador',
  name: 'Cazador de Sombras',
  shortName: 'CAZADOR',
  powers: ['3 shurikens (E)', 'Teletransporte (Q)'],
  buttons: ['SHURIKEN', 'TELEPORT'],
  colors: { body: '#3a1a5a', bodyBack: '#2a103e', accent: '#111111', accent2: '#c78bff' },
  accessories: ['banditMask', 'scarf'],
  stats: { walkSpeed: 190, airJumps: 2 },
  moves: {
    e: power('SHURIKEN', 180, (f, w) => shoot(f, w, { count: 3, spread: 0.12, speed: 620, size: 3, color: '#c0c0c0', color2: '#3a3a3a', damage: 4 }), { anim: 'throw' }),
    q: power('TELEPORT', 180, (f, w) => blink(f, w, 160), { startup: 3 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
