import { CONFIG } from '../config.js';
import { CHARACTERS } from '../characters/index.js';
import { STAGES } from '../stages/index.js';
import { loadCustomMaps, saveCustomMaps, buildCustomStage } from '../stages/custom.js';
import { BINDINGS } from '../input/bindings.js';
import { Stage } from './stage.js';
import { pxRect, pxText } from '../render/pixel.js';
import { drawStickman } from '../render/stickman.js';

// Menú: 1) elegí tu luchador  2) elegí el rival (CPU o Jugador 2)  3) elegí el escenario.
const COLS = 4;
const CW = 140;
const CH = 100;
const GAP = 10;
const GX = (CONFIG.WIDTH - (COLS * CW + (COLS - 1) * GAP)) / 2;
const GY = 54;
const MAP_W = 190;
const MAP_H = 107;
const MAP_COLS = 3;
const MAPS_PER_PAGE = 6;

const BTN_BACK = { x: 12, y: 330, w: 92, h: 22, label: 'ATRAS' };
const BTN_OK = { x: CONFIG.WIDTH - 104, y: 330, w: 92, h: 22, label: 'ELEGIR' };
const BTN_CPU = { x: CONFIG.WIDTH / 2 - 80, y: 330, w: 160, h: 22 };
const BTN_EDIT = { x: CONFIG.WIDTH / 2 - 112, y: 330, w: 104, h: 22 };
const BTN_DEL = { x: CONFIG.WIDTH / 2 + 8, y: 330, w: 104, h: 22 };

const inside = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function wrap(text, max) {
  const words = text.split(' ');
  const lines = [''];
  for (const w of words) {
    const cur = lines[lines.length - 1];
    if ((cur + ' ' + w).trim().length > max) lines.push(w);
    else lines[lines.length - 1] = (cur + ' ' + w).trim();
  }
  return lines;
}

export class SelectScreen {
  constructor(game) {
    this.game = game;
    this.step = 0;
    const enemy = CHARACTERS.findIndex((c) => c.role === 'enemigo');
    this.cursor = [0, enemy >= 0 ? enemy : 1, 0];
    this.picks = [null, null];
    this.cpu = true;
    this.refreshMaps();
  }

  // lista de escenarios: los del juego + los creados + la tarjeta "CREAR MAPA"
  refreshMaps(selectId = null) {
    const custom = loadCustomMaps();
    this.maps = [
      ...STAGES.map((def) => ({ def })),
      ...custom.map((m) => ({ def: buildCustomStage(m), custom: m })),
      { create: true },
    ];
    this.thumbs = this.maps.map((m) => (m.def ? this.makeThumb(m.def) : null));
    if (selectId !== null) {
      const i = this.maps.findIndex((m) => m.custom && m.custom.id === selectId);
      if (i >= 0) this.cursor[2] = i;
    }
    this.cursor[2] = Math.min(this.cursor[2], this.maps.length - 1);
  }

  makeThumb(def) {
    const stage = new Stage(def);
    const full = document.createElement('canvas');
    full.width = CONFIG.WIDTH;
    full.height = CONFIG.HEIGHT;
    const fctx = full.getContext('2d');
    const camX = (CONFIG.WORLD_WIDTH - CONFIG.WIDTH) / 2;
    stage.drawBack(fctx, camX, 0);
    stage.drawFront(fctx, camX, 0);
    const t = document.createElement('canvas');
    t.width = MAP_W;
    t.height = MAP_H;
    const tctx = t.getContext('2d');
    tctx.imageSmoothingEnabled = false;
    tctx.drawImage(full, 0, 10, CONFIG.WIDTH, CONFIG.HEIGHT - 20, 0, 0, MAP_W, MAP_H);
    return t;
  }

  get count() {
    return this.step === 2 ? this.maps.length : CHARACTERS.length;
  }

  cardRect(i) {
    if (this.step === 2) {
      const page = Math.floor(this.cursor[2] / MAPS_PER_PAGE);
      const k = i - page * MAPS_PER_PAGE;
      if (k < 0 || k >= MAPS_PER_PAGE) return { x: -999, y: -999, w: 0, h: 0 };
      const gap = 15;
      const x0 = (CONFIG.WIDTH - (MAP_COLS * MAP_W + (MAP_COLS - 1) * gap)) / 2;
      return { x: x0 + (k % MAP_COLS) * (MAP_W + gap), y: 54 + Math.floor(k / MAP_COLS) * (MAP_H + 30), w: MAP_W, h: MAP_H };
    }
    return { x: GX + (i % COLS) * (CW + GAP), y: GY + Math.floor(i / COLS) * (CH + GAP), w: CW, h: CH };
  }

  move(dx, dy) {
    const n = this.count;
    let c = this.cursor[this.step];
    if (this.step === 2) {
      c += dx + dy * MAP_COLS;
      c = ((c % n) + n) % n;
    } else {
      c += dx + dy * COLS;
      c = ((c % n) + n) % n;
    }
    this.cursor[this.step] = c;
  }

