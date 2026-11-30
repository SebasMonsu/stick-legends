import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Oso Pardo: Oso enorme: zarpazo potente y rugido.
export default defineCharacter({
  id: 'oso',
  name: 'Oso Pardo',
  shortName: 'OSO',
  powers: ['Grande y fuerte', 'Zarpazo potente (E)', 'Rugido que empuja (Q)'],
  buttons: ['ZARPAZO', 'RUGIDO'],
  colors: { body: '#7a4a2a', bodyBack: '#5a321a', accent: '#c8a070', accent2: '#ffffff' },
  accessories: ['catEars'],
  stats: { maxHealth: 120, walkSpeed: 135, weight: 1.8, strength: 1.25 },
  renderScale: 1.6,
  moveScale: 1.15,
  body: { w: 24, h: 60 },
  moves: {
    e: biteMove('ZARPAZO', 240, 14, 0),
    q: power('RUGIDO', 360, (f, w) => pushWave(f, w, { radius: 130, force: 600, damage: 7, color: '#c8a070' })),
  },
  special: use('e'),
  specialDown: use('q'),
});
