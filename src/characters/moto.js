import { defineCharacter } from './base.js';
import { startRide, updateRide } from '../powers/moto.js';

// Azul en moto: anda en moto y, si choca al rival, la moto explota.
export default defineCharacter({
  id: 'moto',
  name: 'Piloto Azul',
  shortName: 'MOTO',
  powers: ['Subirse a la moto (E): va muy rápido', 'Si choca al rival (o GOLPE) ¡explota!'],
  buttons: ['MOTO', null],
  colors: { body: '#29b6ee', bodyBack: '#1b86b8', accent: '#5a6578', accent2: '#bfe8ff' },
  accessories: ['motorcycle'],
  stats: { walkSpeed: 170 },
  special: startRide,
  update: updateRide,
});
