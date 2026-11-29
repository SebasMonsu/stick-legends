// Poder de gravedad del Vaquero del Aro.
//  - Camina por paredes y techo (stat wallWalk).
//  - E: invierte su propia gravedad (cae hacia el techo / vuelve al piso).
//  - Abajo+E: invierte la gravedad del rival unos segundos.
export function flipOwnGravity(f, world) {
  f.setGravity(f.grav === 'down' ? 'up' : 'down', world);
  const c = f.center;
  world.effects.ring(c.x, c.y, f.def.colors.accent2, 24);
  world.effects.text(c.x, c.y - 44, 'GRAVEDAD', f.def.colors.accent2);
  return true;
}

export function flipRivalGravity(f, world) {
  if (f.cooldowns.rivalGravity > 0) return false;
  if (f.energy < 50) {
    world.effects.text(f.center.x, f.center.y - 44, 'SIN ENERGIA', '#9ad');
    return false;
  }
  const rival = world.fighters.find((o) => o !== f && !o.isKO);
  if (!rival) return false;
  f.energy -= 50;
  f.cooldowns.rivalGravity = 300;
  rival.setGravity(rival.grav === 'down' ? 'up' : 'down', world);
  rival.gravTimer = 180;
  const c = rival.center;
  world.effects.ring(c.x, c.y, f.def.colors.accent2, 30);
  world.effects.ring(f.center.x, f.center.y, f.def.colors.accent2, 18);
  world.effects.text(c.x, c.y - 44, '¡GRAVEDAD!', f.def.colors.accent2);
  return true;
}
