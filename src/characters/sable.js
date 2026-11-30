import { defineCharacter } from './base.js';

// Negro con bufanda roja y mochila: saca un sable gigante (ancho y muy fuerte) y va más rápido.
const SABER = { smearColor: '#ffffff' };

function drawSaber(f, world) {
  if (f.cooldowns.saber > 0) {
    world.effects.text(f.center.x, f.center.y - 44, `SABLE ${Math.ceil(f.cooldowns.saber / 60)}S`, '#9ad');
    return false;
  }
  const b = f.baseStats;
  f.cooldowns.saber = 720;
  f.applyBuff({
    ticks: 360, label: 'SABLE', color: '#ffffff', weapon: 'sable',
    stats: { walkSpeed: b.walkSpeed * 1.35, dashSpeed: b.dashSpeed * 1.2 },
  }, world);
  return true;
}

export default defineCharacter({
  id: 'sable',
  name: 'Sable Rojo',
  shortName: 'SABLE',
  powers: ['Sable gigante por 6 s (E): ancho, muy fuerte', 'y corre más rápido'],
  buttons: ['SABLE', null],
  colors: { body: '#141414', bodyBack: '#2c2c2c', accent: '#d61f1f', accent2: '#6a4a30' },
  accessories: ['backpack', 'scarf', 'weapon'],
  stats: { walkSpeed: 170 },
  weaponMoves: {
    sable: {
      jab1: { ...SABER, damage: 9, hitbox: { x: 4, y: -60, w: 52, h: 28 } },
      jab2: { ...SABER, damage: 10, hitbox: { x: 4, y: -60, w: 54, h: 28 } },
      jab3: { ...SABER, damage: 16, knockback: { x: 520, y: 380 }, hitbox: { x: 2, y: -64, w: 58, h: 44 }, explode: true },
      air: { ...SABER, damage: 12, hitbox: { x: -4, y: -50, w: 54, h: 44 } },
    },
  },
  special: drawSaber,
});
