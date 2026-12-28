// NOMBRE DEL JUGADOR: se escribe una vez y queda guardado en este dispositivo.
// Aparece en vez de "P1" / "J1" en las barras de vida y arriba de la cabeza.
const KEY = 'palizonka-nombre';

export function cleanName(raw) {
  return String(raw || '')
    .toUpperCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 10);
}

let name = '';
try { name = cleanName(localStorage.getItem(KEY)); } catch { name = ''; }

export function getName() { return name; }

export function setName(raw) {
  const n = cleanName(raw);
  if (!n) return false;
  name = n;
  try { localStorage.setItem(KEY, n); } catch { /* nada */ }
  return true;
}

// ventana para escribir el nombre (la primera vez no se puede cerrar sin poner uno)
export class NameUI {
  constructor(game) {
    this.game = game;
    this.root = document.createElement('div');
    this.root.className = 'drawpad joinui';
    this.root.hidden = true;
    this.root.innerHTML = `
      <div class="drawpad-panel">
        <div class="drawpad-title">¿COMO TE LLAMAS?</div>
        <div class="drawpad-hint">Escribi tu nombre. Va a aparecer en el juego en vez de "Jugador 1".</div>
        <input class="join-code name-input" maxlength="10" autocomplete="off" placeholder="NOMBRE" aria-label="Tu nombre">
        <div class="join-msg" aria-live="polite"></div>
        <div class="drawpad-buttons">
          <button type="button" data-act="cancel">CANCELAR</button>
          <button type="button" data-act="ok" class="ok">LISTO</button>
        </div>
      </div>`;
    document.body.appendChild(this.root);
    this.input = this.root.querySelector('input');
    this.msg = this.root.querySelector('.join-msg');
    this.cancelBtn = this.root.querySelector('[data-act="cancel"]');
    this.cancelBtn.addEventListener('click', () => this.close());
    this.root.querySelector('[data-act="ok"]').addEventListener('click', () => this.submit());
    this.input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') this.submit();
    });
    this.input.addEventListener('keyup', (e) => e.stopPropagation());
    this.input.addEventListener('input', () => {
      const c = this.input.value.toUpperCase();
      if (c !== this.input.value) this.input.value = c;
    });
  }

  get isOpen() { return !this.root.hidden; }

  open() {
    const first = !getName();
    this.cancelBtn.hidden = first;
    this.input.value = getName();
    this.msg.textContent = '';
    this.root.hidden = false;
    setTimeout(() => this.input.focus(), 50);
  }

  close() {
    if (!getName()) return; // hay que poner un nombre
    this.input.blur();
    this.root.hidden = true;
  }

  submit() {
    if (!setName(this.input.value)) {
      this.msg.textContent = 'Escribi un nombre (letras o numeros)';
      return;
    }
    this.game.net.sendPad(true);
    this.input.blur();
    this.root.hidden = true;
  }
}
