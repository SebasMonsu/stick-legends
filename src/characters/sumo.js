import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Luchador de Sumo: Gigante del sumo: empujón y pisotón.
export default defineCharacter({
  id: 'sumo',
  name: 'Luchador de Sumo',
  shortName: 'SUMO',
  powers: ['Es grande y pesado', 'Empujón (E)', 'Pisotón (Q)'],
  buttons: ['EMPUJON', 'PISOTON'],
  colors: { body: '#f0c8a0', bodyBack: '#d0a880', accent: '#2a2a6a', accent2: '#ffffff' },
  accessories: ['topknot'],
  stats: { maxHealth: 125, walkSpeed: 120, weight: 2.2, damageTaken: 0.9, strength: 1.2 },
  renderScale: 1.65,
  moveScale: 1.15,
  body: { w: 24, h: 62 },
  moves: {
    e: power('EMPUJON', 240, (f, w) => pushWave(f, w, { radius: 100, force: 680, damage: 8, color: '#ffffff' })),
    q: power('PISOTON', 360, (f, w) => { w.effects.groundSlam(f.x, f.y, 110); areaBlast(f, w, { x: f.x, y: f.y - 10, radius: 110, damage: 12, size: 14 }); }, { anim: 'superPunch', startup: 12 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
