// Mapeo de teclas. Usamos KeyboardEvent.code (posición física), así funciona
// igual en teclados en español o inglés.
export const BINDINGS = {
  p1: {
    left: ['KeyA'], right: ['KeyD'], down: ['KeyS'], up: ['KeyW', 'StickUp'],
    jump: ['KeyW', 'Space', 'Pad0A'],
    attack: ['KeyF'],
    dash: ['KeyG', 'ShiftLeft'],
    special: ['KeyE'],
    special2: ['KeyQ'],
    fly: ['KeyR'],
  },
  p2: {
    left: ['ArrowLeft'], right: ['ArrowRight'], down: ['ArrowDown'], up: ['ArrowUp'],
    jump: ['ArrowUp', 'Pad1A'],
    attack: ['KeyK', 'Numpad1'],
    dash: ['KeyL', 'Numpad2'],
    special: ['KeyJ', 'Numpad3'],
    special2: ['KeyU', 'Numpad4'],
    fly: ['KeyI', 'Numpad5'],
  },
  global: {
    toggleCpu: ['KeyC'],
    hitboxes: ['KeyB'],
    help: ['KeyH'],
    pause: ['KeyP'],
    menu: ['Escape', 'KeyM'],
  },
  // navegación del menú de selección
  menu: {
    left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
    up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'],
    confirm: ['Enter', 'NumpadEnter', 'Space', 'KeyF', 'KeyK', 'Pad0A', 'Pad1A'],
    back: ['Escape', 'Backspace', 'KeyG'],
  },
};

export const ALL_GAME_KEYS = [...new Set(Object.values(BINDINGS).flatMap((b) => Object.values(b).flat()))];
