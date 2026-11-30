import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Señor Arena: Hecho de arena: tormenta que ralentiza y se hunde en el suelo.
export default defineCharacter({
  id: 'arena',
  name: 'Señor Arena',
  shortName: 'ARENA',
  powers: ['Tormenta de arena: daña y ralentiza (E)', 'Hundirse: invisible y nada lo toca 2 s (Q)'],
  buttons: ['TORMENTA', 'HUNDIRSE'],
  colors: { body: '#d8b878', bodyBack: '#b89858', accent: '#8a6a3a', accent2: '#f4e0b0' },
  accessories: ['rockSpots'],
  stats: { walkSpeed: 165 },
  moves: {
    e: power('TORMENTA', 360, (f, w) => areaBlast(f, w, { radius: 100, damage: 8, size: 14, color: '#d8b878', kb: { x: 160, y: 120 }, onHitTarget: (a, t, world) => slow(t, world, 150, 0.5) })),
    q: power('HUNDIRSE', 600, (f, w) => { f.invuln = 120; goInvisible(f, w, 120); w.effects.dust(f.x, f.y, 12); }, { startup: 3 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
