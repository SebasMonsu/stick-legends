// Controles táctiles para celular/tablet: botones en pantalla que "aprietan"
// las teclas del Jugador 1. Solo aparecen en dispositivos táctiles.
const PAD = [
  { label: '◀', code: 'KeyA', cls: 'dir' },
  { label: '▼', code: 'KeyS', cls: 'dir small' },
  { label: '▶', code: 'KeyD', cls: 'dir' },
];
const ACTIONS = [
  { label: 'IMPULSO', code: 'KeyG', cls: 'act small' },
  { label: 'PODER', code: 'KeyE', cls: 'act small power' },
  { label: 'GOLPE', code: 'KeyF', cls: 'act hit' },
  { label: 'SALTO', code: 'KeyW', cls: 'act' },
];
const MENU = [
  { label: 'MENU', code: 'Escape' },
  { label: 'PAUSA', code: 'KeyP' },
];

export function isTouchDevice() {
  return 'ontouchstart' in window || matchMedia('(pointer: coarse)').matches;
}

function makeButton(def, keyboard) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = def.label;
  b.className = def.cls || '';
  const down = (e) => {
    e.preventDefault();
    if (b.setPointerCapture) b.setPointerCapture(e.pointerId);
    b.classList.add('on');
    keyboard.virtualDown(def.code);
  };
  const up = (e) => {
    e.preventDefault();
    b.classList.remove('on');
    keyboard.virtualUp(def.code);
  };
  b.addEventListener('pointerdown', down);
  b.addEventListener('pointerup', up);
  b.addEventListener('pointercancel', up);
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  return b;
}

export function setupTouchControls(keyboard) {
  if (!isTouchDevice()) return false;
  const root = document.createElement('div');
  root.className = 'touch';
  const group = (defs, cls) => {
    const g = document.createElement('div');
    g.className = cls;
    defs.forEach((d) => g.appendChild(makeButton(d, keyboard)));
    root.appendChild(g);
  };
  group(PAD, 'pad');
  group(MENU, 'menu');
  group(ACTIONS, 'actions');
  document.body.appendChild(root);
  return true;
}
