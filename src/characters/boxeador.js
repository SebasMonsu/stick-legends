import { defineCharacter } from './base.js';
import { use } from '../powers/kit.js';

// Boxeador: gancho al cielo y ráfaga de piñas. Pega fuerte.
export default defineCharacter({
  id: 'boxeador',
  name: 'Boxeador',
  shortName: 'BOXEADOR',
  powers: ['Gancho al cielo (E)', 'Ráfaga de piñas (Q)', 'Pega más fuerte'],
  buttons: ['GANCHO', 'RAFAGA'],
  colors: { body: '#f0a060', bodyBack: '#c87840', accent: '#d61f1f', accent2: '#ffffff', smear: '#ffd0a0' },
  accessories: ['gloves'],
  stats: { strength: 1.2, walkSpeed: 170 },
  moves: {
    uppercut: {
      anim: 'superPunch', startup: 8, active: 4, recovery: 16, cooldown: 240, label: 'GANCHO',
      damage: 12, knockback: { x: 120, y: 620 }, hitstun: 36, hitstop: 10, shake: 5, lunge: 260,
      hitbox: { x: 4, y: -62, w: 30, h: 40 }, smearColor: '#ffd84a',
    },
    combo: {
      anim: 'flurry', startup: 3, active: 24, recovery: 10, hitInterval: 3, smear: false, cooldown: 300, label: 'RAFAGA',
      damage: 2, knockback: { x: 50, y: 0 }, hitstun: 10, hitstop: 1, shake: 0.4, lunge: 200,
      hitbox: { x: 4, y: -56, w: 30, h: 30 },
    },
  },
  special: use('uppercut'),
  specialDown: use('combo'),
});
