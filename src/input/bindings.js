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
    taunt: ['KeyT'],
  },
  p2: {
    left: ['ArrowLeft'], right: ['ArrowRight'], down: ['ArrowDown'], up: ['ArrowUp'],
    jump: ['ArrowUp', 'Pad1A', 'ShiftRight', 'Enter'],
    attack: ['KeyK'],
    dash: ['KeyL'],
    special: ['KeyJ'],
    special2: ['KeyU'],
    fly: ['KeyI'],
    taunt: ['KeyO'],
  },
  // Jugador 3 (modo FIESTA): teclado numérico
  p3: {
    left: ['Numpad4'], right: ['Numpad6'], down: ['Numpad5'], up: ['Numpad8'],
    jump: ['Numpad8', 'Pad2A'],
    attack: ['Numpad7'],
    dash: ['Numpad9'],
    special: ['Numpad1'],
    special2: ['Numpad3'],
    fly: ['Numpad0'],
    taunt: ['Numpad2'],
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
    confirm: ['Enter', 'NumpadEnter', 'Space', 'KeyF', 'KeyK', 'Pad0A', 'Pad1A', 'Pad2A'],
    back: ['Escape', 'Backspace', 'KeyG'],
  },
};

export const ALL_GAME_KEYS = [...new Set(Object.values(BINDINGS).flatMap((b) => Object.values(b).flat()))];
