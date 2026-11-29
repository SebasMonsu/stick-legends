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

// --- Cosas extra que se pueden dibujar en el celular ---
// casa: una casita sólida para cubrirse o subirse
CREATIONS.casa = {
  cost: 40, life: 10 * 60, w: 52, h: 38, oneWay: false,
  place(f, world) {
    const x = f.x + f.forward.x * 50 - 26;
    const gy = world.level.groundBelow(x + 26, f.y - 2) ?? f.y;
    return { x, y: gy - 38 };
  },
};
// espada: el Ninja la usa durante 10 segundos
CREATIONS.espada = {
  cost: 30,
  apply(f, world) {
    f.weapon = 'espada';
    f.weaponTimer = 10 * 60;
    world.effects.ring(f.center.x, f.center.y, '#bfe8ff', 24);
  },
};
// pelota: se lanza, rebota y lastima
CREATIONS.pelota = {
  cost: 25,
  apply(f, world) {
    const start = f.localToWorld(f.facing * 14, -40);
    world.projectiles.add({
      owner: f, kind: 'pelota', x: start.x, y: start.y, w: 12, h: 12,
      vx: f.forward.x * 340, vy: -260, life: 240, solid: false, bounces: 0,
      hit: { damage: 7, knockback: { x: 260, y: 200 }, hitstun: 22, hitstop: 5, shake: 2 },
      update(p, dt, w) {
        p.vy += 1100 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const gy = w.level.groundBelow(p.x, p.y - 8);
        if (gy !== null && p.y + 6 >= gy && p.vy > 0) {
          p.y = gy - 6; p.vy *= -0.65; p.bounces++;
          w.effects.dust(p.x, gy, 3);
          if (p.bounces > 3) p.dead = true;
        }
        if (p.x < 22 || p.x > 978) p.vx *= -1;
      },
      draw(ctx, p) {
        ctx.fillStyle = '#34343c';
        for (let y = -6; y <= 6; y++) {
          const hw = Math.floor(Math.sqrt(36 - y * y));
          ctx.fillRect(Math.round(p.x - hw), Math.round(p.y + y), hw * 2 + 1, 1);
        }
        ctx.fillStyle = '#f4efe2';
        for (let y = -5; y <= 5; y++) {
          const hw = Math.floor(Math.sqrt(25 - y * y));
          ctx.fillRect(Math.round(p.x - hw), Math.round(p.y + y), hw * 2 + 1, 1);
        }
        ctx.fillStyle = '#b9b2a2';
        ctx.fillRect(Math.round(p.x - 3), Math.round(p.y), 7, 1);
      },
    });
  },
};

export const CREATION_NAMES = { muro: 'MURO', plataforma: 'PLATAFORMA', casa: 'CASA', espada: 'ESPADA', pelota: 'PELOTA' };

export function createThing(f, world, kind) {
  const def = CREATIONS[kind];
  if (!def) return false;
  if (f.energy < def.cost) {
    world.effects.text(f.center.x, f.center.y - 44, 'SIN TINTA', '#cccccc');
    return false;
  }
  if (def.apply) {
    f.energy -= def.cost;
    def.apply(f, world);
    return true;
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
