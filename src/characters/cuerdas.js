import { defineCharacter } from './base.js';
import { throwRope } from '../powers/rope.js';

// Marrón con máscara de puntitos y cuerdas en los brazos:
// - E: lazo, atrapa al rival y lo trae.
// - Q: gancho, se cuelga del techo / plataformas y se impulsa hacia ahí.
export default defineCharacter({
  id: 'cuerdas',
  name: 'Máscara de Cuerdas',
  shortName: 'CUERDAS',
  powers: ['Lazo (E): atrapa al rival y lo trae (después espera 5 s)', 'Gancho (Q): se cuelga del techo o plataformas'],
  buttons: ['LAZO', 'GANCHO'],
  colors: { body: '#4a4440', bodyBack: '#2e2a27', accent: '#8a8078', accent2: '#c9b089' },
  accessories: ['ropeArms', 'gridMask'],
  stats: { walkSpeed: 165 },
  moves: {
    lasso: { anim: 'shoot', startup: 5, active: 1, recovery: 14, hitbox: null, smear: false, cooldown: 40, label: 'LAZO', onActive: (f, w) => throwRope(f, w, 'lasso') },
    grapple: { anim: 'grappleUp', startup: 4, active: 1, recovery: 8, hitbox: null, smear: false, onActive: (f, w) => throwRope(f, w, 'grapple') },
  },
  special: (f, world) => !f.ropeOut && f.startMove('lasso', world),
  specialDown: (f, world) => !f.ropeOut && f.startMove('grapple', world),
});
