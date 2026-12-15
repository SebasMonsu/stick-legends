import { defineCharacter } from './base.js';
import { power, use, shoot } from '../powers/kit.js';
import { drawCarrot } from '../render/bunny.js';

// PERSONAJE SECRETO (código EUTANASIO): una persona con orejas de conejo, re tierno.
// E: tira zanahorias.  Q: (solo después de 5 segundos de pelea) agarra una zanahoria
// dorada, se la come y se vuelve un CONEJO GIGANTE que aplasta a los enemigos al caminar.

export const BUNNY_WAIT_TICKS = 300; // 5 segundos de pelea

export function drawCarrotShot(ctx, p) {
  drawCarrot(ctx, p.x, p.y, p.vx < 0 ? -1 : 1, 1, false);
}

const carrots = (count, damage) => (f, w) => shoot(f, w, {
  count, spread: 0.1, speed: 470, size: 6, color: '#ff8a1a', color2: '#3fbf4a', damage, height: 34,
  kb: { x: 200, y: 110 }, life: 80, netShape: 'c', draw: drawCarrotShot,
});

function goGiant(f, world) {
  if (f.giant || f.bunnyUsed) return;
  const c = f.center;
  if (!world.startBunny) return;
  if ((world.fightTicks || 0) < BUNNY_WAIT_TICKS) {
    const left = Math.ceil((BUNNY_WAIT_TICKS - (world.fightTicks || 0)) / 60);
    world.effects.text(c.x, c.y - 50, `¡TODAVIA NO! (${left})`, '#ffd8e8');
    return;
  }
  world.startBunny(f);
}

export default defineCharacter({
  id: 'eutanasio',
  name: 'Eutanasio',
  shortName: 'EUTANASIO',
  secret: true,
  nameTag: 'EUTANASIO',
  powers: ['Tira zanahorias (E)', 'CONEJO GIGANTE (Q): después de 5 segundos de pelea come la zanahoria dorada y aplasta a todos'],
  buttons: ['ZANAHORIAS', 'CONEJO GIGANTE'],
  colors: { body: '#a9b9cf', bodyBack: '#8496b0', accent: '#e3c6c8', accent2: '#f4f4f6', smear: '#ffd8e8' },
  accessories: ['bunnyEars', 'eyes'],
  stats: { maxHealth: 110, strength: 1.1, walkSpeed: 175, energyRegen: 22 },
  moves: {
    e: power('ZANAHORIAS', 55, carrots(2, 7), { anim: 'throw', startup: 8 }),
    q: power('CONEJO GIGANTE', 30, goGiant, { anim: 'cast', startup: 6 }),
  },
  special: use('e'),
  specialDown: use('q'),
});
