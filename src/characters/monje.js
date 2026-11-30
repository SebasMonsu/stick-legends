import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Monje: Monje: palma de energía y meditación que cura y protege.
export default defineCharacter({
  id: 'monje',
  name: 'Monje',
  shortName: 'MONJE',
  powers: ['Palma de energía (E)', 'Meditación: cura 12 y bloquea 1 s (Q)'],
  buttons: ['PALMA', 'MEDITAR'],
  colors: { body: '#f0a040', bodyBack: '#c87820', accent: '#ffd84a', accent2: '#ffffff' },
  accessories: [],
  stats: { walkSpeed: 165 },
  moves: {
    e: power('PALMA', 240, (f, w) => shoot(f, w, { speed: 460, size: 9, color: '#ffe8a0', color2: '#ffd84a', damage: 9, life: 50, kb: { x: 380, y: 120 } })),
    q: power('MEDITAR', 600, (f, w) => { heal(f, w, 12); shield(f, w, 60, '#ffd84a'); }),
  },
  special: use('e'),
  specialDown: use('q'),
});
