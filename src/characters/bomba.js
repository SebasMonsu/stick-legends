import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast } from '../powers/kit.js';
import { applyHit } from '../combat/combat.js';

// Bombardero: tira bombas y puede explotar él mismo (le duele un poco).
function selfDestruct(f, world) {
  areaBlast(f, world, { radius: 95, damage: 16, color: '#ff4a1a', size: 50 });
  f.health = Math.max(1, f.health - 8);
  f.vy = -380;
  f.onGround = false;
}

export default defineCharacter({
  id: 'bomba',
  name: 'Bombardero',
  shortName: 'BOMBA',
  powers: ['Tirar bomba que explota (E)', 'Autoexplosión grande (Q, le quita 8 de vida)'],
  buttons: ['BOMBA', 'EXPLOTAR'],
  colors: { body: '#1a1a1a', bodyBack: '#3a3a3a', accent: '#ff4a1a', accent2: '#ffd84a' },
  accessories: ['bombHand'],
  stats: { walkSpeed: 160 },
  moves: {
    bomb: power('BOMBA', 240, (f, w) => shoot(f, w, {
      speed: 300, up: 0.6, gravity: 1000, size: 6, color: '#1a1a1a', color2: '#ff4a1a', damage: 4, life: 140,
      blastOnEnd: { radius: 60, damage: 10, color: '#ff4a1a' },
    }), { anim: 'throw' }),
    boom: power('EXPLOTAR', 600, selfDestruct, { startup: 14 }),
  },
  special: use('bomb'),
  specialDown: use('boom'),
});
