import { defineCharacter } from './base.js';
import { power, use, lightning, dashStrike } from '../powers/kit.js';

// Rayo Amarillo: hace caer rayos del cielo y corre como la electricidad.
export default defineCharacter({
  id: 'trueno',
  name: 'Rayo Amarillo',
  shortName: 'RAYO',
  powers: ['Rayo del cielo sobre el rival (E)', 'Carrera eléctrica que atraviesa (Q)'],
  buttons: ['RAYO', 'CARRERA'],
  colors: { body: '#ffe84a', bodyBack: '#d9b21e', accent: '#ffffff', accent2: '#4fa8ff', outline: '#7a6a10', smear: '#ffffff' },
  accessories: ['boltHead'],
  stats: { walkSpeed: 185, dashCooldown: 20 },
  moves: {
    bolt: power('RAYO', 300, (f, w) => lightning(f, w, { damage: 14 })),
    zap: power('CARRERA', 240, (f, w) => dashStrike(f, w, { distance: 190, damage: 10, color: '#ffe84a' }), { anim: 'dash', startup: 4 }),
  },
  special: use('bolt'),
  specialDown: use('zap'),
});