  confirm() {
    if (this.step < 2) {
      this.picks[this.step] = this.cursor[this.step];
      this.step++;
    } else {
      const m = this.maps[this.cursor[2]];
      if (m.create) return this.game.openEditor(null);
      this.game.startMatch(this.picks[0], this.picks[1], m.def, this.cpu);
    }
  }

  get selectedCustom() {
    return this.step === 2 ? this.maps[this.cursor[2]].custom : null;
  }

  deleteSelected() {
    const m = this.selectedCustom;
    if (!m) return;
    if (this.confirmDelete !== m.id) { this.confirmDelete = m.id; return; } // segundo toque = confirmar
    saveCustomMaps(loadCustomMaps().filter((x) => x.id !== m.id));
    this.confirmDelete = null;
    this.refreshMaps();
  }

  back() {
    if (this.step > 0) this.step--;
    else this.game.setScene('device'); // volver a elegir computadora / celular
  }

  update() {
    const kb = this.game.keyboard;
    const m = BINDINGS.menu;
    if (kb.wasPressed(m.left)) this.move(-1, 0);
    if (kb.wasPressed(m.right)) this.move(1, 0);
    if (kb.wasPressed(m.up)) this.move(0, -1);
    if (kb.wasPressed(m.down)) this.move(0, 1);
    if (kb.wasPressed(m.confirm)) this.confirm();
    else if (kb.wasPressed(m.back)) this.back();
    if (this.step === 1 && !this.game.isMobile && kb.wasPressed(BINDINGS.global.toggleCpu)) this.cpu = !this.cpu;
  }

  // clic o toque (coordenadas internas del juego)
  onPointer(x, y) {
    if (inside(BTN_BACK, x, y)) return this.back();
    if (inside(BTN_OK, x, y)) return this.confirm();
    if (this.step === 1 && !this.game.isMobile && inside(BTN_CPU, x, y)) { this.cpu = !this.cpu; return; }
    if (this.selectedCustom && inside(BTN_EDIT, x, y)) return this.game.openEditor(this.selectedCustom);
    if (this.selectedCustom && inside(BTN_DEL, x, y)) return this.deleteSelected();
    for (let i = 0; i < this.count; i++) {
      if (!inside(this.cardRect(i), x, y)) continue;
      if (this.cursor[this.step] === i) this.confirm();
      else this.cursor[this.step] = i;
      return;
    }
  }

