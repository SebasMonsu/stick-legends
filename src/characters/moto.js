import { defineCharacter } from './base.js';
import { startRide, startPlane, updateRide } from '../powers/moto.js';

// Azul en moto: anda en moto y, si choca al rival, la moto explota.
export default defineCharacter({
  id: 'moto',
  name: 'Piloto Azul',
  shortName: 'MOTO',
  powers: ['Moto (E) o avión (Q, vuela ~3 s)', 'Si choca al rival (o GOLPE) ¡explota! Resiste más los golpes'],
  buttons: ['MOTO', 'AVION'],
  cooldownLabels: { moto: 'MOTO/AVION' },
  colors: { body: '#29b6ee', bodyBack: '#1b86b8', accent: '#5a6578', accent2: '#bfe8ff' },
  accessories: ['motorcycle', 'airplane'],
  stats: { walkSpeed: 170, damageTaken: 0.65 }, // recibe 35% menos daño
  special: startRide,
  specialDown: startPlane,
  update: updateRide,
});
