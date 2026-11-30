import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Arquero: Arquero: flecha rápida y lluvia de flechas.
export default defineCharacter({
  id: 'arquero',
  name: 'Arquero',
  shortName: 'ARQUERO',
  powers: ['Flecha rápida (E)', 'Lluvia de flechas sobre el rival (Q)'],
  buttons: ['FLECHA', 'LLUVIA'],
  colors: { body: '#3a7a3a', bodyBack: '#2a5a2a', accent: '#6a4a2a', accent2: '#c8a050' },
  accessories: ['headband'],
  stats: { walkSpeed: 170 },
  moves: {
    e: power('FLECHA', 90, (f, w) => shoot(f, w, { speed: 720, size: 2, damage: 8, kb: { x: 220, y: 60 }, draw: (ctx, p) => { ctx.fillStyle = '#c8a050'; ctx.fillRect(Math.round(p.x - 6), Math.round(p.y), 12, 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(p.x + (p.vx > 0 ? 5 : -7)), Math.round(p.y - 1), 2, 3); } }), { anim: 'shoot', startup: 6 }),
    q: power('LLUVIA', 360, (f, w) => rainOn(f, w, { count: 5, damage: 4, color: '#c8a050', color2: '#ffffff' })),
  },
  special: use('e'),
  specialDown: use('q'),
});
