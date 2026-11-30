import { defineCharacter } from './base.js';

// Rosa con círculos en las manos: poder de velocidad (más rápida y pega más fuerte).
function speedUp(f, world) {
  if (f.cooldowns.speed > 0) {
    world.effects.text(f.center.x, f.center.y - 44, `VELOCIDAD ${Math.ceil(f.cooldowns.speed / 60)}S`, '#9ad');
    return false;
  }
  const b = f.baseStats;
  f.cooldowns.speed = 600;
  f.applyBuff({
    ticks: 300, label: 'VELOCIDAD', color: '#ff9ac0', trail: true,
    stats: {
      walkSpeed: b.walkSpeed * 1.9, dashSpeed: b.dashSpeed * 1.4, groundAccel: b.groundAccel * 1.8,
      airAccel: b.airAccel * 1.6, jumpVelocity: b.jumpVelocity * 1.08, strength: 1.5, dashCooldown: 12,
    },
  }, world);
  return true;
}

export default defineCharacter({
  id: 'veloz',
  name: 'Rosa Veloz',
  shortName: 'VELOZ',
  powers: ['Modo velocidad 5 s (E): mucho más rápida', 'y pega más fuerte'],
  buttons: ['VELOCIDAD', null],
  cooldownLabels: { speed: 'VELOCIDAD' },
  colors: { body: '#ff4f8b', bodyBack: '#d13a6e', accent: '#ff9ac0', accent2: '#ff9ac0', smear: '#ffd0e2' },
  accessories: ['handOrbs'],
  stats: { walkSpeed: 195, dashCooldown: 22, weight: 0.9 },
  moves: {
    jab1: { startup: 3, recovery: 8 },
    jab2: { startup: 3, recovery: 9 },
  },
  special: speedUp,
});
