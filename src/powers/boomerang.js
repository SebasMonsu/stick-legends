// Proyectil que sale hacia adelante y vuelve a su dueño (aureola del Ángel, sombrero...).
//   opts: { hide: nombre del accesorio a ocultar, flag: propiedad "lo tiene lanzado",
//           hit: {...}, draw(ctx, p, time), height: altura de salida }
export function throwBoomerang(f, world, opts) {
  if (f[opts.flag]) return false;
  f[opts.flag] = true;
  if (opts.hide) f.hidden.add(opts.hide);
  const start = f.localToWorld(f.facing * 12, -(opts.height || 36));
  const d = f.forward;
  world.projectiles.add({
    owner: f, kind: opts.kind || 'boomerang', x: start.x, y: start.y, w: opts.w || 18, h: opts.h || 18,
    vx: d.x * 520, vy: d.y * 520, life: 240, solid: false, pierce: true,
    hit: opts.hit,
    update(p, dt, w) {
      if (p.age < 32) {
        p.vx *= 0.975; p.vy *= 0.975;
        // se acomoda a la altura del rival para no pasarle por arriba
        // (no puede seguir a alguien invisible)
        const rival = w.fighters.find((o) => o.team !== f.team && !o.isKO && !(o.invisible > 0));
        if (rival && f.grav === 'down') p.vy = (rival.center.y - p.y) * 4;
      } else {
        if (!p.returning) { p.returning = true; p.hits.clear(); }
        const target = f.localToWorld(0, -(opts.height || 36));
        const dx = target.x - p.x;
        const dy = target.y - p.y;
        const L = Math.hypot(dx, dy) || 1;
        p.vx = (dx / L) * 520; p.vy = (dy / L) * 520;
        if (L < 14) p.dead = true;
      }
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.dir = Math.sign(p.vx) || 1;
    },
    onDead() {
      f[opts.flag] = false;
      if (opts.hide) f.hidden.delete(opts.hide);
    },
    draw: opts.draw,
  });
  return true;
}
