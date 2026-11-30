import { defineCharacter } from './base.js';
import { power, use, shoot } from '../powers/kit.js';
import { throwRope } from '../powers/rope.js';

// Pirata: bala de cañón que explota y gancho para traer al rival.
export default defineCharacter({
  id: 'pirata',
  name: 'Pirata',
  shortName: 'PIRATA',
  powers: ['Bala de cañón que explota (E)', 'Gancho que trae al rival (Q)'],
  buttons: ['CAÑON', 'GANCHO'],
  colors: { body: '#2a3a6a', bodyBack: '#1a264a', accent: '#d61f1f', accent2: '#1a1a1a' },
  accessories: ['headband', 'eyepatch'],
  stats: { walkSpeed: 160 },
  moves: {
    cannon: power('CAÑON', 300, (f, w) => shoot(f, w, {
      speed: 420, up: 0.35, gravity: 900, size: 7, color: '#2a2a2a', color2: '#6a6a6a', damage: 13, explode: true, life: 120,
    }), { anim: 'shoot' }),
    hook: power('GANCHO', 300, (f, w) => throwRope(f, w, 'lasso'), { anim: 'shoot', startup: 5 }),
  },
  special: use('cannon'),
  specialDown: use('hook'),
});
