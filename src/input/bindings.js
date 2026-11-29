// Mapeo de teclas. Usamos KeyboardEvent.code (posición física), así funciona
// igual en teclados en español o inglés.
export const BINDINGS = {
  p1: {
    left: ['KeyA'], right: ['KeyD'], down: ['KeyS'],
    jump: ['KeyW', 'Space'],
    attack: ['KeyF'],
    dash: ['KeyG', 'ShiftLeft'],
    special: ['KeyE'],
    nextCharacter: ['KeyQ'],
  },
  p2: {
    left: ['ArrowLeft'], right: ['ArrowRight'], down: ['ArrowDown'],
    jump: ['ArrowUp'],
    attack: ['KeyK', 'Numpad1'],
    dash: ['KeyL', 'Numpad2'],
    special: ['KeyJ', 'Numpad3'],
    nextCharacter: ['KeyO'],
  },
  global: {
    toggleCpu: ['KeyC'],
    reset: ['KeyR'],
    stage: ['KeyV'],
    hitboxes: ['KeyB'],
    help: ['KeyH'],
    pause: ['KeyP', 'Escape'],
  },
};

export const ALL_GAME_KEYS = Object.values(BINDINGS).flatMap((b) => Object.values(b).flat());
