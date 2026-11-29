// Creaciones del Ninja del Lápiz: puede dibujar POCAS cosas (máximo MAX_CREATIONS a la vez,
// y cada una gasta tinta = energía). Para sumar una creación nueva, agregala a CREATIONS
// y asignala a un botón en src/characters/ninja-lapiz.js.
export const MAX_CREATIONS = 2;

export const CREATIONS = {
  // Muro: bloquea rivales y proyectiles
  muro: {
    cost: 35, life: 8 * 60, w: 12, h: 46, oneWay: false,
    place(f, world) {
      const x = f.x + f.forward.x * 34 - 6;
      const gy = world.level.groundBelow(x + 6, f.y - 2) ?? f.y;
      return { x, y: gy - 46 };
    },
  },
  // Plataforma: para subir más alto
  plataforma: {
    cost: 30, life: 8 * 60, w: 60, h: 6, oneWay: true,
    place(f) {
      return { x: f.x + f.forward.x * 22 - 30, y: f.y - 60 };
    },
  },
};

export function createThing(f, world, kind) {
  const def = CREATIONS[kind];
  if (!def) return false;
  if (f.energy < def.cost) {
    world.effects.text(f.center.x, f.center.y - 44, 'SIN TINTA', '#cccccc');
    return false;
  }
  const mine = world.level.dynamic.filter((d) => d.owner === f);
  if (mine.length >= MAX_CREATIONS) world.level.remove(mine[0]);
  f.energy -= def.cost;
  const pos = def.place(f, world);
  const obj = world.level.add({ ...pos, w: def.w, h: def.h, oneWay: def.oneWay, owner: f, kind, life: def.life });
  world.effects.dust(obj.x + obj.w / 2, obj.y + obj.h, 6);
  for (let i = 0; i < 6; i++) world.effects.spark(obj.x + Math.random() * obj.w, obj.y + Math.random() * obj.h, 1, 1, '#34343c');
  return true;
}
