// Estado del teclado: teclas mantenidas (held) y recién apretadas (pressed) en este tick.
export class Keyboard {
  constructor(blockedKeys = []) {
    this.held = new Set();
    this.pressed = new Set();
    this.blocked = new Set(blockedKeys);
    addEventListener('keydown', (e) => {
      if (this.blocked.has(e.code)) e.preventDefault(); // evita que flechas/espacio muevan la página
      if (e.repeat) return;
      this.held.add(e.code);
      this.pressed.add(e.code);
    });
    addEventListener('keyup', (e) => this.held.delete(e.code));
    addEventListener('blur', () => this.held.clear());
  }

  isHeld(codes) { return codes.some((c) => this.held.has(c)); }
  wasPressed(codes) { return codes.some((c) => this.pressed.has(c)); }

  // Se llama al final de cada tick de lógica.
  endTick() { this.pressed.clear(); }
}
