import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Pulga: Muy chiquito y rapidísimo: difícil de pegarle.
export default defineCharacter({
  id: 'pulga',
  name: 'Pulga',
  shortName: 'PULGA',
  powers: ['Chiquito y muy rápido', 'Embestida (E)', 'Teletransporte (Q)'],
  buttons: ['EMBESTIDA', 'TELEPORT'],
  colors: { body: '#ff5ac8', bodyBack: '#c83a98', accent: '#ffffff', accent2: '#5dff9a' },
  accessories: ['antenna'],
  stats: { maxHealth: 85, walkSpeed: 215, airJumps: 3, weight: 0.7, jumpVelocity: 620 },
  renderScale: 1.05,
  moveScale: 0.85,
  body: { w: 14, h: 40 },
  moves: {
    e: power('EMBESTIDA', 180, (f, w) => dashStrike(f, w, { distance: 180, damage: 9, color: '#ff5ac8' }), { anim: 'dash', startup: 3 }),
    q: power('TELEPORT', 150, (f, w) => blink(f, w, 160), { startup: 2 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
