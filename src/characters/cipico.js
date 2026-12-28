import { defineCharacter } from './base.js';
import { power, use, shoot, shield } from '../powers/kit.js';
import { LEGEND_LOOK } from '../render/legend.js';

// PERSONAJE SECRETO (código CIPICO): re poderoso.
// E: bolas de fuego LILA (3, que persiguen).  Q: ESCUDO lila que devuelve los disparos.
// R: se convierte en un DRAGON INMORTAL lila por 8 segundos (vuela, no le hacen daño
//    y escupe fuego lila más grande).
export const DRAGON_TICKS = 480;

const purple = (f, w) => {
  const dragon = f.dragonForm > 0;
  shoot(f, w, {
    count: dragon ? 3 : 3, spread: dragon ? 0.12 : 0.16, speed: dragon ? 560 : 500, size: dragon ? 9 : 6,
    color: '#b45aff', color2: '#f0d8ff', trail: '#8a2aff', damage: dragon ? 11 : 8, homing: 900,
    kb: { x: 260, y: 160 }, height: dragon ? 30 : 40, life: 100,
  });
};

export function goDragon(f, world) {
  if (f.dragonForm > 0 || f.dragonCd > 0) {
    if (f.dragonCd > 0 && !(f.dragonForm > 0)) world.effects.text(f.center.x, f.center.y - 50, `¡TODAVIA NO! (${Math.ceil(f.dragonCd / 60)})`, '#d9a8ff');
    return;
  }
  f.dragonForm = DRAGON_TICKS;
  f.dragonCd = DRAGON_TICKS + 600; // 10 segundos después de terminar
  f.flying = true;
  f.move = null;
  const c = f.center;
  world.effects.explosion(c.x, c.y, 50);
  world.effects.ring(c.x, c.y, '#b45aff', 70);
  world.effects.text(c.x, c.y - 70, '¡DRAGON INMORTAL!', '#d9a8ff');
  world.camera.addShake(6);
}

export default defineCharacter({
  id: 'cipico',
  name: 'Cipico',
  shortName: 'CIPICO',
  secret: true,
  legendary: true,
  nameTag: 'CIPICO',
  powers: ['Bolas de fuego lila que persiguen (E)', 'Escudo lila que devuelve los disparos (Q)', 'DRAGON INMORTAL por 8 segundos (R)'],
  buttons: ['FUEGO LILA', 'ESCUDO'],
  flyLabel: 'DRAGON',
  dragonPower: goDragon,
  colors: { body: '#0e0a18', bodyBack: '#07050c', accent: '#2a0f4a', accent2: '#b45aff', smear: '#e8c8ff' },
  accessories: LEGEND_LOOK,
  stats: { maxHealth: 150, strength: 1.6, walkSpeed: 210, energyRegen: 40, flySpeed: 330, flyCost: 0, damageTaken: 0.7 },
  moves: {
    e: power('FUEGO LILA', 40, purple, { anim: 'throw', startup: 6 }),
    q: power('ESCUDO', 420, (f, w) => shield(f, w, 210, '#c58aff', true), { anim: 'cast', startup: 4 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
