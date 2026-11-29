// Bucle con paso de tiempo fijo: la física es idéntica sin importar los FPS del monitor.
export function startLoop(update, render, step = 1 / 60) {
  let acc = 0;
  let last = performance.now();
  function frame(now) {
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25; // si la pestaña estuvo en segundo plano, no "saltar" de golpe
    acc += dt;
    while (acc >= step) {
      update(step);
      acc -= step;
    }
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
