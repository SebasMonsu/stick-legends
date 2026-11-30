import { CONFIG } from '../config.js';
import { STAGES } from '../stages/index.js';
import { CEILING_Y, drawPieces } from '../stages/geometry.js';
import { loadCustomMaps, saveCustomMaps, MAX_MAPS } from '../stages/custom.js';
import { BINDINGS } from '../input/bindings.js';
import { Stage } from './stage.js';
import { pxRect, pxText } from '../render/pixel.js';

// Editor de mapas: arrastrá para dibujar bloques y plataformas sobre el fondo que elijas.
const S = 0.64;                 // escala de la vista (1000 px del mundo -> 640 px)
const VY = 30;                  // dónde empieza la vista
const GRID = 10;
const TOOLS = [
  { id: 'bloque', label: 'BLOQUE' },
  { id: 'plataforma', label: 'PLATAF' },
  { id: 'espinas', label: 'ESPINAS' },
  { id: 'rebote', label: 'REBOTE' },
  { id: 'borrar', label: 'BORRAR' },
];
const snap = (v) => Math.round(v / GRID) * GRID;

export class MapEditor {
  constructor(game) {
    this.game = game;
    this.buttons = [];
  }

  open(map) {
    const existing = loadCustomMaps();
    this.map = map
      ? JSON.parse(JSON.stringify(map))
      : { id: Date.now(), name: `MAPA ${existing.length + 1}`, theme: 0, pieces: [] };
    this.tool = 'bloque';
    this.drag = null;
    this.message = '';
    this.messageTimer = 0;
    this.buildPreview();
  }

  buildPreview() {
    const theme = STAGES[this.map.theme];
    const stage = new Stage({ ...theme, paintGeometry(ctx, rnd) { if (theme.paintCeiling) theme.paintCeiling(ctx, rnd); } });
    const c = document.createElement('canvas');
    c.width = CONFIG.WIDTH;
    c.height = Math.round(CONFIG.HEIGHT * S);
    const full = document.createElement('canvas');
    full.width = CONFIG.WORLD_WIDTH;
    full.height = CONFIG.HEIGHT;
    const fctx = full.getContext('2d');
    // junta el fondo en todo el ancho del mundo: lado izquierdo y lado derecho de la cámara
    const tmp = document.createElement('canvas');
    tmp.width = CONFIG.WIDTH;
    tmp.height = CONFIG.HEIGHT;
    const tctx = tmp.getContext('2d');
    const right = CONFIG.WORLD_WIDTH - CONFIG.WIDTH;
    stage.drawBack(tctx, right, 0);
    fctx.drawImage(tmp, right, 0);
    stage.drawBack(tctx, 0, 0);
    fctx.drawImage(tmp, 0, 0);
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(full, 0, 0, c.width, c.height);
    this.preview = c;
  }

  say(text) {
    this.message = text;
    this.messageTimer = 120;
  }

  toWorld(x, y) {
    return { x: x / S, y: (y - VY) / S };
  }

  pieceAt(w) {
    for (let i = this.map.pieces.length - 1; i >= 0; i--) {
      const p = this.map.pieces[i];
      if (w.x >= p.x - 4 && w.x <= p.x + p.w + 4 && w.y >= p.y - 6 && w.y <= p.y + p.h + 6) return i;
    }
    return -1;
  }

  onPointer(x, y, type) {
    if (type === 'down') {
      const b = this.buttons.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
      if (b) return b.action();
    }
    const inView = y >= VY && y <= VY + CONFIG.HEIGHT * S;
    const w = this.toWorld(x, y);
    if (type === 'down' && inView) {
      if (this.tool === 'borrar') {
        const i = this.pieceAt(w);
        if (i >= 0) this.map.pieces.splice(i, 1);
        return;
      }
      this.drag = { x0: snap(w.x), y0: snap(w.y), x1: snap(w.x), y1: snap(w.y) };
    } else if (type === 'move' && this.drag) {
      this.drag.x1 = snap(w.x);
      this.drag.y1 = snap(w.y);
    } else if (type === 'up' && this.drag) {
      this.addPiece(this.drag);
      this.drag = null;
    }
  }

  dragRect(d) {
    const minX = CONFIG.STAGE_LEFT;
    const maxX = CONFIG.STAGE_RIGHT;
    const clampX = (v) => Math.max(minX, Math.min(maxX, v));
    const clampY = (v) => Math.max(CEILING_Y, Math.min(CONFIG.GROUND_Y, v));
    let x = clampX(Math.min(d.x0, d.x1));
    let x2 = clampX(Math.max(d.x0, d.x1));
    if (this.tool === 'plataforma') {
      if (x2 - x < 40) x2 = Math.min(maxX, x + 40);
      const y = clampY(d.y0);
      return { x, y: Math.min(y, CONFIG.GROUND_Y - 30), w: x2 - x, h: 8, oneWay: true };
    }
    if (this.tool === 'espinas') {
      if (x2 - x < 24) x2 = Math.min(maxX, x + 24);
      const y = Math.min(clampY(d.y0), CONFIG.GROUND_Y) - 12;
      return { x, y: Math.max(CEILING_Y, y), w: Math.round((x2 - x) / 8) * 8 || 8, h: 12, oneWay: false, type: 'spikes' };
    }
    if (this.tool === 'rebote') {
      if (x2 - x < 30) x2 = Math.min(maxX, x + 30);
      const y = Math.min(clampY(d.y0), CONFIG.GROUND_Y) - 10;
      return { x, y: Math.max(CEILING_Y, y), w: Math.min(80, x2 - x), h: 10, oneWay: false, type: 'bounce' };
    }
    let y = clampY(Math.min(d.y0, d.y1));
    let y2 = clampY(Math.max(d.y0, d.y1));
    if (x2 - x < 20) x2 = Math.min(maxX, x + 20);
    if (y2 - y < 20) { if (y2 >= CONFIG.GROUND_Y) y = y2 - 20; else y2 = y + 20; }
    return { x, y, w: x2 - x, h: y2 - y, oneWay: false };
  }

