import { defineCharacter } from './base.js';
import { power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield, poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove } from '../powers/kit.js';

// Luchador Enmascarado: Luchador: tacleada y plancha desde el aire.
export default defineCharacter({
  id: 'luchador',
  name: 'Luchador Enmascarado',
  shortName: 'LUCHADOR',
  powers: ['Tacleada (E)', 'Plancha: salta y cae con fuerza (Q)', 'Pega fuerte'],
  buttons: ['TACLEADA', 'PLANCHA'],
  colors: { body: '#2a6ad6', bodyBack: '#1a4aa0', accent: '#ffd84a', accent2: '#d61f1f' },
  accessories: ['banditMask'],
  stats: { walkSpeed: 160, strength: 1.25, weight: 1.3 },
  moves: {
    e: power('TACLEADA', 240, (f, w) => dashStrike(f, w, { distance: 160, damage: 14, color: '#ffd84a' }), { anim: 'dash', startup: 6 }),
    q: { anim: 'slam', startup: 14, active: 600, recovery: 12, smear: false, cooldown: 360, label: 'PLANCHA', damage: 8, knockback: { x: 200, y: 260 }, hitstun: 24, hitstop: 6, hitbox: { x: -16, y: -30, w: 32, h: 32 }, onStart(f) { f.vy = -720; f.onGround = false; }, onTick(f, w, t) { if (t > 14) f.setLocalVel(f.lvx * 0.9, Math.max(f.lvy, 900)); }, onLand(f, w) { w.effects.groundSlam(f.x, f.y, 90); areaBlast(f, w, { x: f.x, y: f.y - 10, radius: 100, damage: 12, size: 16 }); } },
  },
  special: use('e'),
  specialDown: use('q'),
});
