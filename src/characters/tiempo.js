import { defineCharacter } from './base.js';
import { throwTimeBubble, rewind, recordHistory } from '../powers/time.js';

// RELOJ DEL TIEMPO: personaje creado por Claude.
// Un stickman índigo con un reloj en la cabeza que controla el tiempo.
export default defineCharacter({
  id: 'tiempo',
  name: 'Reloj del Tiempo',
  shortName: 'TIEMPO',
  powers: ['Burbuja del tiempo (E): congela al rival 2 s', 'Rebobinar (Q): vuelve 2 s atrás y recupera vida'],
  buttons: ['CONGELAR', 'REBOBINAR'],
  cooldownLabels: { rewind: 'REBOBINAR' },
  colors: { body: '#4a3aa8', bodyBack: '#33287a', accent: '#4fe3ff', accent2: '#ffd84a', smear: '#bff6ff' },
  accessories: ['clockHead', 'timeOrbs'],
  stats: { walkSpeed: 165 },
  moves: {
    bubble: { anim: 'shoot', startup: 8, active: 1, recovery: 12, hitbox: null, smear: false, cooldown: 600, label: 'CONGELAR', onActive: throwTimeBubble },
  },
  special: (f, world) => f.startMove('bubble', world),
  specialDown: rewind,
  update: recordHistory,
});
