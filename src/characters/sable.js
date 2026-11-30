import { defineCharacter } from './base.js';

// Negro con bufanda roja y mochila: saca un sable gigante (ancho y muy fuerte) y va más rápido.
const SABER = { smearColor: '#ffffff' };

function drawSaber(f, world) {
  if (f.cooldowns.saber > 0) {
    world.effects.text(f.center.x, f.center.y - 44, `SABLE ${Math.ceil(f.cooldowns.saber / 60)}S`, '#9ad');
    return false;
  }
  const b = f.baseStats;
  f.cooldowns.saber = 300 + 900; // dura 5 s y después hay que esperar 15 s
  f.applyBuff({
    ticks: 300, label: 'SABLE', color: '#ffffff', weapon: 'sable',
    stats: { walkSpeed: b.walkSpeed * 1.35, dashSpeed: b.dashSpeed * 1.2 },
  }, world);
  return true;
}

export default defineCharacter({
  id: 'sable',
  name: 'Sable Rojo',
  shortName: 'SABLE',
  powers: ['Sable gigante por 5 s (E): ancho y fuerte, corre más rápido', 'Después hay que esperar 15 s'],
  cooldownLabels: { saber: 'SABLE' },
  buttons: ['SABLE', null],
  colors: { body: '#141414', bodyBack: '#2c2c2c', accent: '#d61f1f', accent2: '#6a4a30' },
  accessories: ['backpack', 'scarf', 'weapon'],
  stats: { walkSpeed: 170 },
  weaponMoves: {
    sable: {
      jab1: { ...SABER, damage: 6, hitbox: { x: 4, y: -60, w: 50, h: 26 } },
      jab2: { ...SABER, damage: 7, hitbox: { x: 4, y: -60, w: 52, h: 26 } },
      jab3: { ...SABER, damage: 11, knockback: { x: 440, y: 320 }, hitbox: { x: 2, y: -64, w: 54, h: 40 } },
      air: { ...SABER, damage: 8, hitbox: { x: -4, y: -50, w: 50, h: 40 } },
    },
  },
  special: drawSaber,
});