  drawButton(ctx, r, label, color = '#ffd84a') {
    pxRect(ctx, r.x, r.y, r.w, r.h, '#0c0c12');
    pxRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, '#22273f');
    pxRect(ctx, r.x + 1, r.y + 1, r.w - 2, 2, color);
    pxText(ctx, label, r.x + r.w / 2, r.y + 8, '#ffffff', 'center', 8);
  }

  draw(ctx, time) {
    const W = CONFIG.WIDTH;
    const H = CONFIG.HEIGHT;
    // fondo de "mesa de dibujo" con grilla
    pxRect(ctx, 0, 0, W, H, '#161b34');
    ctx.fillStyle = '#20274a';
    for (let x = 0; x < W; x += 16) ctx.fillRect(x, 0, 1, H);
    for (let y = 0; y < H; y += 16) ctx.fillRect(0, y, W, 1);

    pxText(ctx, 'STICK LEGENDS', W / 2, 10, '#ffd84a', 'center', 16, '#7a1a10');
    const titles = ['ELEGI TU LUCHADOR', 'ELEGI TU RIVAL', 'ELEGI EL ESCENARIO'];
    pxText(ctx, `${this.step + 1}/3  ${titles[this.step]}`, W / 2, 34, '#ffffff', 'center', 8);

    if (this.step === 2) this.drawMaps(ctx, time);
    else this.drawCharacters(ctx, time);

    this.drawButton(ctx, BTN_BACK, BTN_BACK.label, '#8da2ff');
    const creating = this.step === 2 && this.maps[this.cursor[2]].create;
    this.drawButton(ctx, BTN_OK, this.step === 2 ? (creating ? 'CREAR' : 'PELEAR') : BTN_OK.label);
    if (this.selectedCustom) {
      this.drawButton(ctx, BTN_EDIT, 'EDITAR', '#c78bff');
      this.drawButton(ctx, BTN_DEL, this.confirmDelete === this.selectedCustom.id ? '¿SEGURO?' : 'BORRAR', '#ff7a6a');
    }
    if (this.step === 1) {
      if (this.game.isMobile) this.drawButton(ctx, BTN_CPU, 'RIVAL: CPU', '#ff7a6a');
      else this.drawButton(ctx, BTN_CPU, this.cpu ? 'RIVAL: CPU  (C)' : 'RIVAL: JUGADOR 2 (C)', this.cpu ? '#ff7a6a' : '#7fd4ff');
    }
  }

  drawCharacters(ctx, time) {
    const sel = this.cursor[this.step];
    CHARACTERS.forEach((ch, i) => {
      const r = this.cardRect(i);
      const on = i === sel;
      const bob = on ? Math.round(Math.sin(time * 6)) - 1 : 0;
      pxRect(ctx, r.x - 2, r.y - 2 + bob, r.w + 4, r.h + 4, on ? '#ffd84a' : '#0c0c12');
      pxRect(ctx, r.x, r.y + bob, r.w, r.h, ch.role === 'enemigo' ? '#2a1418' : '#1d2340');
      pxRect(ctx, r.x, r.y + r.h - 16 + bob, r.w, 16, '#0f1226');
      ctx.save();
      ctx.beginPath();
      ctx.rect(r.x, r.y + bob, r.w, r.h - 16);
      ctx.clip();
      drawStickman(ctx, ch, r.x + r.w / 2, r.y + r.h - 18 + bob, 1, on ? 'idle' : 'idle', on ? time : 0.4, 0, { globalTime: time });
      ctx.restore();
      pxText(ctx, ch.shortName.toUpperCase(), r.x + r.w / 2, r.y + r.h - 12 + bob, on ? '#ffd84a' : '#ffffff', 'center', 8);
      if (ch.role === 'enemigo') {
        pxRect(ctx, r.x + 3, r.y + 3 + bob, 66, 12, '#b81d1d');
        pxText(ctx, 'ENEMIGO', r.x + 6, r.y + 5 + bob, '#ffffff', 'left', 8, null);
      }
      if (this.step === 1 && this.picks[0] === i) {
        pxRect(ctx, r.x + r.w - 27, r.y + 3 + bob, 24, 12, '#2a7fff');
        pxText(ctx, 'P1', r.x + r.w - 23, r.y + 5 + bob, '#ffffff', 'left', 8, null);
      }
    });

    // panel de información del seleccionado
    const ch = CHARACTERS[sel];
    const y = GY + 2 * (CH + GAP) - 2;
    pxRect(ctx, GX, y, W_PANEL(), 54, '#0c0c12');
    pxRect(ctx, GX + 1, y + 1, W_PANEL() - 2, 52, '#1a1f38');
    pxText(ctx, ch.name.toUpperCase(), GX + 8, y + 6, ch.colors.accent2 && ch.role !== 'enemigo' ? '#ffffff' : '#ff6a6a', 'left', 8);
    const lines = wrap(`PODERES: ${ch.powers.join(' · ')}`, 70);
    lines.slice(0, 3).forEach((l, i) => pxText(ctx, l, GX + 8, y + 20 + i * 10, '#cfd6ff', 'left', 8, null));
  }

  drawMaps(ctx, time) {
    const sel = this.cursor[2];
    if (this.confirmDelete && (!this.selectedCustom || this.selectedCustom.id !== this.confirmDelete)) this.confirmDelete = null;
    this.maps.forEach((m, i) => {
      const r = this.cardRect(i);
      if (r.x < -100) return;
      const on = i === sel;
      const bob = on ? Math.round(Math.sin(time * 6)) - 1 : 0;
      pxRect(ctx, r.x - 3, r.y - 3 + bob, r.w + 6, r.h + 6, on ? '#ffd84a' : '#0c0c12');
      if (m.create) {
        pxRect(ctx, r.x, r.y + bob, r.w, r.h, '#1d2340');
        ctx.fillStyle = '#2a3366';
        for (let gx = r.x; gx < r.x + r.w; gx += 10) ctx.fillRect(gx, r.y + bob, 1, r.h);
        for (let gy = r.y; gy < r.y + r.h; gy += 10) ctx.fillRect(r.x, gy + bob, r.w, 1);
        pxText(ctx, '+', r.x + r.w / 2, r.y + 22 + bob, '#ffd84a', 'center', 32);
        pxText(ctx, 'CREAR MAPA', r.x + r.w / 2, r.y + 74 + bob, '#ffffff', 'center', 8);
      } else {
        ctx.drawImage(this.thumbs[i], r.x, r.y + bob);
        if (m.custom) {
          pxRect(ctx, r.x + 3, r.y + 3 + bob, 50, 12, '#7a3fd0');
          pxText(ctx, 'TUYO', r.x + 6, r.y + 5 + bob, '#ffffff', 'left', 8, null);
        }
      }
      const name = m.create ? '' : m.def.name.toUpperCase();
      if (name) {
        pxRect(ctx, r.x, r.y + r.h + 4, r.w, 16, '#0c0c12');
        pxText(ctx, name, r.x + r.w / 2, r.y + r.h + 8, on ? '#ffd84a' : '#ffffff', 'center', 8);
      }
    });
    const pages = Math.ceil(this.maps.length / MAPS_PER_PAGE);
    const p1 = CHARACTERS[this.picks[0]];
    const p2 = CHARACTERS[this.picks[1]];
    const vs = `${p1.shortName.toUpperCase()}  VS  ${p2.shortName.toUpperCase()}${this.cpu ? ' (CPU)' : ''}`;
    pxText(ctx, pages > 1 ? `${vs}    PAGINA ${Math.floor(sel / MAPS_PER_PAGE) + 1}/${pages}` : vs, CONFIG.WIDTH / 2, 321, '#cfd6ff', 'center', 8, null);
  }
}

function W_PANEL() {
  return COLS * CW + (COLS - 1) * GAP;
}
