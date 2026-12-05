// Ventana para ENTRAR A UNA SALA: escribís el código que muestra la compu
// y elegís si sos el Jugador 2 o el Jugador 3.
export class JoinUI {
  constructor(game) {
    this.game = game;
    this.root = document.createElement('div');
    this.root.className = 'drawpad joinui';
    this.root.hidden = true;
    this.root.innerHTML = `
      <div class="drawpad-panel">
        <div class="drawpad-title">UNIRSE A UNA SALA</div>
        <div class="drawpad-hint">Escribí el código que aparece en la compu</div>
        <input class="join-code" id="join-code" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="0000">
        <div class="drawpad-buttons">
          <button type="button" data-slot="1" class="on">JUGADOR 2</button>
          <button type="button" data-slot="2">JUGADOR 3</button>
        </div>
        <div class="join-msg" aria-live="polite"></div>
        <div class="drawpad-buttons">
          <button type="button" data-act="cancel">CANCELAR</button>
          <button type="button" data-act="ok" class="ok">ENTRAR</button>
        </div>
      </div>`;
    document.body.appendChild(this.root);
    this.input = this.root.querySelector('.join-code');
    this.msg = this.root.querySelector('.join-msg');
    this.slot = 1;
    this.root.querySelectorAll('[data-slot]').forEach((b) => b.addEventListener('click', () => {
      this.slot = Number(b.dataset.slot);
      this.root.querySelectorAll('[data-slot]').forEach((x) => x.classList.toggle('on', x === b));
    }));
    this.root.querySelector('[data-act="cancel"]').addEventListener('click', () => this.close());
    this.root.querySelector('[data-act="ok"]').addEventListener('click', () => this.submit());
    this.input.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') this.submit(); });
    this.input.addEventListener('keyup', (e) => e.stopPropagation());
  }

  open() {
    if (!this.game.net.available) {
      this.msg.textContent = 'Sin conexion para salas. Revisa internet y recarga la pagina.';
    } else this.msg.textContent = '';
    this.input.value = '';
    this.root.hidden = false;
    setTimeout(() => this.input.focus(), 50);
  }

  close() {
    this.root.hidden = true;
  }

  async submit() {
    const code = this.input.value.trim();
    this.msg.textContent = 'Conectando...';
    const err = await this.game.joinRoom(code, this.slot);
    if (err) { this.msg.textContent = err; return; }
    this.close();
  }
}
