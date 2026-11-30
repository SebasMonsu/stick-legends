import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Bruja: Bruja: poción venenosa y hechizo de sapo (súper lento).
export default defineCharacter({
  id: 'bruja',
  name: 'Bruja',
  shortName: 'BRUJA',
  powers: ['Poción venenosa (E)', 'Hechizo: el rival queda súper lento (Q)'],
  buttons: ['POCION', 'HECHIZO'],
  colors: { body: '#2a5a2a', bodyBack: '#1a3a1a', accent: '#1a1a1a', accent2: '#c78bff' },
  accessories: ['wizardHat'],
  stats: { walkSpeed: 160 },
  moves: {
    e: power('POCION', 240, (f, w) => shoot(f, w, { speed: 340, up: 0.45, gravity: 900, size: 5, color: '#c78bff', color2: '#2a1a3a', damage: 5, life: 120, onHitTarget: (a, t) => poison(t, 240, 2, '#c78bff') }), { anim: 'throw' }),
    q: power('HECHIZO', 600, (f, w) => shoot(f, w, { speed: 500, size: 5, color: '#5dff9a', color2: '#ffffff', damage: 3, onHitTarget: (a, t, world) => slow(t, world, 210, 0.35) })),
  },
  special: use('e'),
  specialDown: use('q'),
});
