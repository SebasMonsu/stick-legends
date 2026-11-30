import { defineCharacter } from './base.js';
import { power, use, shoot, heal } from '../powers/kit.js';

// Vampiro: mordida que roba vida y murciélagos.
export default defineCharacter({
  id: 'vampiro',
  name: 'Vampiro',
  shortName: 'VAMPIRO',
  powers: ['Mordida: roba vida (E)', 'Murciélagos (Q)'],
  buttons: ['MORDIDA', 'MURCIELAGOS'],
  colors: { body: '#2a0a14', bodyBack: '#4a1020', accent: '#8a0a1a', accent2: '#ffffff', smear: '#ff4a6a' },
  accessories: ['cape', 'fangs'],
  stats: { walkSpeed: 165, airJumps: 2 },
  moves: {
    bite: {
      anim: 'attack1', startup: 6, active: 3, recovery: 14, cooldown: 240, label: 'MORDIDA',
      damage: 9, knockback: { x: 120, y: 0 }, hitstun: 22, hitstop: 8, shake: 2,
      hitbox: { x: 6, y: -60, w: 26, h: 18 }, smearColor: '#ff4a6a',
      onHit: (a, t, w) => heal(a, w, 9),
    },
    bats: power('MURCIELAGOS', 300, (f, w) => shoot(f, w, {
      count: 3, spread: 0.25, speed: 380, size: 3, color: '#2a0a14', color2: '#ff4a6a', damage: 4, life: 80,
    })),
  },
  special: use('bite'),
  specialDown: use('bats'),
});
