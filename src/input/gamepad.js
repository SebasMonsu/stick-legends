import { BINDINGS } from './bindings.js';

// Soporte de joystick (Xbox / PlayStation / genéricos con mapeo estándar).
// Cada joystick "aprieta" las teclas de su jugador: joystick 1 = P1, joystick 2 = P2.
// Botones (mapeo estándar): 0 = A/Cruz saltar, 2 = X/Cuadrado atacar,
// 1 = B/Círculo o 5 = RB/R1 impulso, 3 = Y/Triángulo especial, 9 = Start pausa.
const DEADZONE = 0.45;

export class GamepadInput {
  constructor(keyboard) {
    this.kb = keyboard;
    this.prev = [{}, {}];
  }

  poll() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const list = [...pads].filter(Boolean).slice(0, 2);
    [BINDINGS.p1, BINDINGS.p2].forEach((b, i) => {
      const pad = list[i];
      const btn = (n) => !!(pad && pad.buttons[n] && pad.buttons[n].pressed);
      const ax = pad ? pad.axes[0] || 0 : 0;
      const ay = pad ? pad.axes[1] || 0 : 0;
      const now = {
        [b.left[0]]: btn(14) || ax < -DEADZONE,
        [b.right[0]]: btn(15) || ax > DEADZONE,
        [b.down[0]]: btn(13) || ay > DEADZONE,
        [b.jump[0]]: btn(0) || btn(12),
        [b.attack[0]]: btn(2),
        [b.dash[0]]: btn(1) || btn(5) || btn(7),
        [b.special[0]]: btn(3),
      };
      if (i === 0) {
        now[BINDINGS.global.pause[0]] = btn(9);
        now[BINDINGS.global.menu[0]] = btn(8);
      }
      const prev = this.prev[i];
      for (const [code, on] of Object.entries(now)) {
        if (on && !prev[code]) this.kb.virtualDown(code);
        if (!on && prev[code]) this.kb.virtualUp(code);
      }
      this.prev[i] = now;
    });
  }
}
