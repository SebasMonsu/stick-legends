import { defineCharacter } from './base.js';
import { createThing, CREATION_NAMES } from '../powers/pencil.js';

// Ninja negro con un lápiz: puede crear cosas, pero pocas.
// - En la compu: E dibuja un muro, Q (o abajo+E) una plataforma.
// - En el celular: PODER 1 abre una hoja para dibujar con el dedo; el juego reconoce
//   si se parece a una espada, casa, muro, plataforma o pelota y lo crea.
// Las creaciones están en src/powers/pencil.js y los dibujos que reconoce en src/powers/recognizer.js.
const SWORD = { smearColor: '#e8e0c8' };

function drawFreely(f, world) {
  if (!world.isMobile || f.controller.isCpu || f.controller.isRemote || !world.openDrawPad) return f.startMove('drawWall', world);
  world.openDrawPad((result) => {
    const c = f.center;
    if (!result) {
      world.effects.text(c.x, c.y - 44, 'NO SE ENTENDIO', '#cccccc');
      return;
    }
    if (createThing(f, world, result.kind)) {
      world.effects.text(c.x, c.y - 44, `¡${CREATION_NAMES[result.kind]}!`, '#f2c230');
    }
  });
  return true;
}

export default defineCharacter({
  id: 'ninja-lapiz',
  name: 'Ninja del Lápiz',
  shortName: 'NINJA',
  powers: ['Dibuja un muro (E)', 'Dibuja una plataforma (Q)', 'En celular: dibujá lo que quieras', 'Máximo 2 a la vez'],
  buttons: ['DIBUJAR', 'PLATAF.'],
  colors: { body: '#0b0b0b', bodyBack: '#262626', accent: '#5a5a5a', accent2: '#f2c230' },
  accessories: ['pencil', 'weapon'],
  stats: { walkSpeed: 195, weight: 0.85, airJumps: 2, dashSpeed: 550, dashCooldown: 22 },
  moves: {
    jab1: { hitbox: { w: 31 }, damage: 4 },
    jab2: { hitbox: { w: 32 }, damage: 5 },
    drawWall: { anim: 'attack1', startup: 6, active: 1, recovery: 8, hitbox: null, onActive: (f, w) => createThing(f, w, 'muro') },
    drawPlatform: { anim: 'throw', startup: 6, active: 1, recovery: 8, hitbox: null, onActive: (f, w) => createThing(f, w, 'plataforma') },
  },
  // espada dibujada: más alcance y daño mientras dure
  weaponMoves: {
    espada: {
      jab1: { ...SWORD, damage: 7, hitbox: { x: 6, w: 40, h: 18, y: -54 } },
      jab2: { ...SWORD, damage: 8, hitbox: { x: 6, w: 42, h: 18, y: -54 } },
      jab3: { ...SWORD, damage: 12, hitbox: { x: 4, w: 44, h: 30 } },
      air: { ...SWORD, damage: 9, hitbox: { x: 0, w: 40, h: 34, y: -44 } },
    },
  },
  special: drawFreely,
  specialDown: (f, world) => f.startMove('drawPlatform', world),
  update(f, world) {
    if (f.weaponTimer > 0 && --f.weaponTimer === 0) {
      f.weapon = null;
      world.effects.text(f.center.x, f.center.y - 44, 'SE BORRO LA ESPADA', '#cccccc');
    }
  },
});
