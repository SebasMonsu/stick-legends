import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast } from '../powers/kit.js';

// Gólem de Piedra: lento pero muy duro. Terremoto y roca lanzada.
function quake(f, world) {
  world.effects.groundSlam(f.x, f.y, 110);
  areaBlast(f, world, { x: f.x, y: f.y - 10, radius: 115, damage: 12, size: 20, kb: { x: 260, y: 420 } });
}

export default defineCharacter({
  id: 'golem',
  name: 'Gólem de Piedra',
  shortName: 'GOLEM',
  powers: ['Terremoto alrededor (E)', 'Tirar una roca (Q)', 'Muy resistente pero lento'],
  buttons: ['TERREMOTO', 'ROCA'],
  colors: { body: '#8a7a6a', bodyBack: '#6a5a4a', accent: '#5a4a3a', accent2: '#a8d060' },
  accessories: ['rockSpots'],
  stats: { walkSpeed: 125, weight: 1.6, damageTaken: 0.75, strength: 1.2, jumpVelocity: 600 },
  moves: {
    quake: power('TERREMOTO', 360, quake, { anim: 'superPunch', startup: 14 }),
    rock: power('ROCA', 300, (f, w) => shoot(f, w, {
      speed: 380, up: 0.3, gravity: 800, size: 8, color: '#8a7a6a', color2: '#5a4a3a', damage: 12, life: 120,
    }), { anim: 'throw' }),
  },
  special: use('quake'),
  specialDown: use('rock'),
});
