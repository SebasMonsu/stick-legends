// Controles para celular: joystick a la izquierda y un botón por acción a la derecha.
// Los botones "aprietan" las teclas del Jugador 1, así el juego no distingue.
// Solo se ven en el modo CELULAR (lo elige el jugador al empezar).

export function isTouchDevice() {
  return 'ontouchstart' in window || matchMedia('(pointer: coarse)').matches;
}

const STICK_RADIUS = 42;
const DEAD = 0.35;

function makeButton(label, code, cls, keyboard) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.className = cls;
  const down = (e) => {
    e.preventDefault();
    try { b.setPointerCapture(e.pointerId); } catch { /* nada */ }
    b.classList.add('on');
    keyboard.virtualDown(code);
  };
  const up = (e) => {
    e.preventDefault();
    b.classList.remove('on');
    keyboard.virtualUp(code);
  };
  b.addEventListener('pointerdown', down);
  b.addEventListener('pointerup', up);
  b.addEventListener('pointercancel', up);
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  return b;
}

function makeJoystick(keyboard) {
  const base = document.createElement('div');
  base.className = 'stick';
  const knob = document.createElement('div');
  knob.className = 'knob';
  base.appendChild(knob);
  const keys = { left: 'KeyA', right: 'KeyD', down: 'KeyS', up: 'StickUp' };
  const held = {};
  const set = (dir, on) => {
    if (!!held[dir] === on) return;
    held[dir] = on;
    if (on) keyboard.virtualDown(keys[dir]); else keyboard.virtualUp(keys[dir]);
  };
  const move = (e) => {
    const r = base.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > STICK_RADIUS) { dx = (dx / d) * STICK_RADIUS; dy = (dy / d) * STICK_RADIUS; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    const nx = dx / STICK_RADIUS;
    const ny = dy / STICK_RADIUS;
    set('left', nx < -DEAD);
    set('right', nx > DEAD);
    set('down', ny > 0.55);
    set('up', ny < -0.55);
  };
  const release = () => {
    knob.style.transform = 'translate(0px, 0px)';
    Object.keys(keys).forEach((k) => set(k, false));
  };
  base.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try { base.setPointerCapture(e.pointerId); } catch { /* nada */ }
    move(e);
  });
  base.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') move(e); });
  base.addEventListener('pointerup', release);
  base.addEventListener('pointercancel', release);
  return base;
}

// Crea los controles. Devuelve setFighter(def) para mostrar los nombres de los poderes.
export function setupTouchControls(keyboard) {
  const root = document.createElement('div');
  root.className = 'touch';

  const left = document.createElement('div');
  left.className = 'left';
  left.appendChild(makeJoystick(keyboard));

  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.appendChild(makeButton('MENU', 'Escape', 'small', keyboard));
  menu.appendChild(makeButton('PAUSA', 'KeyP', 'small', keyboard));

  const right = document.createElement('div');
  right.className = 'actions';
  const power1 = makeButton('PODER 1', 'KeyE', 'act power', keyboard);
  const power2 = makeButton('PODER 2', 'KeyQ', 'act power2', keyboard);
  const fly = makeButton('VOLAR', 'KeyR', 'act fly', keyboard);
  const dash = makeButton('IMPULSO', 'KeyG', 'act', keyboard);
  const jump = makeButton('SALTO', 'KeyW', 'act', keyboard);
  const hit = makeButton('GOLPE', 'KeyF', 'act hit', keyboard);
  [power1, power2, fly, dash, jump, hit].forEach((b) => right.appendChild(b));

  root.append(left, menu, right);
  document.body.appendChild(root);

  return {
    setFighter(def) {
      const [b1, b2] = def.buttons || ['PODER', null];
      power1.textContent = b1 || 'PODER 1';
      power2.textContent = b2 || '';
      power2.hidden = !b2;
      fly.hidden = !def.stats.canFly && !def.dragonPower;
      fly.textContent = def.flyLabel || 'VOLAR';
    },
  };
}
