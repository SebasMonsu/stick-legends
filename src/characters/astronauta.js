import { defineCharacter } from './base.js';
import { power, use, pullIn } from '../powers/kit.js';
import { fireLaser } from '../powers/laser.js';

// Astronauta: vuela con su jetpack, dispara un láser y tiene un rayo tractor.
export default defineCharacter({
  id: 'astronauta',
  name: 'Astronauta',
  shortName: 'ASTRONAUTA',
  powers: ['Vuela con jetpack', 'Láser del casco (E)', 'Rayo tractor: trae al rival (Q)'],
  buttons: ['LASER', 'TRACTOR'],
  colors: { body: '#eef0f4', bodyBack: '#c0c6d0', accent: '#ff8a2a', accent2: '#4fa8ff', outline: '#5a6070' },
  accessories: ['spaceHelmet', 'backpack'],
  stats: { canFly: true, flySpeed: 220, flyCost: 14, jumpVelocity: 700, walkSpeed: 150 },
  moves: {
    laser: { anim: 'laser', startup: 12, active: 24, recovery: 14, hitbox: null, float: true, cooldown: 300, label: 'LASER', onActive: fireLaser },
    tractor: power('TRACTOR', 300, (f, w) => pullIn(f, w, { color: '#4fa8ff' })),
  },
  special: use('laser'),
  specialDown: use('tractor'),
});
