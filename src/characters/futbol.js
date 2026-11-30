import { defineCharacter } from './base.js';
import { kickBall, placeGoal, updateGoal } from '../powers/football.js';

// Verde con una pelota en la mano: la patea y va rebotando (poco tiempo).
export default defineCharacter({
  id: 'futbol',
  name: 'Verde Fútbol',
  shortName: 'FUTBOL',
  powers: ['Patear la pelota (E): rebota y desaparece', 'Arco (Q): si el rival lo toca, ¡pelotazo! (cada 15 s)'],
  buttons: ['PELOTA', 'ARCO'],
  colors: { body: '#6be3a5', bodyBack: '#3fb57c', accent: '#2e8a5c', accent2: '#8af5c0' },
  accessories: ['ballHand'],
  stats: { walkSpeed: 175, jumpVelocity: 660 },
  moves: {
    jab3: { damage: 11 },
    goal: { anim: 'throw', startup: 6, active: 1, recovery: 10, hitbox: null, cooldown: 900, label: 'ARCO', onActive: placeGoal },
    kick: { anim: 'attack3', startup: 8, active: 1, recovery: 12, hitbox: null, smear: false, cooldown: 60, label: 'PELOTA', onActive: kickBall },
  },
  special: (f, world) => !f.ballOut && f.startMove('kick', world),
  specialDown: (f, world) => f.startMove('goal', world),
  update: updateGoal,
});
