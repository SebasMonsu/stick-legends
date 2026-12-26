import { tryCode } from '../characters/index.js';
import { redeemCode } from '../game/shop.js';
import { addXp } from '../game/levels.js';

// Ventana para escribir CÓDIGOS SECRETOS (desbloquean personajes).
export class CodeUI {
  constructor(game) {
    this.game = game;
    this.root = document.createElement('div');
    this.root.className = 'drawpad codeui';
    this.root.hidden = true;
    this.root.innerHTML = `
      <div class="drawpad-panel">
        <div class="drawpad-title">CODIGO SECRETO</div>
        <input class="join-code code-input" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="?????" aria-label="Código secreto">
        <div class="join-msg" aria-live="polite"></div>
        <div class="drawpad-buttons">
          <button type="button" data-act="cancel">CERRAR</button>
          <button type="button" data-act="ok" class="ok">PROBAR</button>
        </div>
      </div>`;
    document.body.appendChild(this.root);
    this.input = this.root.querySelector('.code-input');
    this.msg = this.root.querySelector('.join-msg');
    this.root.querySelector('[data-act="cancel"]').addEventListener('click', () => this.close());
    this.root.querySelector('[data-act="ok"]').addEventListener('click', () => this.submit());
    this.input.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') this.submit(); });
    this.input.addEventListener('keyup', (e) => e.stopPropagation());
  }

  open() {
    this.input.value = '';
    this.msg.textContent = '';
    this.msg.style.color = '';
    this.root.hidden = false;
    setTimeout(() => this.input.focus(), 50);
  }

  close() {
    this.input.blur(); // si no, el teclado sigue "atrapado" en la ventana
    this.root.hidden = true;
  }

  submit() {
    const ch = tryCode(this.input.value);
    const r = ch ? null : redeemCode(this.input.value);
    if (r) {
      if (r.xp) addXp(r.xp, !r.noCoins);
      const bad = r.text.startsWith('YA ');
      this.msg.style.color = bad ? '#ffd84a' : '#5dff9a';
      this.msg.textContent = r.text;
      return;
    }
    if (!ch) {
      this.msg.style.color = '';
      this.msg.textContent = 'Codigo incorrecto';
      return;
    }
    this.msg.style.color = '#5dff9a';
    this.msg.textContent = `¡DESBLOQUEADO: ${ch.name.toUpperCase()}! Esta al final de la lista de personajes.`;
  }
}
