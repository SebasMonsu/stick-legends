import { recognize } from '../powers/recognizer.js';

// Hoja de dibujo (celular): el Ninja dibuja con el dedo y el juego reconoce qué es.
export class DrawPad {
  constructor() {
    this.root = document.createElement('div');
    this.root.className = 'drawpad';
    this.root.hidden = true;
    this.root.innerHTML = `
      <div class="drawpad-panel">
        <div class="drawpad-title">DIBUJA ALGO</div>
        <div class="drawpad-hint">espada · casa · muro · plataforma · pelota</div>
        <canvas class="drawpad-canvas" width="480" height="300"></canvas>
        <div class="drawpad-buttons">
          <button type="button" data-act="clear">BORRAR</button>
          <button type="button" data-act="cancel">CANCELAR</button>
          <button type="button" data-act="ok" class="ok">LISTO</button>
        </div>
      </div>`;
    document.body.appendChild(this.root);
    this.canvas = this.root.querySelector('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.strokes = [];
    this.current = null;

    const pos = (e) => {
      const r = this.canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * this.canvas.width, y: ((e.clientY - r.top) / r.height) * this.canvas.height };
    };
    this.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.canvas.setPointerCapture(e.pointerId);
      this.current = [pos(e)];
      this.strokes.push(this.current);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.current) return;
      e.preventDefault();
      const p = pos(e);
      const last = this.current[this.current.length - 1];
      this.current.push(p);
      const c = this.ctx;
      c.strokeStyle = '#2b2b33';
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(last.x, last.y);
      c.lineTo(p.x, p.y);
      c.stroke();
    });
    const end = () => { this.current = null; };
    this.canvas.addEventListener('pointerup', end);
    this.canvas.addEventListener('pointercancel', end);

    this.root.querySelector('[data-act="clear"]').addEventListener('click', () => this.clear());
    this.root.querySelector('[data-act="cancel"]').addEventListener('click', () => this.finish(null));
    this.root.querySelector('[data-act="ok"]').addEventListener('click', () => this.finish(recognize(this.strokes)));
  }

  clear() {
    this.strokes = [];
    const c = this.ctx;
    c.fillStyle = '#f4efe2';
    c.fillRect(0, 0, this.canvas.width, this.canvas.height);
    c.fillStyle = '#e2dccb';
    for (let y = 30; y < this.canvas.height; y += 30) c.fillRect(0, y, this.canvas.width, 1);
  }

  open(onDone) {
    this.onDone = onDone;
    this.clear();
    this.root.hidden = false;
  }

  finish(result) {
    this.root.hidden = true;
    const cb = this.onDone;
    this.onDone = null;
    if (cb) cb(result);
  }
}
