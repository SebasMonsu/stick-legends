import { CONFIG } from '../config.js';
import { CHARACTERS, visibleCount } from '../characters/index.js';
import { STAGES } from '../stages/index.js';
import { loadCustomMaps, saveCustomMaps, buildCustomStage } from '../stages/custom.js';
import { BINDINGS } from '../input/bindings.js';
import { Stage } from './stage.js';
import { pxRect, pxText } from '../render/pixel.js';
import { drawStickmanHD } from '../render/stickman.js';
import { MIN_BOSSES, MAX_BOSSES } from '../characters/boss.js';
import { myLevel, levelProgress } from './levels.js';
import { drawAd, openAd, AD_RECT, AD_RECT_SMALL } from './ad.js';
import { coins, priceOf, isOwned, buyCharacter, upgradesOf, upgradePrice, buyUpgrade, UPGRADES, MAX_UPGRADE, powerOf, POWER_NAMES, selectedColor, colorOwned, buyColor, selectColor, COLOR_PRICE, COLOR_COUNT } from './shop.js';
import { recolor, COLOR_NAMES, COLOR_SWATCH } from '../render/color.js';
import { getName } from './names.js';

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
const BTN_CODE = { x: CONFIG.WIDTH - 104, y: 330, w: 92, h: 22 };
const BTN_DEL = { x: CONFIG.WIDTH / 2 + 8, y: 330, w: 104, h: 22 };
const BTN_TRY = { x: 58, y: 28, w: 96, h: 18 };
const BTN_INSTALL = { x: CONFIG.WIDTH - 112, y: 28, w: 100, h: 18 };
const BTN_SHOP = { x: CONFIG.WIDTH - 208, y: 330, w: 96, h: 22 };
const BTN_NAME = { x: 12, y: 28, w: 150, h: 18 };
// TIENDA: colores del personaje
const BTN_COLOR = { x: 160, y: 28, w: 118, h: 18 };
const BTN_COLOR_OK = { x: 282, y: 28, w: 126, h: 18 };
// botones de mejoras en la TIENDA (vida, fuerza, velocidad)
const BTN_UP = [0, 1, 2].map((k) => ({ x: 112 + k * 140, y: 330, w: 136, h: 22 }));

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
    // FIESTA: J2 y J3 de esta compu: 'player' (teclado/mando), 'cpu' o 'off' (nadie)
    this.partyP2 = 'player';
    this.partyP3 = 'player';
    this.padPick = false;       // este celular está en una sala eligiendo su personaje
    this.phase = 'mode';        // 'mode' (elegir modo) o 'pick' (personajes y escenario)
    this.mode = 'versus';
    this.modeCursor = 0;
    this.bossCount = MIN_BOSSES; // MODO JEFE: cuántos jefes seguidos (5 a 30)
    this.refreshMaps();
  }

  // instalar el juego como aplicación (Chrome / Android)
  install() {
    const p = this.game.installPrompt;
    if (!p) return;
    p.prompt();
    p.userChoice.then((r) => { if (r && r.outcome === 'accepted') this.game.installPrompt = null; }).catch(() => {});
  }

  modeRect(i) {
    return { x: 18 + i * 153, y: 58, w: 144, h: 214 };
  }

  chooseMode(i) {
    if (i === 3) return this.game.openJoin(); // UNIRSE a la sala de otra compu
    this.mode = ['versus', 'boss', 'party'][i];
    this.phase = 'pick';
    this.padPick = false;
    if (this.mode === 'party') {
      // con celulares conectados, por defecto juega solo J1 en la compu
      const phones = this.game.net.online.length > 0;
      this.partyP2 = phones ? 'off' : 'player';
      this.partyP3 = phones ? 'off' : 'player';
    }
    this.step = 0;
    this.cpu = true;
    const enemy = CHARACTERS.findIndex((c) => c.role === 'enemigo');
    // en versus el rival por defecto es el enemigo; en modo jefe, otro héroe
    this.cursor[1] = this.mode === 'versus' ? (enemy >= 0 ? enemy : 1) : (this.cursor[0] + 1) % visibleCount();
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
    if (this.mode === 'party') return 3;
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
    return this.step === this.mapStep ? this.maps.length : visibleCount();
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
    const pages = Math.ceil(visibleCount() / PER_PAGE);
    const page = (Math.floor(this.cur / PER_PAGE) + d + pages) % pages;
    this.cur = Math.min(visibleCount() - 1, page * PER_PAGE + (this.cur % PER_PAGE));
  }

  // celular dentro de una sala: solo elige su personaje
  startPadPick() {
    this.padPick = true;
    this.phase = 'pick';
    this.mode = 'versus';
    this.step = 0;
    const net = this.game.net;
    if (net.pick !== null) this.cursor[0] = net.pick;
    this.cursor[1] = net.pick2 !== null ? net.pick2 : (this.cursor[0] + 1) % visibleCount();
    this.game.setScene('select');
  }

  cyclePartySlot(k) {
    const order = ['player', 'cpu', 'off'];
    const key = k === 1 ? 'partyP2' : 'partyP3';
    this[key] = order[(order.indexOf(this[key]) + 1) % order.length];
  }

  // ¿este paso lo juega una persona de este dispositivo? (entonces tiene que tener el personaje)
  needsOwn() {
    if (this.padPick) return true;
    if (this.mode === 'versus') return this.step === 0 || !this.cpu;
    if (this.mode === 'party') return this.step === 0 || (this.step === 1 ? this.partyP2 : this.partyP3) === 'player';
    return true; // jefes: todos los personajes son de jugadores
  }

  say(text, color = '#ffd84a') {
    this.msg = { text, color, until: performance.now() + 2600 };
  }

  // comprar un personaje: el primer toque pregunta, el segundo compra
  tryBuy(i) {
    const ch = CHARACTERS[i];
    if (ch.secret) return this.say('PERSONAJE SECRETO: SOLO SE CONSIGUE CON UN CODIGO', '#c78bff');
    const p = priceOf(i);
    if (coins() < p) { this.buyConfirm = null; return this.say(`${ch.shortName.toUpperCase()} CUESTA $${p} · TE FALTAN $${p - coins()} · PROBALO EN LA TIENDA`, '#ff9a8a'); }
    if (this.buyConfirm !== i) {
      this.buyConfirm = i;
      return this.say(`¿COMPRAR ${ch.shortName.toUpperCase()} POR $${p}? TOCA DE NUEVO PARA COMPRAR`);
    }
    this.buyConfirm = null;
    const err = buyCharacter(i);
    this.say(err || `¡COMPRASTE A ${ch.shortName.toUpperCase()}!`, err ? '#ff9a8a' : '#5dff9a');
  }

  // colores: ver el siguiente / comprarlo o usarlo
  nextColor() {
    const i = this.cur;
    const v = this.previewColor(i);
    this.colorPreview = { i, v: (v + 1) % COLOR_COUNT };
    const nv = this.colorPreview.v;
    const col = COLOR_SWATCH[nv] === '#22222a' ? '#cfd6ff' : COLOR_SWATCH[nv];
    this.say(colorOwned(i, nv) ? 'COLOR ' + COLOR_NAMES[nv] + ' (YA LO TENES)' : 'COLOR ' + COLOR_NAMES[nv] + ' · CUESTA $' + COLOR_PRICE, col);
  }

  previewColor(i) {
    return this.colorPreview && this.colorPreview.i === i ? this.colorPreview.v : selectedColor(i);
  }

  useColor() {
    const i = this.cur;
    const v = this.previewColor(i);
    if (colorOwned(i, v)) {
      selectColor(i, v);
      return this.say('¡AHORA ' + CHARACTERS[i].shortName.toUpperCase() + ' ES ' + COLOR_NAMES[v] + '!', '#5dff9a');
    }
    const err = buyColor(i, v);
    this.say(err || '¡COMPRASTE EL COLOR ' + COLOR_NAMES[v] + '!', err ? '#ff9a8a' : '#5dff9a');
  }

  tryUpgrade(k) {
    const i = this.cursor[0];
    const err = buyUpgrade(i, k);
    this.say(err || `¡${UPGRADES[k].name} DE ${CHARACTERS[i].shortName.toUpperCase()} AL NIVEL ${upgradesOf(i)[k]}!`, err ? '#ff9a8a' : '#5dff9a');
  }

  // probar un personaje (los secretos que no tenés no se pueden probar)
  tryPractice() {
    if (CHARACTERS[this.cur].secret && !isOwned(this.cur)) return this.say('PERSONAJE SECRETO: SOLO SE CONSIGUE CON UN CODIGO', '#c78bff');
    this.game.startPractice(this.cur);
  }

  openShop() {
    this.phase = 'shop';
    this.mode = 'versus';
    this.step = 0;
    this.padPick = false;
    this.buyConfirm = null;
  }

  confirm() {
    if (this.phase === 'shop') { if (!isOwned(this.cur)) this.tryBuy(this.cur); else this.say('YA ES TUYO · ABAJO PODES COMPRAR MEJORAS'); return; }
    if ((this.padPick || this.step < this.mapStep) && this.needsOwn() && !isOwned(this.cur)) return this.tryBuy(this.cur);
    this.buyConfirm = null;
    if (this.padPick && this.step === 0) {
      // primero el personaje principal, después el de reserva (para pelear contra los jefes)
      this.picks[0] = this.cursor[0];
      this.step = 1;
      return;
    }
    if (this.padPick) {
      this.game.net.setPick(this.cursor[0], this.cursor[1]);
      this.step = 0;
      this.padPick = false;
      this.game.setScene('pad');
      return;
    }
    if (this.step < this.mapStep) {
      this.picks[this.step] = this.cursor[this.step];
      this.step++;
    } else {
      const m = this.maps[this.mapIdx];
      if (m.create) return this.game.openEditor(null);
      if (this.mode === 'boss') this.game.startBoss(this.picks.slice(0, this.mapStep), m.def, !this.cpu, this.bossCount);
      else if (this.mode === 'party') this.game.startParty(this.picks.slice(0, 3), m.def);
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

  changeBossCount(d) {
    this.bossCount = Math.max(MIN_BOSSES, Math.min(MAX_BOSSES, this.bossCount + d));
  }

  get bossCountStep() {
    return this.mode === 'boss' && this.step === this.mapStep && !this.padPick;
  }

  back() {
    this.buyConfirm = null;
    if (this.phase === 'shop') { this.phase = 'mode'; return; }
    if (this.padPick && this.step > 0) { this.step = 0; return; }
    if (this.padPick) { this.padPick = false; this.game.setScene('pad'); return; }
    if (this.phase === 'mode') return this.game.setScene('device'); // volver a computadora / celular
    if (this.step > 0) this.step--;
    else this.phase = 'mode';
  }

  update() {
    const kb = this.game.keyboard;
    const m = BINDINGS.menu;
    if (this.phase === 'mode') {
      if (kb.wasPressed(m.left)) this.modeCursor = Math.max(0, this.modeCursor - 1);
      if (kb.wasPressed(m.right)) this.modeCursor = Math.min(3, this.modeCursor + 1);
      if (kb.wasPressed(m.confirm)) this.chooseMode(this.modeCursor);
      else if (kb.wasPressed(m.back)) this.back();
      return;
    }
    if (this.phase === 'shop') {
      ['Digit1', 'Digit2', 'Digit3'].forEach((c, k) => { if (kb.wasPressed([c])) this.tryUpgrade(k); });
      if (kb.wasPressed(['KeyT'])) return this.tryPractice();
    }
    if (kb.wasPressed(m.left)) this.move(-1, 0);
    if (kb.wasPressed(m.right)) this.move(1, 0);
    if (kb.wasPressed(m.up)) this.move(0, -1);
    if (kb.wasPressed(m.down)) this.move(0, 1);
    if (kb.wasPressed(m.confirm)) this.confirm();
    else if (kb.wasPressed(m.back)) this.back();
    if (this.step === 1 && this.mode !== 'party' && !this.game.isMobile && kb.wasPressed(BINDINGS.global.toggleCpu)) this.cpu = !this.cpu;
    if ((this.step === 1 || this.step === 2) && this.mode === 'party' && !this.padPick && kb.wasPressed(BINDINGS.global.toggleCpu)) this.cyclePartySlot(this.step);
    if (this.bossCountStep && kb.wasPressed(['Minus', 'NumpadSubtract', 'PageUp'])) this.changeBossCount(-1);
    if (this.bossCountStep && kb.wasPressed(['Equal', 'NumpadAdd', 'PageDown'])) this.changeBossCount(1);
    if (this.step !== this.mapStep && kb.wasPressed(['PageDown', 'KeyN'])) this.changePage(1);
    if (this.step !== this.mapStep && kb.wasPressed(['PageUp', 'KeyB'])) this.changePage(-1);
  }

  // clic o toque (coordenadas internas del juego)
  onPointer(x, y) {
    if (inside(BTN_BACK, x, y)) return this.back();
    if (this.phase === 'mode') {
      for (let i = 0; i < 4; i++) if (inside(this.modeRect(i), x, y)) return this.chooseMode(i);
      if (inside(BTN_CODE, x, y)) return this.game.codeUI.open();
      if (inside(BTN_NAME, x, y)) return this.game.nameUI.open();
      if (inside(BTN_SHOP, x, y)) return this.openShop();
      if (inside(this.adRect(), x, y)) return openAd(); // propaganda
      if (this.game.installPrompt && inside(BTN_INSTALL, x, y)) return this.install();
      return;
    }
    if (this.phase === 'shop') {
      for (let k = 0; k < 3; k++) if (inside(BTN_UP[k], x, y)) return this.tryUpgrade(k);
      if (inside(BTN_TRY, x, y)) return this.tryPractice();
      if (inside(BTN_COLOR, x, y)) return this.nextColor();
      if (inside(BTN_COLOR_OK, x, y)) return this.useColor();
    }
    if (inside(BTN_OK, x, y)) return this.confirm();
    if (this.step === 1 && this.mode !== 'party' && !this.game.isMobile && inside(BTN_CPU, x, y)) { this.cpu = !this.cpu; return; }
    if ((this.step === 1 || this.step === 2) && this.mode === 'party' && !this.padPick && inside(BTN_CPU, x, y)) { this.cyclePartySlot(this.step); return; }
    if (this.bossCountStep && inside(BTN_PREV, x, y)) return this.changeBossCount(-1);
    if (this.bossCountStep && inside(BTN_NEXT, x, y)) return this.changeBossCount(1);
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

    pxText(ctx, 'PALIZONKA', W / 2, 10, '#ffd84a', 'center', 16, '#7a1a10');
    if (this.phase === 'mode') {
      pxText(ctx, 'ELEGI EL MODO DE JUEGO', W / 2, 34, '#ffffff', 'center', 8);
      this.drawModes(ctx, time);
      drawAd(ctx, time, this.adRect());
      if (this.game.installPrompt) this.drawButton(ctx, BTN_INSTALL, 'INSTALAR', '#5dff9a');
      this.drawButton(ctx, BTN_NAME, ('HOLA ' + (getName() || '?')).slice(0, 18), '#ffd84a');
      this.drawButton(ctx, BTN_BACK, BTN_BACK.label, '#8da2ff');
      this.drawButton(ctx, BTN_CODE, 'CODIGO', '#c78bff');
      this.drawButton(ctx, BTN_SHOP, `TIENDA $${coins()}`, '#5dff9a');
      this.drawMsg(ctx);
      return;
    }
    if (this.phase === 'shop') {
      pxText(ctx, `$${coins()}`, 414, 33, '#5dff9a', 'left', 8);
      this.drawCharacters(ctx, time);
      const pages = Math.ceil(visibleCount() / PER_PAGE);
      this.drawButton(ctx, BTN_PREV, '<', '#8da2ff');
      this.drawButton(ctx, BTN_NEXT, '>', '#8da2ff');
      pxText(ctx, `PAG ${Math.floor(this.cur / PER_PAGE) + 1}/${pages}`, BTN_NEXT.x - 6, 32, '#8da2ff', 'right', 8, null);
      this.drawButton(ctx, BTN_BACK, 'VOLVER', '#8da2ff');
      this.drawButton(ctx, BTN_TRY, 'PROBAR (T)', '#ffd84a');
      {
        const pv = this.previewColor(this.cur);
        this.drawButton(ctx, BTN_COLOR, 'COLOR: ' + COLOR_NAMES[pv], COLOR_SWATCH[pv] === '#22222a' ? '#9aa4c0' : COLOR_SWATCH[pv]);
        const own = colorOwned(this.cur, pv);
        const lbl = own ? (selectedColor(this.cur) === pv ? 'LO ESTAS USANDO' : 'USAR ESTE') : 'COMPRAR $' + COLOR_PRICE;
        this.drawButton(ctx, BTN_COLOR_OK, lbl, own ? '#5dff9a' : '#ffd84a');
      }
      const i = this.cur;
      const owned = isOwned(i);
      if (!owned) this.drawButton(ctx, BTN_OK, priceOf(i) >= 1000 ? 'COMPRAR' : `COMPRAR $${priceOf(i)}`, '#5dff9a');
      const u = upgradesOf(i);
      UPGRADES.forEach((up, k) => {
        const lbl = u[k] >= MAX_UPGRADE ? `${up.name} MAX` : `${k + 1}) ${up.name} $${upgradePrice(u[k])}`;
        this.drawButton(ctx, BTN_UP[k], lbl, owned ? ['#ff6a6a', '#ffb84a', '#7fd4ff'][k] : '#444a60');
      });
      this.drawMsg(ctx);
      return;
    }
    const boss = this.mode === 'boss';
    const party = this.mode === 'party';
    if (this.padPick) {
      const net = this.game.net;
      pxText(ctx, this.step === 0 ? `SALA ${net.code || ''} · 1/2 ELEGI TU LUCHADOR` : `SALA ${net.code || ''} · 2/2 ELEGI TU 2do PERSONAJE (RESERVA)`, W / 2, 34, '#5dff9a', 'center', 8);
      this.drawCharacters(ctx, time);
      const pages = Math.ceil(visibleCount() / PER_PAGE);
      this.drawButton(ctx, BTN_PREV, '<', '#8da2ff');
      this.drawButton(ctx, BTN_NEXT, '>', '#8da2ff');
      pxText(ctx, `PAG ${Math.floor(this.cur / PER_PAGE) + 1}/${pages}`, BTN_NEXT.x - 6, 32, '#8da2ff', 'right', 8, null);
      this.drawButton(ctx, BTN_BACK, 'VOLVER', '#8da2ff');
      this.drawButton(ctx, BTN_OK, 'LISTO');
      return;
    }
    const titles = party ? ['JUGADOR 1: ELEGI', 'JUGADOR 2 (COMPU): ELEGI', 'JUGADOR 3 (COMPU): ELEGI', 'ELEGI EL ESCENARIO']
      : !boss ? ['ELEGI TU LUCHADOR', 'ELEGI TU RIVAL', 'ELEGI EL ESCENARIO']
      : this.cpu ? ['ELEGI TU PERSONAJE', 'ELEGI TU 2do PERSONAJE (RESERVA)', 'ELEGI EL ESCENARIO']
        : ['JUGADOR 1: PERSONAJE 1', 'JUGADOR 1: 2do (RESERVA)', 'JUGADOR 2: PERSONAJE 1', 'JUGADOR 2: 2do (RESERVA)', 'ELEGI EL ESCENARIO'];
    pxText(ctx, `${boss ? 'JEFE ' : party ? 'FIESTA ' : ''}${this.step + 1}/${this.mapStep + 1} ${titles[this.step]}`, W / 2, 34, boss ? '#ff9a8a' : '#ffffff', 'center', 8);

    if (this.step === this.mapStep) this.drawMaps(ctx, time);
    else {
      this.drawCharacters(ctx, time);
      const pages = Math.ceil(visibleCount() / PER_PAGE);
      if (pages > 1) {
        this.drawButton(ctx, BTN_PREV, '<', '#8da2ff');
        this.drawButton(ctx, BTN_NEXT, '>', '#8da2ff');
        pxText(ctx, `PAG ${Math.floor(this.cur / PER_PAGE) + 1}/${pages}`, BTN_NEXT.x - 6, 32, '#8da2ff', 'right', 8, null);
      }
    }

    this.drawMsg(ctx);
    this.drawButton(ctx, BTN_BACK, BTN_BACK.label, '#8da2ff');
    const creating = this.step === this.mapStep && this.maps[this.mapIdx].create;
    this.drawButton(ctx, BTN_OK, this.step === this.mapStep ? (creating ? 'CREAR' : 'PELEAR') : BTN_OK.label);
    if (this.selectedCustom) {
      this.drawButton(ctx, BTN_EDIT, 'EDITAR', '#c78bff');
      this.drawButton(ctx, BTN_DEL, this.confirmDelete === this.selectedCustom.id ? '¿SEGURO?' : 'BORRAR', '#ff7a6a');
    }
    if (this.step === 1 && !party) {
      const solo = boss ? '1 JUGADOR' : 'RIVAL: CPU';
      const duo = boss ? '2 JUGADORES' : 'RIVAL: JUGADOR 2';
      if (this.game.isMobile) this.drawButton(ctx, BTN_CPU, solo, '#ff7a6a');
      else this.drawButton(ctx, BTN_CPU, `${this.cpu ? solo : duo} (C)`, this.cpu ? '#ff7a6a' : '#7fd4ff');
    }
    if ((this.step === 1 || this.step === 2) && party) {
      const mode = this.step === 1 ? this.partyP2 : this.partyP3;
      const txt = { player: 'JUGADOR', cpu: 'CPU', off: 'NADIE' }[mode];
      const color = { player: '#5dff9a', cpu: '#ff7a6a', off: '#8da2ff' }[mode];
      this.drawButton(ctx, BTN_CPU, `J${this.step + 1}: ${txt} (C)`, color);
    }
    if (this.bossCountStep) {
      // cuántos jefes: 5 a 30
      this.drawButton(ctx, BTN_PREV, '-', '#ff9a8a');
      this.drawButton(ctx, BTN_NEXT, '+', '#ff9a8a');
      pxText(ctx, `JEFES: ${this.bossCount}`, BTN_PREV.x + BTN_PREV.w + 6, 32, '#ffd84a', 'left', 8, null);
      pxText(ctx, `(- / +)`, BTN_NEXT.x - 6, 32, '#ff9a8a', 'right', 8, null);
    }
    if ((party || boss) && this.step === this.mapStep) {
      // quiénes juegan desde la sala (cada uno eligió en su celular)
      const net = this.game.net;
      const list = net.online;
      const local = boss ? (this.cpu ? 1 : 2) : 1 + (this.partyP2 !== 'off' ? 1 : 0) + (this.partyP3 !== 'off' ? 1 : 0);
      const names = list.slice(0, 6).map((p) => (p.pick !== null ? CHARACTERS[p.pick].shortName : '...').toUpperCase() + (p.lv ? ` NV${p.lv}` : '')).join(', ');
      const more = list.length > 6 ? ` +${list.length - 6}` : '';
      const txt = list.length ? `SALA ${net.code}: ${list.length} EN LINEA (${names}${more}) · TOTAL ${Math.min(20, local + list.length)}`
        : net.code ? `SALA ${net.code}: nadie conectado todavia (otros: UNIRSE y este codigo)` : 'Sin sala en linea';
      pxText(ctx, txt, W / 2, 44, list.length ? '#5dff9a' : '#cfd6ff', 'center', 8, null);
    }
  }

  // pantalla de modos: VERSUS, MODO JEFE, FIESTA (1 vs 1 vs 1) y UNIRSE a una sala
  drawModes(ctx, time) {
    const C = CHARACTERS;
    const enemy = C.find((c) => c.role === 'enemigo') || C[1];
    const modes = [
      { title: 'VERSUS', lines: ['1 contra 1', 'CPU o un amigo'], color: '#7fd4ff' },
      { title: 'JEFES', lines: ['de 5 a 30 jefes', 'hasta 20', 'jugadores'], color: '#ff6a6a' },
      { title: 'FIESTA', lines: ['todos contra', 'todos', 'de 2 a 20'], color: '#5dff9a' },
      { title: 'UNIRSE', lines: ['Jugar desde este', 'dispositivo en la', 'sala de otra compu'], color: '#ffd84a' },
    ];
    modes.forEach((m, i) => {
      const r = this.modeRect(i);
      const on = i === this.modeCursor;
      const bob = on ? Math.round(Math.sin(time * 6)) - 1 : 0;
      pxRect(ctx, r.x - 3, r.y - 3 + bob, r.w + 6, r.h + 6, on ? '#ffd84a' : '#0c0c12');
      pxRect(ctx, r.x, r.y + bob, r.w, r.h, ['#1d2340', '#2a1418', '#14281c', '#2a2410'][i]);
      ctx.save();
      ctx.beginPath();
      ctx.rect(r.x, r.y + bob, r.w, 126);
      ctx.clip();
      const gy = r.y + 118 + bob;
      pxRect(ctx, r.x, gy, r.w, 8, '#0f1226');
      const cx = r.x + r.w / 2;
      if (i === 0) {
        drawStickmanHD(ctx, C[0], cx - 30, gy, 1, 'idle', time, 0, { globalTime: time, scale: 1.3 });
        drawStickmanHD(ctx, C[2], cx + 30, gy, -1, 'idle', time + 0.5, 0, { globalTime: time, scale: 1.3 });
      } else if (i === 1) {
        drawStickmanHD(ctx, C[0], cx - 40, gy, 1, 'idle', time, 0, { globalTime: time, scale: 1.1 });
        drawStickmanHD(ctx, enemy, cx + 24, gy, -1, 'idle', time, 0, { globalTime: time, scale: 2.4 });
      } else if (i === 2) {
        drawStickmanHD(ctx, C[0], cx - 44, gy, 1, 'idle', time, 0, { globalTime: time, scale: 1.1 });
        drawStickmanHD(ctx, C[1], cx, gy, 1, 'idle', time + 0.3, 0, { globalTime: time, scale: 1.1 });
        drawStickmanHD(ctx, C[6], cx + 44, gy, -1, 'idle', time + 0.6, 0, { globalTime: time, scale: 1.1 });
      } else {
        // un celular dibujado
        pxRect(ctx, cx - 20, r.y + 30 + bob, 40, 70, '#0c0c12');
        pxRect(ctx, cx - 17, r.y + 36 + bob, 34, 54, '#7fd4ff');
        pxRect(ctx, cx - 12, r.y + 78 + bob, 6, 6, '#ffd84a');
        pxRect(ctx, cx + 6, r.y + 78 + bob, 6, 6, '#c78bff');
        pxText(ctx, '4821', cx, r.y + 52 + bob, '#0c0c12', 'center', 8, null);
      }
      ctx.restore();
      pxText(ctx, m.title, cx, r.y + 134 + bob, on ? '#ffd84a' : m.color, 'center', 16);
      m.lines.forEach((l, k) => pxText(ctx, l, cx, r.y + 160 + k * 12 + bob, '#cfd6ff', 'center', 8, null));
    });
    // el nivel de este dispositivo
    const lv = myLevel();
    const pr = levelProgress();
    const mid = CONFIG.WIDTH / 2;
    pxText(ctx, `ESTE DISPOSITIVO: NIVEL ${lv}`, mid, 332, '#ffd84a', 'center', 8, null);
    pxRect(ctx, mid - 60, 344, 120, 5, '#0c0c12');
    pxRect(ctx, mid - 59, 345, Math.round(118 * pr), 3, '#ffd84a');
    // info de la sala para jugar desde otros dispositivos
    const net = this.game.net;
    if (net.available && net.role === 'host' && net.code) {
      const n = net.online.length;
      const rx = (18 + AD_RECT_SMALL.x - 8) / 2; // a la izquierda de la propaganda
      pxRect(ctx, 18, 280, AD_RECT_SMALL.x - 26, 42, 'rgba(12,12,18,0.85)');
      pxText(ctx, `SALA ${net.code}`, rx, 284, '#ffd84a', 'center', 16, '#7a1a10');
      pxText(ctx, n ? `${n} CONECTADO${n > 1 ? 'S' : ''} · FIESTA o JEFES = todos` : 'Otros: UNIRSE y escribir este codigo', rx, 308, n ? '#5dff9a' : '#cfd6ff', 'center', 8, null);
    }
  }

  // con sala en línea la propaganda va chiquita a la derecha y el código queda a la vista
  hasRoom() {
    const net = this.game.net;
    return !!(net.available && net.role === 'host' && net.code);
  }

  adRect() { return this.hasRoom() ? AD_RECT_SMALL : AD_RECT; }

  // mensajes de la tienda (comprar, te faltan monedas...)
  drawMsg(ctx) {
    if (!this.msg || performance.now() > this.msg.until) return;
    const y = GY + ROWS * (CH + GAP);
    pxRect(ctx, GX, y, W_PANEL(), 38, '#0c0c12');
    pxRect(ctx, GX + 1, y + 1, W_PANEL() - 2, 36, '#2a2410');
    pxText(ctx, this.msg.text, CONFIG.WIDTH / 2, y + 14, this.msg.color, 'center', 8, null);
  }

  drawCharacters(ctx, time) {
    const sel = this.cur;
    const tags = this.padPick ? ['1', '2'] : this.mode === 'party' ? ['P1', this.partyP2 === 'off' ? null : 'P2', this.partyP3 === 'off' ? null : 'P3'] : this.mode === 'boss' && !this.cpu ? ['P1', 'P1', 'P2', 'P2'] : this.mode === 'boss' ? ['1', '2'] : ['P1'];
    const visible = visibleCount();
    CHARACTERS.forEach((ch, i) => {
      if (i >= visible) return; // personaje secreto sin desbloquear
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
      const cv = isOwned(i) ? (this.phase === 'shop' ? this.previewColor(i) : selectedColor(i)) : 0;
      const shown = cv ? { ...ch, colors: recolor(ch.colors, cv) } : ch;
      drawStickmanHD(ctx, shown, r.x + r.w / 2, r.y + r.h - 18 + bob, 1, 'idle', on ? time : 0.4, 0, { globalTime: time, scale: 1.1 });
      ctx.restore();
      pxText(ctx, ch.shortName.toUpperCase(), r.x + r.w / 2, r.y + r.h - 12 + bob, on ? '#ffd84a' : '#ffffff', 'center', 8);
      if (ch.role === 'enemigo') {
        pxRect(ctx, r.x + 2, r.y + 2 + bob, 62, 11, '#b81d1d');
        pxText(ctx, 'ENEMIGO', r.x + 4, r.y + 4 + bob, '#ffffff', 'left', 8, null);
      }
      // secreto que todavía no tenés: no se ve quién es
      if (ch.secret && !isOwned(i)) {
        pxRect(ctx, r.x, r.y + bob, r.w, r.h, '#14101f');
        pxText(ctx, '???', r.x + r.w / 2, r.y + 24 + bob, '#c78bff', 'center', 16);
        pxText(ctx, 'SECRETO', r.x + r.w / 2, r.y + r.h - 12 + bob, '#c78bff', 'center', 8);
        return;
      }
      // candado: hay que comprarlo
      if (!isOwned(i)) {
        pxRect(ctx, r.x, r.y + bob, r.w, r.h - 16, 'rgba(8,8,14,0.55)');
        pxRect(ctx, r.x + r.w / 2 - 6, r.y + 16 + bob, 12, 10, '#ffd84a');
        pxRect(ctx, r.x + r.w / 2 - 4, r.y + 10 + bob, 8, 2, '#ffd84a');
        pxRect(ctx, r.x + r.w / 2 - 4, r.y + 10 + bob, 2, 7, '#ffd84a');
        pxRect(ctx, r.x + r.w / 2 + 2, r.y + 10 + bob, 2, 7, '#ffd84a');
        pxText(ctx, `$${priceOf(i)}`, r.x + r.w / 2, r.y + 30 + bob, '#ffd84a', 'center', 8, null);
      } else if (this.phase === 'shop') {
        const u = upgradesOf(i);
        const tot = u[0] + u[1] + u[2];
        if (tot) { pxRect(ctx, r.x + 2, r.y + 2 + bob, 30, 11, '#1f7a3a'); pxText(ctx, `+${tot}`, r.x + 17, r.y + 4 + bob, '#ffffff', 'center', 8, null); }
      }
      // marcas de los personajes ya elegidos
      for (let k = 0; k < this.step && k < tags.length; k++) {
        if (this.picks[k] !== i || !tags[k]) continue;
        pxRect(ctx, r.x + r.w - 27, r.y + 3 + bob, 24, 12, tags[k] === 'P2' ? '#ff4a3a' : tags[k] === 'P3' ? '#3fd45c' : '#2a7fff');
        pxText(ctx, tags[k], r.x + r.w - 15, r.y + 5 + bob, '#ffffff', 'center', 8, null);
      }
    });

    // panel de información del seleccionado
    const ch = CHARACTERS[sel];
    const y = GY + ROWS * (CH + GAP);
    pxRect(ctx, GX, y, W_PANEL(), 38, '#0c0c12');
    pxRect(ctx, GX + 1, y + 1, W_PANEL() - 2, 36, '#1a1f38');
    if (ch.secret && !isOwned(sel)) {
      pxText(ctx, '??? PERSONAJE SECRETO', GX + 6, y + 4, '#c78bff', 'left', 8);
      pxText(ctx, 'Se consigue escribiendo su codigo en el boton CODIGO del menu', GX + 6, y + 17, '#cfd6ff', 'left', 8, null);
      return;
    }
    pxText(ctx, ch.name.toUpperCase(), GX + 6, y + 4, ch.role !== 'enemigo' ? '#ffffff' : '#ff6a6a', 'left', 8);
    const lines = wrap(`PODERES: ${ch.powers.join(' · ')}`, 73);
    if (this.phase === 'shop') {
      // tienda: precio o mejoras de este personaje
      const owned = isOwned(sel);
      pxText(ctx, owned ? 'TUYO' : `PRECIO $${priceOf(sel)}`, GX + W_PANEL() - 6, y + 4, owned ? '#5dff9a' : '#ffd84a', 'right', 8);
      // nivel de PODER (el precio depende de esto)
      const pw = powerOf(sel);
      const pcol = ['#9aa4c0', '#7fd4ff', '#5dff9a', '#ffd84a', '#ffb02e', '#ff5ad8'][pw];
      const px0 = GX + 250;
      pxText(ctx, 'PODER', px0, y + 4, '#cfd6ff', 'left', 8, null);
      for (let k = 0; k < 6; k++) pxRect(ctx, px0 + 46 + k * 9, y + 4, 7, 7, k <= pw ? pcol : '#2a3050');
      pxText(ctx, POWER_NAMES[pw], px0 + 104, y + 4, pcol, 'left', 8, null);
      const u = upgradesOf(sel);
      UPGRADES.forEach((up, k) => {
        const bx = GX + 6 + k * 200;
        pxText(ctx, `${up.name} +${Math.round(up.per * 100 * u[k])}%`, bx, y + 17, '#cfd6ff', 'left', 8, null);
        for (let q = 0; q < MAX_UPGRADE; q++) pxRect(ctx, bx + 104 + q * 14, y + 18, 11, 7, q < u[k] ? ['#ff6a6a', '#ffb84a', '#7fd4ff'][k] : '#2a2f4a');
      });
      return;
    }
    if (!isOwned(sel) && this.needsOwn()) {
      pxText(ctx, `BLOQUEADO · CUESTA $${priceOf(sel)} · TENES $${coins()} (ELEGIR = COMPRAR)`, GX + 6, y + 15, '#ffd84a', 'left', 8, null);
      return;
    }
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
    let vs = `${p1.shortName.toUpperCase()}  VS  ${p2.shortName.toUpperCase()}${this.cpu && this.mode === 'versus' ? ' (CPU)' : ''}`;
    if (this.mode === 'party') vs = `${p1.shortName} VS ${p2.shortName} VS ${CHARACTERS[this.picks[2]].shortName}`.toUpperCase();
    pxText(ctx, pages > 1 ? `${vs}    PAGINA ${Math.floor(sel / MAPS_PER_PAGE) + 1}/${pages}` : vs, CONFIG.WIDTH / 2, 321, '#cfd6ff', 'center', 8, null);
  }
}

function W_PANEL() {
  return COLS * CW + (COLS - 1) * GAP;
}
