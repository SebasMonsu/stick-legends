import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Beisbolista: Beisbolista: pelota rápida y batazo de jonrón.
export default defineCharacter({
  id: 'beisbol',
  name: 'Beisbolista',
  shortName: 'BEISBOL',
  powers: ['Pelota rápida (E)', 'Batazo: lo manda a volar (Q)'],
  buttons: ['PELOTA', 'BATAZO'],
  colors: { body: '#f4f4f4', bodyBack: '#c8c8d0', accent: '#d61f1f', accent2: '#3a3a8a', outline: '#5a5a6a', capColor: '#2a3a8a' },
  accessories: ['cap'],
  stats: { walkSpeed: 165 },
  moves: {
    e: power('PELOTA', 100, (f, w) => shoot(f, w, { speed: 700, size: 3, color: '#ffffff', color2: '#d61f1f', damage: 6 }), { anim: 'throw' }),
    q: { anim: 'superPunch', startup: 10, active: 4, recovery: 18, cooldown: 300, label: 'BATAZO', damage: 13, knockback: { x: 620, y: 420 }, hitstun: 40, hitstop: 12, shake: 6, lunge: 200, hitbox: { x: 4, y: -58, w: 40, h: 30 }, smearColor: '#ffd84a' },
  },
  special: use('e'),
  specialDown: use('q'),
});
