import { BINDINGS } from './bindings.js';

// Soporte de mandos: GameSir (G8, X2...), Xbox, PlayStation, Switch Pro y genéricos
// con "mapeo estándar" del navegador. Cada mando aprieta las teclas de su jugador:
// mando 1 = P1, mando 2 = P2, mando 3 = P3. En FIESTA, si hay menos de 3 mandos,
// los mandos son de los últimos jugadores (1 mando = J3; 2 mandos = J2 y J3). Funciona igual en la compu y en el celular
// (en el celular, los botones táctiles se esconden cuando hay un mando conectado).
//
//   A (abajo) ......... saltar / aceptar en los menús
//   X (izquierda) ..... golpe
//   B (derecha) ....... impulso / volver en los menús
//   Y (arriba) ........ poder 1
//   L1 o L2 ........... poder 2
//   R1 ................ volar
//   R2 ................ impulso
//   palanca o cruz .... moverse (arriba = saltar / subir volando)
//   ≡ (menú/start) .... pausa      ⧉ (vista/select) .... menú
const DEADZONE = 0.45;

export class GamepadInput {
  constructor(keyboard) {
    this.kb = keyboard;
    this.prev = [{}, {}, {}];
    // qué jugador maneja cada mando: (cantidad de mandos) => [slot del mando 1, del 2, del 3]
    this.slotsFor = () => [0, 1, 2];
    this.lastSlots = '';
    this.count = 0;
    this.onChange = null; // (cantidad de mandos, nombre) => void
    addEventListener('gamepadconnected', () => this.check());
    addEventListener('gamepaddisconnected', () => this.check());
  }

  list() {
    let pads = [];
    try { pads = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch { pads = []; }
    return pads.filter((p) => p && p.connected !== false).slice(0, 3);
  }

  releaseAll() {
    for (const prev of this.prev) for (const [code, on] of Object.entries(prev)) if (on) this.kb.virtualUp(code);
    this.prev = [{}, {}, {}];
  }

  check(list = this.list()) {
    if (list.length === this.count) return;
    this.count = list.length;
    if (this.onChange) this.onChange(this.count, list[0] ? list[0].id : '');
  }

  poll() {
    const list = this.list();
    this.check(list);
    const slots = this.slotsFor(list.length);
    const key = slots.join(',') + '|' + list.length; // si cambian los mandos, se suelta todo
    if (key !== this.lastSlots) { this.releaseAll(); this.lastSlots = key; }
    const binds = [BINDINGS.p1, BINDINGS.p2, BINDINGS.p3];
    list.forEach((pad, i) => {
      const slot = slots[i] ?? i;
      const b = binds[slot];
      const btn = (n) => !!(pad && pad.buttons[n] && (pad.buttons[n].pressed || pad.buttons[n].value > 0.5));
      const ax = pad ? pad.axes[0] || 0 : 0;
      const ay = pad ? pad.axes[1] || 0 : 0;
      const now = {
        [b.left[0]]: btn(14) || ax < -DEADZONE,
        [b.right[0]]: btn(15) || ax > DEADZONE,
        [b.down[0]]: btn(13) || ay > DEADZONE,
        [b.up[0]]: btn(12) || ay < -DEADZONE,
        [`Pad${slot}A`]: btn(0),
        [b.attack[0]]: btn(2),
        [b.dash[0]]: btn(1) || btn(7),
        [b.special[0]]: btn(3),
        [b.special2[0]]: btn(4) || btn(6),
        [b.fly[0]]: btn(5),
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
