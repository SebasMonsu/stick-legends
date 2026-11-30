import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Titán: Gigante: más grande, más fuerte, más lento.
export default defineCharacter({
  id: 'titan',
  name: 'Titán',
  shortName: 'TITAN',
  powers: ['Es enorme y muy resistente', 'Pisotón (E)', 'Empujón gigante (Q)'],
  buttons: ['PISOTON', 'EMPUJON'],
  colors: { body: '#7a5a8a', bodyBack: '#5a3a6a', accent: '#3a2a4a', accent2: '#ffd84a' },
  accessories: ['rockSpots'],
  stats: { maxHealth: 130, walkSpeed: 120, weight: 2, damageTaken: 0.85, strength: 1.3, jumpVelocity: 640 },
  renderScale: 1.9,
  moveScale: 1.25,
  body: { w: 26, h: 72 },
  moves: {
    e: power('PISOTON', 300, (f, w) => { w.effects.groundSlam(f.x, f.y, 120); areaBlast(f, w, { x: f.x, y: f.y - 10, radius: 120, damage: 12, size: 18 }); }, { anim: 'superPunch', startup: 12 }),
    q: power('EMPUJON', 300, (f, w) => pushWave(f, w, { radius: 120, force: 700, damage: 8, color: '#ffd84a' })),
  },
  special: use('e'),
  specialDown: use('q'),
});
