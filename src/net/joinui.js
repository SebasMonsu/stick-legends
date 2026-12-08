// Ventana para ENTRAR A UNA SALA: escribís el código que muestra la compu
// y elegís qué número de jugador querés ser (del 2 al 20; el 1 es la compu).
export class JoinUI {
  constructor(game) {
    this.game = game;
    this.num = 2;
    this.root = document.createElement('div');
    this.root.className = 'drawpad joinui';
    this.root.hidden = true;
    this.root.innerHTML = `
      <div class="drawpad-panel">
        <div class="drawpad-title">UNIRSE A UNA SALA</div>
        <div class="drawpad-hint">Escribí el código que aparece en la compu</div>
        <input class="join-code" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="0000" aria-label="Código de la sala">
        <div class="drawpad-hint">¿Qué jugador sos? (flechas o &lt; &gt;)</div>
        <div class="drawpad-buttons join-num">
          <button type="button" data-d="-1" aria-label="Número anterior">&lt;</button>
          <div class="join-num-label" aria-live="polite"></div>
          <button type="button" data-d="1" aria-label="Número siguiente">&gt;</button>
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
    this.numLabel = this.root.querySelector('.join-num-label');
    this.root.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => this.step(Number(b.dataset.d))));
    this.root.querySelector('[data-act="cancel"]').addEventListener('click', () => this.close());
    this.root.querySelector('[data-act="ok"]').addEventListener('click', () => this.submit());
    this.input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') this.submit();
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); this.step(1); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); this.step(-1); }
    });
    this.input.addEventListener('keyup', (e) => e.stopPropagation());
    this.show();
  }

  step(d) {
    this.num = ((this.num - 2 + d + 19) % 19) + 2; // 2..20, da la vuelta
    this.show();
  }

  show() {
    this.numLabel.textContent = `JUGADOR ${this.num}`;
  }

  open() {
    this.msg.textContent = this.game.net.available ? '' : 'Sin conexion para salas. Revisa internet y recarga la pagina.';
    this.input.value = '';
    this.num = this.game.net.wantNum || 2;
    this.show();
    this.root.hidden = false;
    setTimeout(() => this.input.focus(), 50);
  }

  close() {
    this.input.blur(); // si no, el teclado sigue "atrapado" en la ventana
    this.root.hidden = true;
  }

  async submit() {
    const code = this.input.value.trim();
    this.msg.textContent = 'Conectando...';
    this.game.net.wantNum = this.num;
    const err = await this.game.joinRoom(code);
    if (err) { this.msg.textContent = err; return; }
    this.close();
  }
}
