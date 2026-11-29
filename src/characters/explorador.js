import { defineCharacter } from './base.js';
import { cycleWeapon, fireBullet, updateAmmo } from '../powers/weapons.js';

// Explorador verde con visor: usa armas (espada o bláster).
const SHOT = { anim: 'shoot', startup: 3, active: 1, recovery: 9, hitbox: null, smear: false, next: null, lunge: 0, onActive: fireBullet };

export default defineCharacter({
  id: 'explorador',
  name: 'Explorador Verde',
  shortName: 'EXPLORADOR',
  powers: ['Cambiar arma (E): espada o bláster', 'Espada: más alcance y daño', 'Bláster: 3 tiros y recarga 2s (mientras, golpea)'],
  buttons: ['ARMA', null],
  colors: { body: '#2f6f5a', bodyBack: '#1f4a3d', accent: '#4aa8ff', accent2: '#d8f0ff', smear: '#bfe8ff' },
  accessories: ['helmet', 'visor', 'weapon'],
  stats: { jumpVelocity: 690, airAccel: 1600 },
  // movimientos que cambian según el arma equipada
  weaponMoves: {
    espada: {
      jab1: { damage: 7, hitbox: { x: 6, w: 40, h: 18, y: -54 }, smearColor: '#bfe8ff' },
      jab2: { damage: 8, hitbox: { x: 6, w: 42, h: 18, y: -54 }, smearColor: '#bfe8ff' },
      jab3: { damage: 13, hitbox: { x: 4, w: 44, h: 30 }, smearColor: '#bfe8ff' },
      air: { damage: 9, hitbox: { x: 0, w: 40, h: 34, y: -44 }, smearColor: '#bfe8ff' },
    },
    blaster: { jab1: SHOT, air: { ...SHOT, float: false } },
  },
  special: cycleWeapon,
  update: updateAmmo,
});
