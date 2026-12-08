// Control a distancia: un jugador que juega desde OTRO dispositivo (celular u otra compu).
// Recibe el estado de sus botones por la sala (room) y se comporta como un control más.
export const PAD_BUTTONS = ['jump', 'attack', 'dash', 'special', 'special2', 'fly'];

export class RemoteController {
  constructor(peer) {
    this.peer = peer;
    this.isRemote = true;
    this.held = {};
    this.last = {};
    this.pressed = new Set();
  }

  // inp = { h: bits de lo que está apretado, c: contadores de cada botón }
  apply(inp) {
    if (!inp) return;
    const h = inp.h | 0;
    this.held = { left: !!(h & 1), right: !!(h & 2), down: !!(h & 4), up: !!(h & 8), jump: !!(h & 16) };
    const c = Array.isArray(inp.c) ? inp.c : [];
    PAD_BUTTONS.forEach((b, i) => {
      const v = c[i] | 0;
      // el contador cambió => apretó ese botón
      if (this.last[b] !== undefined && v !== this.last[b]) this.pressed.add(b);
      this.last[b] = v;
    });
  }

  getIntent() {
    const p = this.pressed;
    const h = this.held;
    return {
      left: !!h.left, right: !!h.right, down: !!h.down, up: !!h.up,
      jumpPressed: p.has('jump'), jumpHeld: !!h.jump,
      attackPressed: p.has('attack'), dashPressed: p.has('dash'),
      specialPressed: p.has('special'), special2Pressed: p.has('special2'), flyPressed: p.has('fly'),
    };
  }

  // se desconectó: suelta todo (el luchador se queda quieto)
  release() {
    this.held = {};
    this.pressed.clear();
  }

  // se llama al final de cada tick (como el teclado)
  endTick() {
    this.pressed.clear();
  }
}
