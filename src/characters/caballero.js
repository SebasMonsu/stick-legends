import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang } from '../powers/kit.js';

// Caballero: Caballero con armadura: estocada y escudo.
export default defineCharacter({
  id: 'caballero',
  name: 'Caballero',
  shortName: 'CABALLERO',
  powers: ['Estocada veloz (E)', 'Escudo 2 s (Q)', 'Armadura resistente'],
  buttons: ['ESTOCADA', 'ESCUDO'],
  colors: { body: '#a8b0c0', bodyBack: '#7a8290', accent: '#d61f1f', accent2: '#ffd84a' },
  accessories: ['helmet', 'cape'],
  stats: { walkSpeed: 145, damageTaken: 0.85, weight: 1.3 },
  moves: {
    e: power('ESTOCADA', 240, (f, w) => dashStrike(f, w, { distance: 170, damage: 12, color: '#ffffff' }), { anim: 'dash', startup: 5 }),
    q: power('ESCUDO', 540, (f, w) => shield(f, w, 120, '#ffd84a')),
  },
  special: use('e'),
  specialDown: use('q'),
});