  addPiece(d) {
    this.map.pieces.push(this.dragRect(d));
  }

  save() {
    const list = loadCustomMaps();
    const i = list.findIndex((m) => m.id === this.map.id);
    if (i >= 0) list[i] = this.map;
    else if (list.length >= MAX_MAPS) return this.say(`MAXIMO ${MAX_MAPS} MAPAS`);
    else list.push(this.map);
    if (!saveCustomMaps(list)) return this.say('NO SE PUDO GUARDAR');
    this.game.select.refreshMaps(this.map.id);
    this.exit();
  }

  exit() {
    this.game.setScene('select');
  }

  update() {
    const kb = this.game.keyboard;
    if (kb.wasPressed(BINDINGS.menu.back)) this.exit();
    if (this.messageTimer > 0) this.messageTimer--;
  }

  draw(ctx, time) {
    const W = CONFIG.WIDTH;
    pxRect(ctx, 0, 0, W, CONFIG.HEIGHT, '#161b34');
    const theme = STAGES[this.map.theme];
    pxText(ctx, `CREAR MAPA: ${this.map.name}`, 8, 10, '#ffd84a', 'left', 8);
    pxText(ctx, `FONDO: ${theme.name.toUpperCase()}`, W - 8, 10, '#cfd6ff', 'right', 8);

    // vista del mapa
    ctx.drawImage(this.preview, 0, VY);
    ctx.save();
    ctx.translate(0, VY);
    ctx.scale(S, S);
    drawPieces(ctx, this.map.pieces, theme.palette);
    ctx.globalAlpha = 0.6;
    if (this.drag) {
      const r = this.dragRect(this.drag);
      ctx.fillStyle = r.type === 'spikes' ? '#ff6a6a' : r.type === 'bounce' ? '#ffb02e' : r.oneWay ? '#ffd84a' : '#7fd4ff';
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    ctx.globalAlpha = 1;
    // dónde aparecen los luchadores
    const mid = CONFIG.WORLD_WIDTH / 2;
    for (const [dx, col] of [[-90, '#2a7fff'], [90, '#ff4a3a']]) {
      ctx.fillStyle = col;
      ctx.fillRect(mid + dx - 8, CONFIG.GROUND_Y - 56, 16, 56);
    }
    ctx.restore();
    pxText(ctx, 'P1', (CONFIG.WORLD_WIDTH / 2 - 90) * S, VY + (CONFIG.GROUND_Y - 70) * S, '#ffffff', 'center', 8);
    pxText(ctx, 'P2', (CONFIG.WORLD_WIDTH / 2 + 90) * S, VY + (CONFIG.GROUND_Y - 70) * S, '#ffffff', 'center', 8);

    const hints = {
      borrar: 'Toca una pieza para borrarla',
      plataforma: 'Arrastra para dibujar una plataforma (se sube desde abajo)',
      espinas: 'Arrastra: espinas que lastiman y tiran para arriba',
      rebote: 'Toca o arrastra: un rebote que te lanza muy alto',
      bloque: 'Arrastra para dibujar un bloque solido',
    };
    const hint = hints[this.tool];
    pxText(ctx, this.messageTimer > 0 ? this.message : hint, W / 2, VY + CONFIG.HEIGHT * S + 4, this.messageTimer > 0 ? '#ff7a6a' : '#cfd6ff', 'center', 8, null);

    // botones
    this.buttons = [];
    let x = 6;
    const y = 300;
    const add = (label, w, action, on = false, color = '#8da2ff') => {
      const r = { x, y, w, h: 24, action };
      this.buttons.push(r);
      pxRect(ctx, r.x, r.y, r.w, r.h, on ? '#ffd84a' : '#0c0c12');
      pxRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, on ? '#4a3a10' : '#22273f');
      pxRect(ctx, r.x + 2, r.y + 2, r.w - 4, 2, color);
      pxText(ctx, label, r.x + r.w / 2, r.y + 8, '#ffffff', 'center', 8);
      x += w + 4;
    };
    TOOLS.forEach((t) => add(t.label, 66, () => { this.tool = t.id; }, this.tool === t.id));
    add('FONDO', 66, () => { this.map.theme = (this.map.theme + 1) % STAGES.length; this.buildPreview(); }, false, '#c78bff');
    add('LIMPIAR', 66, () => { this.map.pieces = []; }, false, '#ff7a6a');
    add('GUARDAR', 66, () => this.save(), false, '#3fd45c');
    add('SALIR', 66, () => this.exit(), false, '#8da2ff');
    pxText(ctx, `${this.map.pieces.length} piezas`, W - 8, 334, '#8da2ff', 'right', 8, null);
  }
}
