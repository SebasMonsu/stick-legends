import { CONFIG } from '../config.js';
import { CHARACTERS } from '../characters/index.js';
import { STAGES } from '../stages/index.js';
import { loadCustomMaps, saveCustomMaps, buildCustomStage } from '../stages/custom.js';
import { BINDINGS } from '../input/bindings.js';
import { Stage } from './stage.js';
import { pxRect, pxText } from '../render/pixel.js';
import { drawStickmanHD } from '../render/stickman.js';

// Menú: 0) modo: VERSUS o MODO JEFE
//       1) elegí tu luchador  2) elegí el rival (CPU o Jugador 2)  3) elegí el escenario.
// En MODO JEFE: 1) personaje 1  2) personaje 2 (reserva) o el del Jugador 2  3) escenario.
const COLS = 6;
const CW = 94;
const CH = 72;
const GAP = 8;
const GX = (CONFIG.WIDTH - (COLS * CW + (COLS - 1) * GAP)) / 2;
const GY = 50;
const ROWS = 3;
const PER_PAGE = COLS * ROWS; // 18 personajes por página
const BTN_PREV = { x: 12, y: 28, w: 40, h: 18 };
const BTN_NEXT = { x: CONFIG.WIDTH - 52, y: 28, w: 40, h: 18 };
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
    this.cursor = [0, enemy >= 0 ? enemy : 1, 2, 3];
    this.mapIdx = 0;
    this.picks = [null, null, null, null];
    this.cpu = true;            // versus: rival CPU · modo jefe: 1 jugador
    this.phase = 'mode';        // 'mode' (elegir modo) o 'pick' (personajes y escenario)
    this.mode = 'versus';
    this.modeCursor = 0;
    this.refreshMaps();
  }

  modeRect(i) {
    return { x: 44 + i * 290, y: 62, w: 262, h: 220 };
  }

  chooseMode(i) {
    this.mode = i === 0 ? 'versus' : 'boss';
    this.phase = 'pick';
    this.step = 0;
    this.cpu = true;
    const enemy = CHARACTERS.findIndex((c) => c.role === 'enemigo');
    // en versus el rival por defecto es el enemigo; en modo jefe, otro héroe
    this.cursor[1] = this.mode === 'versus' ? (enemy >= 0 ? enemy : 1) : (this.cursor[0] + 1) % CHARACTERS.length;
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
      if (i >= 0) this.mapIdx = i;
    }
    this.mapIdx = Math.min(this.mapIdx, this.maps.length - 1);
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

  // en MODO JEFE con 2 jugadores se eligen 4 personajes (2 por jugador)
  get mapStep() {
    return this.mode === 'boss' && !this.cpu ? 4 : 2;
  }

  get cur() {
    return this.step === this.mapStep ? this.mapIdx : this.cursor[this.step];
  }

  set cur(v) {
    if (this.step === this.mapStep) this.mapIdx = v;
    else this.cursor[this.step] = v;
  }

  get count() {
    return this.step === this.mapStep ? this.maps.length : CHARACTERS.length;
  }

  cardRect(i) {
    if (this.step === this.mapStep) {
      const page = Math.floor(this.mapIdx / MAPS_PER_PAGE);
      const k = i - page * MAPS_PER_PAGE;
      if (k < 0 || k >= MAPS_PER_PAGE) return { x: -999, y: -999, w: 0, h: 0 };
      const gap = 15;
      const x0 = (CONFIG.WIDTH - (MAP_COLS * MAP_W + (MAP_COLS - 1) * gap)) / 2;
      return { x: x0 + (k % MAP_COLS) * (MAP_W + gap), y: 54 + Math.floor(k / MAP_COLS) * (MAP_H + 30), w: MAP_W, h: MAP_H };
    }
    const page = Math.floor(this.cur / PER_PAGE);
    const k = i - page * PER_PAGE;
    if (k < 0 || k >= PER_PAGE) return { x: -999, y: -999, w: 0, h: 0 };
    return { x: GX + (k % COLS) * (CW + GAP), y: GY + Math.floor(k / COLS) * (CH + GAP), w: CW, h: CH };
  }

  move(dx, dy) {
    const n = this.count;
    let c = this.cur;
    if (this.step === this.mapStep) {
      c += dx + dy * MAP_COLS;
      c = ((c % n) + n) % n;
    } else {
      c += dx + dy * COLS;
      c = ((c % n) + n) % n;
    }
    this.cur = c;
  }

  changePage(d) {
    const pages = Math.ceil(CHARACTERS.length / PER_PAGE);
    const page = (Math.floor(this.cur / PER_PAGE) + d + pages) % pages;
    this.cur = Math.min(CHARACTERS.length - 1, page * PER_PAGE + (this.cur % PER_PAGE));
  }

  confirm() {
    if (this.step < this.mapStep) {
      this.picks[this.step] = this.cursor[this.step];
      this.step++;
    } else {
      const m = this.maps[this.mapIdx];
      if (m.create) return this.game.openEditor(null);
      if (this.mode === 'boss') this.game.startBoss(this.picks.slice(0, this.mapStep), m.def, !this.cpu);
      else this.game.startMatch(this.picks[0], this.picks[1], m.def, this.cpu);
    }
  }

  get selectedCustom() {
    return this.step === this.mapStep ? this.maps[this.mapIdx].custom : null;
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
    if (this.phase === 'mode') return this.game.setScene('device'); // volver a computadora / celular
    if (this.step > 0) this.step--;
    else this.phase = 'mode';
  }

  update() {
    const kb = this.game.keyboard;
    const m = BINDINGS.menu;
    if (this.phase === 'mode') {
      if (kb.wasPressed(m.left)) this.modeCursor = 0;
      if (kb.wasPressed(m.right)) this.modeCursor = 1;
      if (kb.wasPressed(m.confirm)) this.chooseMode(this.modeCursor);
      else if (kb.wasPressed(m.back)) this.back();
      return;
    }
    if (kb.wasPressed(m.left)) this.move(-1, 0);
    if (kb.wasPressed(m.right)) this.move(1, 0);
    if (kb.wasPressed(m.up)) this.move(0, -1);
    if (kb.wasPressed(m.down)) this.move(0, 1);
    if (kb.wasPressed(m.confirm)) this.confirm();
    else if (kb.wasPressed(m.back)) this.back();
    if (this.step === 1 && !this.game.isMobile && kb.wasPressed(BINDINGS.global.toggleCpu)) this.cpu = !this.cpu;
    if (this.step !== this.mapStep && kb.wasPressed(['PageDown', 'KeyN'])) this.changePage(1);
    if (this.step !== this.mapStep && kb.wasPressed(['PageUp', 'KeyB'])) this.changePage(-1);
  }

  // clic o toque (coordenadas internas del juego)
  onPointer(x, y) {
    if (inside(BTN_BACK, x, y)) return this.back();
    if (this.phase === 'mode') {
      for (let i = 0; i < 2; i++) if (inside(this.modeRect(i), x, y)) return this.chooseMode(i);
      return;
    }
    if (inside(BTN_OK, x, y)) return this.confirm();
    if (this.step === 1 && !this.game.isMobile && inside(BTN_CPU, x, y)) { this.cpu = !this.cpu; return; }
    if (this.step !== this.mapStep && inside(BTN_PREV, x, y)) return this.changePage(-1);
    if (this.step !== this.mapStep && inside(BTN_NEXT, x, y)) return this.changePage(1);
    if (this.selectedCustom && inside(BTN_EDIT, x, y)) return this.game.openEditor(this.selectedCustom);
    if (this.selectedCustom && inside(BTN_DEL, x, y)) return this.deleteSelected();
    for (let i = 0; i < this.count; i++) {
      if (!inside(this.cardRect(i), x, y)) continue;
      if (this.cur === i) this.confirm();
      else this.cur = i;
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
    if (this.phase === 'mode') {
      pxText(ctx, 'ELEGI EL MODO DE JUEGO', W / 2, 34, '#ffffff', 'center', 8);
      this.drawModes(ctx, time);
      this.drawButton(ctx, BTN_BACK, BTN_BACK.label, '#8da2ff');
      return;
    }
    const boss = this.mode === 'boss';
    const titles = !boss ? ['ELEGI TU LUCHADOR', 'ELEGI TU RIVAL', 'ELEGI EL ESCENARIO']
      : this.cpu ? ['ELEGI TU PERSONAJE', 'ELEGI TU 2do PERSONAJE (RESERVA)', 'ELEGI EL ESCENARIO']
        : ['JUGADOR 1: PERSONAJE 1', 'JUGADOR 1: 2do (RESERVA)', 'JUGADOR 2: PERSONAJE 1', 'JUGADOR 2: 2do (RESERVA)', 'ELEGI EL ESCENARIO'];
    pxText(ctx, `${boss ? 'JEFE ' : ''}${this.step + 1}/${this.mapStep + 1} ${titles[this.step]}`, W / 2, 34, boss ? '#ff9a8a' : '#ffffff', 'center', 8);

    if (this.step === this.mapStep) this.drawMaps(ctx, time);
    else {
      this.drawCharacters(ctx, time);
      const pages = Math.ceil(CHARACTERS.length / PER_PAGE);
      if (pages > 1) {
        this.drawButton(ctx, BTN_PREV, '<', '#8da2ff');
        this.drawButton(ctx, BTN_NEXT, '>', '#8da2ff');
        pxText(ctx, `PAG ${Math.floor(this.cur / PER_PAGE) + 1}/${pages}`, BTN_NEXT.x - 6, 32, '#8da2ff', 'right', 8, null);
      }
    }

    this.drawButton(ctx, BTN_BACK, BTN_BACK.label, '#8da2ff');
    const creating = this.step === this.mapStep && this.maps[this.mapIdx].create;
    this.drawButton(ctx, BTN_OK, this.step === this.mapStep ? (creating ? 'CREAR' : 'PELEAR') : BTN_OK.label);
    if (this.selectedCustom) {
      this.drawButton(ctx, BTN_EDIT, 'EDITAR', '#c78bff');
      this.drawButton(ctx, BTN_DEL, this.confirmDelete === this.selectedCustom.id ? '¿SEGURO?' : 'BORRAR', '#ff7a6a');
    }
    if (this.step === 1) {
      const solo = boss ? '1 JUGADOR' : 'RIVAL: CPU';
      const duo = boss ? '2 JUGADORES' : 'RIVAL: JUGADOR 2';
      if (this.game.isMobile) this.drawButton(ctx, BTN_CPU, solo, '#ff7a6a');
      else this.drawButton(ctx, BTN_CPU, `${this.cpu ? solo : duo} (C)`, this.cpu ? '#ff7a6a' : '#7fd4ff');
    }
  }

  // pantalla de modos: VERSUS y MODO JEFE
  drawModes(ctx, time) {
    const hero = CHARACTERS[0];
    const enemy = CHARACTERS.find((c) => c.role === 'enemigo') || CHARACTERS[1];
    const modes = [
      { title: 'VERSUS', lines: ['1 contra 1', 'Contra la CPU o un amigo'], color: '#7fd4ff' },
      { title: 'MODO JEFE', lines: ['Contra la Entidad GIGANTE', '1 jugador (2 personajes)', 'o 2 jugadores juntos'], color: '#ff6a6a' },
    ];
    modes.forEach((m, i) => {
      const r = this.modeRect(i);
      const on = i === this.modeCursor;
      const bob = on ? Math.round(Math.sin(time * 6)) - 1 : 0;
      pxRect(ctx, r.x - 3, r.y - 3 + bob, r.w + 6, r.h + 6, on ? '#ffd84a' : '#0c0c12');
      pxRect(ctx, r.x, r.y + bob, r.w, r.h, i ? '#2a1418' : '#1d2340');
      ctx.save();
      ctx.beginPath();
      ctx.rect(r.x, r.y + bob, r.w, 140);
      ctx.clip();
      const gy = r.y + 132 + bob;
      pxRect(ctx, r.x, gy, r.w, 8, '#0f1226');
      if (i === 0) {
        drawStickmanHD(ctx, hero, r.x + 90, gy, 1, 'idle', time, 0, { globalTime: time, scale: 1.6 });
        drawStickmanHD(ctx, CHARACTERS[2], r.x + 172, gy, -1, 'idle', time + 0.5, 0, { globalTime: time, scale: 1.6 });
        pxText(ctx, 'VS', r.x + r.w / 2, r.y + 60 + bob, '#ffd84a', 'center', 16);
      } else {
        drawStickmanHD(ctx, hero, r.x + 50, gy, 1, 'idle', time, 0, { globalTime: time, scale: 1.4 });
        drawStickmanHD(ctx, CHARACTERS[1], r.x + 84, gy, 1, 'idle', time + 0.3, 0, { globalTime: time, scale: 1.4 });
        drawStickmanHD(ctx, enemy, r.x + 190, gy, -1, 'idle', time, 0, { globalTime: time, scale: 2.9 });
      }
      ctx.restore();
      pxText(ctx, m.title, r.x + r.w / 2, r.y + 150 + bob, on ? '#ffd84a' : m.color, 'center', 16);
      m.lines.forEach((l, k) => pxText(ctx, l, r.x + r.w / 2, r.y + 174 + k * 12 + bob, '#cfd6ff', 'center', 8, null));
    });
  }

  drawCharacters(ctx, time) {
    const sel = this.cur;
    const tags = this.mode === 'boss' && !this.cpu ? ['P1', 'P1', 'P2', 'P2'] : this.mode === 'boss' ? ['1', '2'] : ['P1'];
    CHARACTERS.forEach((ch, i) => {
      const r = this.cardRect(i);
      if (r.x < -100) return;
      const on = i === sel;
      const bob = on ? Math.round(Math.sin(time * 6)) - 1 : 0;
      pxRect(ctx, r.x - 2, r.y - 2 + bob, r.w + 4, r.h + 4, on ? '#ffd84a' : '#0c0c12');
      pxRect(ctx, r.x, r.y + bob, r.w, r.h, ch.role === 'enemigo' ? '#2a1418' : '#1d2340');
      pxRect(ctx, r.x, r.y + r.h - 16 + bob, r.w, 16, '#0f1226');
      ctx.save();
      ctx.beginPath();
      ctx.rect(r.x, r.y + bob, r.w, r.h - 16);
      ctx.clip();
      drawStickmanHD(ctx, ch, r.x + r.w / 2, r.y + r.h - 18 + bob, 1, 'idle', on ? time : 0.4, 0, { globalTime: time, scale: 1.1 });
      ctx.restore();
      pxText(ctx, ch.shortName.toUpperCase(), r.x + r.w / 2, r.y + r.h - 12 + bob, on ? '#ffd84a' : '#ffffff', 'center', 8);
      if (ch.role === 'enemigo') {
        pxRect(ctx, r.x + 2, r.y + 2 + bob, 62, 11, '#b81d1d');
        pxText(ctx, 'ENEMIGO', r.x + 4, r.y + 4 + bob, '#ffffff', 'left', 8, null);
      }
      // marcas de los personajes ya elegidos
      for (let k = 0; k < this.step && k < tags.length; k++) {
        if (this.picks[k] !== i) continue;
        pxRect(ctx, r.x + r.w - 27, r.y + 3 + bob, 24, 12, tags[k] === 'P2' ? '#ff4a3a' : '#2a7fff');
        pxText(ctx, tags[k], r.x + r.w - 15, r.y + 5 + bob, '#ffffff', 'center', 8, null);
      }
    });

    // panel de información del seleccionado
    const ch = CHARACTERS[sel];
    const y = GY + ROWS * (CH + GAP);
    pxRect(ctx, GX, y, W_PANEL(), 38, '#0c0c12');
    pxRect(ctx, GX + 1, y + 1, W_PANEL() - 2, 36, '#1a1f38');
    pxText(ctx, ch.name.toUpperCase(), GX + 6, y + 4, ch.role !== 'enemigo' ? '#ffffff' : '#ff6a6a', 'left', 8);
    const lines = wrap(`PODERES: ${ch.powers.join(' · ')}`, 73);
    lines.slice(0, 2).forEach((l, i) => pxText(ctx, l, GX + 6, y + 15 + i * 10, '#cfd6ff', 'left', 8, null));
  }

  drawMaps(ctx, time) {
    const sel = this.mapIdx;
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
    const p2 = this.mode === 'boss' ? { shortName: 'JEFE' } : CHARACTERS[this.picks[1]];
    const vs = `${p1.shortName.toUpperCase()}  VS  ${p2.shortName.toUpperCase()}${this.cpu ? ' (CPU)' : ''}`;
    pxText(ctx, pages > 1 ? `${vs}    PAGINA ${Math.floor(sel / MAPS_PER_PAGE) + 1}/${pages}` : vs, CONFIG.WIDTH / 2, 321, '#cfd6ff', 'center', 8, null);
  }
}

function W_PANEL() {
  return COLS * CW + (COLS - 1) * GAP;
}
