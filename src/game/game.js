import { CONFIG, BASE_WORLD_WIDTH, setWorldWidth, worldWidthFor } from '../config.js';
import { widenStage } from '../stages/wide.js';
import { myLevel, addXp } from './levels.js';
import { applyUpgrades, upgradesOf } from './shop.js';
import { Camera } from '../engine/camera.js';
import { Keyboard } from '../input/keyboard.js';
import { BINDINGS, ALL_GAME_KEYS } from '../input/bindings.js';
import { KeyboardController, CpuController, emptyIntent } from '../input/controllers.js';
import { GamepadInput } from '../input/gamepad.js';
import { CHARACTERS, randomNormalIndex } from '../characters/index.js';
import { buildBosses } from '../characters/boss.js';
import { STAGES } from '../stages/index.js';
import { Fighter } from './fighter.js';
import { Effects } from './effects.js';
import { Stage } from './stage.js';
import { Level } from './level.js';
import { Projectiles } from './projectiles.js';
import { PortalSystem } from '../powers/portals.js';
import { Hud } from './hud.js';
import { SelectScreen } from './select.js';
import { DeviceScreen } from './device.js';
import { MapEditor } from './editor.js';
import { NetRoom, MAX_PLAYERS } from '../net/netroom.js';
import { PadView } from './padview.js';
import { JoinUI } from '../net/joinui.js';
import { CodeUI } from '../input/codeui.js';
import { DrawPad } from '../input/drawpad.js';
import { isTouchDevice } from '../input/touch.js';
import { resolveHits, separateFighters, applyHit } from '../combat/combat.js';
import { drawFighter } from '../render/fighterRenderer.js';
import { atmosphere } from '../render/light.js';
import { pxText } from '../render/pixel.js';
import { drawBunnyCutscene, CUTSCENE_TICKS } from '../render/bunny.js';
import { bunnyStageDef } from '../stages/bunny.js';
import { drawFullAd, openAd, AD_CLOSE, AD_CLOSE_AFTER, AD_EVERY_ROUNDS } from './ad.js';
import { getName, NameUI } from './names.js';
import { COLOR_COUNT, selectedColor } from './shop.js';
import { recolor } from '../render/color.js';
import { LavaWorld, lavaStageDef, LAVA_W, drawForestWall, WALL_HITS, ROCKS, drawCubeAt, activeProj, followChase, setChase, drawFPHands } from './lava.js';

// ¿es un celular o tablet? (pantalla táctil sin mouse, o el navegador dice que es un móvil)
function detectMobile() {
  const ua = navigator.userAgent || '';
  if (/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle/i.test(ua)) return true;
  // iPad nuevo dice ser una Mac, pero tiene pantalla táctil
  if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return true;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const fine = matchMedia('(any-pointer: fine)').matches;
  return coarse && !fine;
}

// La partida. Tiene dos "escenas": 'select' (menú) y 'fight' (la pelea).
export class Game {
  constructor(canvas, assets) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.assets = assets;

    this.keyboard = new Keyboard(ALL_GAME_KEYS);
    this.gamepads = new GamepadInput(this.keyboard);
    this.controllers = [
      new KeyboardController(this.keyboard, BINDINGS.p1),
      new KeyboardController(this.keyboard, BINDINGS.p2),
      new KeyboardController(this.keyboard, BINDINGS.p3), // Jugador 3 (FIESTA)
    ];
    // En FIESTA los mandos son de los últimos jugadores: 1 mando = J3, 2 = J2 y J3, 3 = todos.
    this.gamepads.slotsFor = (n) => {
      if (this.scene === 'fight' && this.matchType === 'party' && n < 3) return n === 1 ? [2] : [1, 2];
      return [0, 1, 2];
    };
    this.cpu = new CpuController();
    this.cpu.isCpu = true;
    // CPUs extra para el modo FIESTA (cada una piensa por su cuenta)
    this.cpu2 = new CpuController();
    this.cpu2.isCpu = true;
    this.cpu3 = new CpuController();
    this.cpu3.isCpu = true;
    this.partyCtrls = []; // FIESTA: el control de cada luchador
    this.net = new NetRoom(this);
    this.padView = new PadView(this);
    this.joinUI = new JoinUI(this);
    this.codeUI = new CodeUI(this);
    this.nameUI = new NameUI(this);
    this.isTouch = false;
    this.hasFocus = true;

    this.camera = new Camera();
    this.effects = new Effects();
    this.net.hookEffects(this.effects); // los efectos también se ven en los celulares de la sala
    this.projectiles = new Projectiles();
    this.portals = new PortalSystem();
    this.hud = new Hud();
    this.select = new SelectScreen(this);
    this.device = new DeviceScreen(this, isTouchDevice());
    this.editor = new MapEditor(this);
    this.usedOnce = new Set(); // poderes de "una vez por partido" ya usados
    this.drawPad = new DrawPad();
    this.drawing = false;
    this.touch = null; // controles táctiles (los conecta main.js)
    this.mode = null;

    this.time = 0;
    this.hitstop = 0;
    this.slowmo = 0;
    this.screenFlash = 0;
    this.paused = false;
    this.debug = false;
    // descubre solo si es un celular/tablet o una computadora (se puede cambiar con ATRAS)
    this.chooseMode(detectMobile() ? 'mobile' : 'pc');
  }

  // 'pc' o 'mobile' (se elige en la primera pantalla)
  chooseMode(mode) {
    this.mode = mode;
    this.isTouch = mode === 'mobile';
    document.body.dataset.mode = mode;
    if (this.isMobile) this.select.cpu = true; // en el celular solo contra la CPU
    this.setScene('select');
  }

  get isMobile() {
    return this.mode === 'mobile';
  }

  // hoja de dibujo del Ninja (pausa la pelea mientras dibujás)
  openDrawPad(onDone) {
    this.drawing = true;
    this.drawPad.open((result) => {
      this.drawing = false;
      onDone(result);
    });
    return true;
  }

  setScene(scene) {
    this.scene = scene;
    document.body.dataset.scene = scene; // el CSS oculta los botones táctiles en el menú
  }

  // ---- empezar una pelea con lo elegido en el menú
  // def = definición del escenario (uno del juego o uno creado en el editor)
  startMatch(p1, p2, def, cpu) {
    if (typeof def === 'number') def = STAGES[def];
    this.practice = false;
    setWorldWidth(BASE_WORLD_WIDTH);
    // si hay un celular conectado, juega como Jugador 2 con el personaje que eligió
    const first = this.net.online[0];
    if (first && first.pick !== null) p2 = first.pick;
    this.matchType = 'versus';
    this.reserve = null;
    this.reserves = [null, null];
    this.fighters = [];
    this.charIndex = [p1, p2];
    this.cpuEnabled = !!cpu || this.isMobile;
    this.usedOnce = new Set();
    const img = def === STAGES[0] ? this.assets.getImage('background') : null;
    this.stage = new Stage(def, img);
    this.level = new Level(def.geometry);
    this.fighters = [this.createFighter(0), this.createFighter(1)];
    if (first) this.fighters[1].netToken = first.token;
    this.applyAllUpgrades();
    if (this.touch) this.touch.setFighter(this.fighters[0].def);
    this.wins = [0, 0];
    this.round = 1;
    this.paused = false;
    this.hud.helpUntil = this.isTouch ? 0 : this.time + 8; // la ayuda se ve 8 segundos al empezar
    this.setScene('fight');
    this.startRound();
  }

  // MODO JEFE: 1 jugador con 2 personajes (cuando muere uno, entra el otro)
  // o 2 jugadores juntos contra el JEFE.
  // picks: [p1, p1Reserva] o [p1, p1Reserva, p2, p2Reserva]
  startBoss(picks, def, twoPlayers, bossCount = 5) {
    if (typeof def === 'number') def = STAGES[def];
    this.practice = false;
    twoPlayers = twoPlayers && !this.isMobile;
    const img = def === STAGES[0] ? this.assets.getImage('background') : null;
    this.matchType = 'boss';
    this.twoPlayers = twoPlayers;
    this.cpuEnabled = !twoPlayers;
    this.usedOnce = new Set();
    // celulares de la sala: cada uno con los 2 personajes que eligió (el 2do es su reserva)
    const online = this.net.online.slice(0, MAX_PLAYERS - (twoPlayers ? 2 : 1));
    const totalPlayers = (twoPlayers ? 2 : 1) + online.length;
    setWorldWidth(worldWidthFor(totalPlayers + 1));
    def = widenStage(def);
    this.stage = new Stage(def, img);
    this.level = new Level(def.geometry);
    const W = CONFIG.WORLD_WIDTH;
    const mid = W / 2;
    const make = (charDef, controller, x, facing, slot, team, num) => {
      const f = new Fighter({ character: charDef, sheet: this.assets.getSheet(charDef.id), controller, x, facing, slot, team });
      f.playerNum = num;
      return f;
    };
    // los jugadores arrancan a la izquierda, repartidos; el jefe a la derecha
    const left = Math.max(60, mid - 170 - (totalPlayers - 1) * 40);
    const posFor = (k) => Math.min(mid - 60, left + k * Math.min(70, (mid - 60 - left) / Math.max(1, totalPlayers - 1)));
    const p1 = make(CHARACTERS[picks[0]], this.controllers[0], posFor(0), 1, 0, 0, 1);
    // jefes seguidos (de 5 a 30); la vida del jefe depende de cuántos juegan
    this.bossDefs = buildBosses(totalPlayers, bossCount);
    this.bossIndex = 0;
    this.makeBossFighter = (bdef) => make(bdef, this.cpu, Math.min(W - 80, mid + 170 + (totalPlayers - 1) * 20), -1, 99, 1, 0);
    const boss = this.makeBossFighter(this.bossDefs[0]);
    // cada jugador de esta compu tiene un personaje de reserva que entra cuando cae el primero
    this.reserves = [make(CHARACTERS[picks[1]], this.controllers[0], posFor(0), 1, 0, 0, 1), null];
    const players = [p1];
    const used = new Set([1]);
    if (twoPlayers) {
      players.push(make(CHARACTERS[picks[2]], this.controllerFor(1), posFor(1), 1, 1, 0, 2));
      this.reserves[1] = make(CHARACTERS[picks[3]], this.controllerFor(1), posFor(1), 1, 1, 0, 2);
      used.add(2);
    }
    this.net.slotOf = {};
    for (const pl of online) {
      // si el número que pidió está ocupado, le toca el siguiente libre
      let num = Number.isInteger(pl.num) && pl.num >= 2 && pl.num <= MAX_PLAYERS && !used.has(pl.num) ? pl.num : 0;
      for (let k = 2; !num; k++) if (!used.has(k)) num = k;
      used.add(num);
      const slot = players.length;
      this.net.slotOf[pl.token] = slot;
      const ch = CHARACTERS[pl.pick !== null ? pl.pick : randomNormalIndex()];
      const rf = make(ch, pl.ctrl, posFor(slot), 1, slot, 0, num);
      rf.netToken = pl.token;
      players.push(rf);
      // su 2do personaje (el que eligió en el celular) entra cuando cae el primero
      const ch2 = CHARACTERS[pl.pick2 !== null && pl.pick2 !== undefined ? pl.pick2 : randomNormalIndex()];
      const r2 = make(ch2, pl.ctrl, posFor(slot), 1, slot, 0, num);
      r2.netToken = pl.token;
      this.reserves[slot] = r2;
    }
    this.fighters = [...players, boss];
    this.reserve = this.reserves[0]; // (compatibilidad con el HUD)
    this.boss = boss;
    this.applyAllUpgrades();
    if (this.touch) this.touch.setFighter(p1.def);
    this.wins = [0, 0];
    this.round = 1;
    this.paused = false;
    this.hud.helpUntil = this.isTouch ? 0 : this.time + 8;
    this.setScene('fight');
    this.startRound();
    this.roundIntroText = '¡DERROTA AL JEFE!';
  }

  // SEGUNDA FORMA del jefe: más grande, más oscuro, más rápido y más fuerte
  transformBoss(b) {
    b.phase2 = true;
    b.def = { ...b.def, colors: b.def.colors2 || b.def.colors, renderScale: (b.def.renderScale || 2.25) * 1.12 };
    b.baseStats = { ...b.baseStats, walkSpeed: b.baseStats.walkSpeed * 1.2, strength: (b.baseStats.strength || 1) * 1.2, dashSpeed: b.baseStats.dashSpeed * 1.15 };
    b.stats = { ...b.stats, walkSpeed: b.baseStats.walkSpeed, strength: b.baseStats.strength, dashSpeed: b.baseStats.dashSpeed };
    b.invuln = 70;
    b.move = null;
    b.setState('idle');
    const c = b.center;
    this.effects.explosion(c.x, c.y, 60);
    this.effects.text(c.x, c.y - 100, '¡SEGUNDA FORMA!', '#ff2a3a');
    this.impact = { x: c.x, y: c.y, ticks: 8 };
    this.camera.addShake(9);
    this.screenFlash = 5;
    this.hitstop = 20;
  }

  // 1 jugador: entra el segundo personaje cuando el primero cae
  swapInReserve(index) {
    const old = this.fighters[index];
    const r = this.reserves[old.slot];
    this.reserves[old.slot] = null;
    this.reserve = this.reserves[0];
    r.x = Math.max(60, Math.min(CONFIG.WORLD_WIDTH - 60, old.x));
    r.y = 120;
    r.onGround = false;
    r.facing = old.facing;
    r.invuln = 60;
    this.fighters[index] = r;
    old.benched = true;
    this.benched = old;
    if (this.touch && r.slot === 0) this.touch.setFighter(r.def);
    this.effects.explosion(r.x, r.y, 20);
    this.effects.text(r.x, r.y - 40, `¡ENTRA ${r.def.shortName.toUpperCase()}!`, '#ffd84a');
    this.camera.addShake(4);
  }

  // quién controla a cada jugador: celular conectado > teclado > CPU
  controllerFor(slot) {
    if (this.matchType === 'party') return this.partyCtrls[slot] || this.cpu3;
    const remote = this.matchType === 'versus' ? this.net.remoteFor(slot) : null;
    if (remote) return remote;
    if (slot === 0) return this.controllers[0];
    if (this.matchType === 'boss') return this.controllers[slot];
    return this.cpuEnabled ? this.cpu : this.controllers[1];
  }

  // un celular se conectó o se fue: actualiza los controles de los luchadores
  refreshControllers() {
    const all = [...(this.fighters || []), ...((this.reserves || []).filter(Boolean))];
    if (this.matchType === 'party' || this.practice) return; // en FIESTA (y en la prueba) cada luchador ya tiene su control fijo
    for (const f of all) {
      if (f.def.boss || f.slot === 0) continue;
      if (this.matchType === 'boss' && f.slot > 1) continue; // celulares: control fijo
      if (this.matchType === 'boss' && !this.twoPlayers) continue;
      f.controller = this.controllerFor(f.slot);
    }
  }

  // MODO FIESTA: todos contra todos, de 2 a 20 luchadores.
  // En la compu: J1 (teclado), J2 y J3 (teclado/mando o CPU, opcionales);
  // después, cada celular conectado a la sala con el personaje que eligió ahí.
  startParty(picks, def) {
    if (typeof def === 'number') def = STAGES[def];
    this.practice = false;
    const sel = this.select;
    const cpu = () => { const c = new CpuController(); c.isCpu = true; return c; };
    // número de jugador de cada uno (J1 = esta compu; los celulares eligen su número al unirse)
    const used = new Set();
    const takeNum = (want) => {
      let n = Number.isInteger(want) && want >= 1 && want <= MAX_PLAYERS && !used.has(want) ? want : 0;
      for (let k = 2; !n && k <= 99; k++) if (!used.has(k)) n = k;
      used.add(n);
      return n;
    };
    const entries = [{ pick: picks[0], ctrl: this.controllers[0], num: takeNum(1) }];
    [sel.partyP2, sel.partyP3].forEach((mode, k) => {
      if (mode === 'off') return;
      const human = mode === 'player' && !(k === 0 && this.isMobile);
      entries.push({ pick: picks[k + 1], ctrl: human ? this.controllers[k + 1] : cpu(), num: takeNum(k + 2) });
    });
    this.net.slotOf = {};
    for (const pl of this.net.online) {
      if (entries.length >= MAX_PLAYERS) break;
      this.net.slotOf[pl.token] = entries.length;
      const pick = pl.pick !== null ? pl.pick : randomNormalIndex();
      entries.push({ pick, ctrl: pl.ctrl, num: takeNum(pl.num), token: pl.token });
    }
    if (entries.length < 2) entries.push({ pick: picks[1] ?? 1, ctrl: cpu(), num: takeNum(2) }); // nunca solo
    const n = entries.length;
    const img = def === STAGES[0] ? this.assets.getImage('background') : null;
    setWorldWidth(worldWidthFor(n));
    def = widenStage(def);
    this.matchType = 'party';
    this.reserve = null;
    this.reserves = [null, null];
    this.usedOnce = new Set();
    this.stage = new Stage(def, img);
    this.level = new Level(def.geometry);
    const W = CONFIG.WORLD_WIDTH;
    const spacing = Math.min(190, (W - 180) / Math.max(1, n - 1));
    this.partyCtrls = entries.map((e) => e.ctrl);
    this.fighters = entries.map((e, slot) => {
      const x = W / 2 + (slot - (n - 1) / 2) * spacing;
      const character = CHARACTERS[e.pick] || CHARACTERS[0];
      const f = new Fighter({
        character, sheet: this.assets.getSheet(character.id),
        controller: e.ctrl, x, facing: x < W / 2 ? 1 : -1, slot, team: slot,
      });
      f.playerNum = e.num;
      f.netToken = e.token || null;
      return f;
    });
    this.applyAllUpgrades();
    if (this.touch) this.touch.setFighter(this.fighters[0].def);
    this.wins = new Array(n).fill(0);
    this.round = 1;
    this.paused = false;
    this.hud.helpUntil = this.isTouch ? 0 : this.time + 8;
    this.setScene('fight');
    this.startRound();
  }

  // a quién sigue la cámara de ESTA pantalla: en FIESTA, a los que juegan en esta compu
  cameraTargets() {
    const fs = this.fighters;
    if (this.lava) {
      const pl = this.lava.players;
      const mine = pl.filter((f) => !f.controller.isRemote && !f.isKO);
      if (mine.length) return mine;
      const alive = pl.filter((f) => !f.isKO);
      return alive.length ? alive : pl;
    }
    if (this.matchType === 'boss') {
      // con celulares conectados, la compu sigue a sus jugadores y al jefe
      if (!fs.some((f) => f.controller.isRemote)) return fs;
      const mine = fs.filter((f) => !f.def.boss && !f.controller.isRemote && !f.isKO);
      return mine.length ? [...mine, this.boss] : fs.filter((f) => !f.isKO);
    }
    if (this.matchType !== 'party') return fs;
    const local = fs.filter((f) => !f.controller.isRemote && !f.controller.isCpu);
    const alive = local.filter((f) => !f.isKO);
    if (alive.length) return alive;
    if (local.length && this.roundState !== 'fight') return local;
    const others = fs.filter((f) => !f.isKO);
    return others.length ? others : fs;
  }

  // ---- MODO PRUEBA: probar cualquier personaje (aunque no lo tengas) contra un muñeco quieto.
  // No se gana dinero ni experiencia.
  startPractice(charIndex) {
    this.startMatch(charIndex, 0, STAGES[0], true);
    this.practice = true;
    const base = CHARACTERS[0];
    const dummyDef = {
      ...base, id: 'muneco', name: 'Muñeco de prueba', shortName: 'MUÑECO', accessories: [],
      colors: { ...base.colors, body: '#c8a870', bodyBack: '#a0844c', accent: '#8a6a3a', accent2: '#e8d8a8' },
      stats: { ...base.stats, maxHealth: 150 },
    };
    const still = { isCpu: true, getIntent: () => emptyIntent() }; // no se mueve ni ataca
    const mid = CONFIG.WORLD_WIDTH / 2;
    this.fighters[1] = new Fighter({ character: dummyDef, sheet: null, controller: still, x: mid + 90, facing: -1, slot: 1 });
    this.startRound();
  }

  // ---- TIENDA: mejoras compradas (las de esta compu para sus jugadores; las de cada celular para el suyo)
  applyAllUpgrades() {
    const all = [...this.fighters, ...((this.reserves || []).filter(Boolean))];
    for (const f of all) {
      if (f.def.boss) continue;
      const i = CHARACTERS.indexOf(f.def);
      if (i < 0) continue;
      if (f.netToken) {
        const pl = this.net.players.get(f.netToken);
        if (!pl || !pl.up) continue;
        const k = i === pl.pick ? 0 : i === pl.pick2 ? 1 : -1;
        if (k >= 0) applyUpgrades(f, pl.up[k]);
      } else if (this.controllers.includes(f.controller)) applyUpgrades(f, upgradesOf(i));
    }
    this.applyColors(all);
  }

  // COLORES: el que compraste en la tienda; y si dos usan el mismo personaje
  // con el mismo color, al otro le toca un color distinto (gratis)
  applyColors(all) {
    const used = new Set();
    for (const f of all) {
      if (f.def.boss || f.colorDone) continue;
      const i = CHARACTERS.indexOf(f.def);
      if (i < 0) continue;
      let v = 0;
      if (f.netToken) {
        const pl = this.net.players.get(f.netToken);
        const k = pl ? (i === pl.pick ? 0 : i === pl.pick2 ? 1 : -1) : -1;
        if (pl && pl.col && k >= 0) v = Math.max(0, Math.min(COLOR_COUNT - 1, pl.col[k] | 0));
      } else if (f.controller === this.controllers[0]) v = selectedColor(i);
      // (el personaje de reserva no cuenta como repetido de su propio dueño)
      const key = (c) => `${f.def.id}:${c}`;
      for (let tries = 0; tries < COLOR_COUNT && used.has(key(v)); tries++) v = (v + 1) % COLOR_COUNT;
      used.add(key(v));
      f.colorDone = true;
      f.colorVariant = v;
      if (v) f.def = { ...f.def, colors: recolor(f.def.colors, v) };
    }
  }

  // ---- NIVELES: el nivel de cada luchador (J1 = esta compu; celulares = el suyo)
  levelOf(f) {
    if (f.def.boss) return 0;
    if (f.netToken) { const pl = this.net.players.get(f.netToken); return pl ? pl.lv : 0; }
    return f.controller === this.controllers[0] ? myLevel() : 0;
  }

  // nombre del jugador (el de esta compu, o el que puso cada celular)
  nameOf(f) {
    if (f.def.boss || f.def.zombie) return null;
    if (f.netToken) { const pl = this.net.players.get(f.netToken); return (pl && pl.name) || null; }
    return f.controller === this.controllers[0] ? getName() || null : null;
  }

  // experiencia para un luchador: J1 la guarda acá; a los celulares se la manda la sala
  giveXp(f, n) {
    if (!f || f.def.boss || this.practice) return; // en MODO PRUEBA no se gana nada
    if (f.netToken) {
      this.net.xpEarned[f.netToken] = (this.net.xpEarned[f.netToken] || 0) + n;
    } else if (f.controller === this.controllers[0]) {
      const up = addXp(n);
      this.effects.text(f.center.x, f.center.y - 56, `+$${n}`, '#5dff9a'); // también ganás monedas
      if (up) {
        this.effects.text(f.center.x, f.center.y - 70, `¡NIVEL ${up}!`, '#ffd84a');
        this.levelUpUntil = this.time + 3;
        this.levelUpTo = up;
      }
    }
  }

  openJoin() {
    this.joinUI.open();
  }

  createFighter(slot) {
    const character = CHARACTERS[this.charIndex[slot]];
    const controller = this.controllerFor(slot);
    const mid = CONFIG.WORLD_WIDTH / 2;
    return new Fighter({
      character,
      sheet: this.assets.getSheet(character.id),
      controller,
      x: slot === 0 ? mid - 90 : mid + 90,
      facing: slot === 0 ? 1 : -1,
      slot,
    });
  }

  // ---- EUTANASIO: animación de la zanahoria dorada y después el CONEJO GIGANTE
  startBunny(f) {
    if (this.cutscene || f.giant) return;
    f.bunnyUsed = true;
    this.cutscene = { f, t: 0 };
  }

  makeGiantBunny(f) {
    if (!this.preBunny) this.preBunny = { stage: this.stage, level: this.level, ww: CONFIG.WORLD_WIDTH };
    const oldW = CONFIG.WORLD_WIDTH;
    const newW = Math.min(3000, Math.round(oldW * 1.6));
    setWorldWidth(newW);
    const def = bunnyStageDef();
    this.stage = new Stage(def);
    this.level = new Level(def.geometry);
    this.level.dynamic = [];
    this.projectiles.clear();
    this.portals.clearAll();
    const k = newW / oldW;
    for (const x of this.fighters) { x.x = Math.max(CONFIG.STAGE_LEFT + 20, Math.min(CONFIG.STAGE_RIGHT - 20, x.x * k)); x.y = CONFIG.GROUND_Y; x.vy = 0; }
    f.normalDef = f.def;
    f.normalBase = f.baseStats;
    f.giant = true;
    f.def = { ...f.def, body: { w: 64, h: 120 }, renderScale: 4.5, nameTag: null };
    f.baseStats = { ...f.baseStats, walkSpeed: 150, strength: (f.baseStats.strength || 1) * 1.6, damageTaken: 0.5, jumpVelocity: 420, airJumps: 0, weight: 4 };
    f.stats = { ...f.stats, ...f.baseStats, maxHealth: f.stats.maxHealth };
    f.health = Math.min(f.stats.maxHealth, f.health + 40);
    f.move = null;
    f.setState('idle');
    f.invuln = 60;
    const c = f.center;
    this.effects.explosion(c.x, c.y, 80);
    this.effects.text(c.x, c.y - 140, '¡EUTANASIO GIGANTE!', '#ff3a2a');
    this.camera.addShake(12);
    this.screenFlash = 6;
    this.camera.snap(this.cameraTargets());
  }

  // vuelve todo a la normal (nueva ronda / nueva pelea)
  undoBunny() {
    this.cutscene = null;
    for (const f of this.fighters) {
      if (f.giant) { f.def = f.normalDef; f.baseStats = f.normalBase; f.giant = false; }
      f.bunnyUsed = false;
    }
    // (si ya se armó otro escenario para una pelea nueva, no se toca)
    if (this.preBunny && this.stage && this.stage.def.bunny) {
      setWorldWidth(this.preBunny.ww);
      this.stage = this.preBunny.stage;
      this.level = this.preBunny.level;
    }
    this.preBunny = null;
  }

  // el conejo gigante aplasta a los que pisa al caminar
  bunnyStomps() {
    for (const g of this.fighters) {
      if (!g.giant || g.isKO) continue;
      const moving = Math.abs(g.vx) > 30;
      if (moving && g.onGround && Math.floor(this.time * 60) % 20 === 0) {
        this.effects.dust(g.x - g.facing * 30, CONFIG.GROUND_Y, 8, -g.facing);
        this.camera.addShake(2);
      }
      const gb = g.hurtbox;
      for (const t of this.fighters) {
        if (t === g || t.team === g.team || t.isKO || t.stompCd > 0 || t.def.immortal) continue;
        const tb = t.hurtbox;
        if (!(tb.x < gb.x + gb.w + 6 && tb.x + tb.w > gb.x - 6 && tb.y < gb.y + gb.h && tb.y + tb.h > gb.y)) continue;
        if (!moving && g.onGround && !(g.vy > 0)) continue;
        t.stompCd = 50;
        const dir = t.x >= g.x ? 1 : -1;
        if (applyHit(g, t, { damage: 8, knockback: { x: 60, y: 0 }, hitstun: 30, hitstop: 4, shake: 6 }, this, t.x, CONFIG.GROUND_Y - 10, dir)) {
          t.squashed = Math.max(t.squashed, t.def.boss ? 120 : 240);
          this.effects.groundSlam(t.x, CONFIG.GROUND_Y);
          this.effects.text(t.x, CONFIG.GROUND_Y - 40, '¡PLAF!', '#ffd8e8');
        }
      }
    }
  }

  startRound() {
    this.undoBunny();
    // el muro secreto del bosque (se arma de nuevo cada ronda)
    const base = this.stage && this.stage.def && (this.stage.def.baseDef || this.stage.def);
    this.wall = base === STAGES[0] && !this.lava ? { hits: 0, broken: false, token: {} } : null;
    this.fightTicks = 0;
    this.roundIntroText = null;
    this.fighters.forEach((f) => f.reset());
    this.level.dynamic = [];
    this.projectiles.clear();
    this.portals.clearAll();
    this.effects.clear();
    this.camera.snap(this.cameraTargets());
    this.hitstop = 0;
    this.slowmo = 0;
    this.roundState = 'intro';
    this.roundTimer = CONFIG.ROUND_INTRO_TICKS;
    for (const f of this.fighters) f.taunt = CONFIG.ROUND_INTRO_TICKS - 10; // cada uno hace su animación al empezar
  }

  backToMenu() {
    this.paused = false;
    this.lava = null;
    this.wall = null;
    this.undoBunny();
    setWorldWidth(BASE_WORLD_WIDTH);
    this.net.slotOf = {};
    this.select.step = 0;
    this.select.phase = this.practice ? 'shop' : 'mode'; // de la prueba se vuelve a la tienda
    this.practice = false;
    this.setScene('select');
  }

  // la parte 3D del mundo de lava: se camina adelante / atrás
  get depth3D() { return !!(this.lava && this.lava.k > 0.5); }

  get inputLocked() {
    if (this.lava) return this.lava.locked;
    return this.roundState === 'intro';
  }

  handleFightKeys() {
    const kb = this.keyboard;
    const g = BINDINGS.global;
    if (kb.wasPressed(g.menu)) return this.backToMenu();
    if (kb.wasPressed(g.pause)) this.paused = !this.paused;
    if (kb.wasPressed(g.hitboxes)) this.debug = !this.debug;
    if (kb.wasPressed(g.help)) {
      const visible = this.time < this.hud.helpUntil;
      this.hud.helpUntil = visible ? 0 : Infinity;
    }
    if (kb.wasPressed(g.toggleCpu) && !this.isMobile && this.matchType === 'versus') {
      this.cpuEnabled = !this.cpuEnabled;
      this.fighters[1].controller = this.cpuEnabled ? this.cpu : this.controllers[1];
    }
  }

  // clic / toque sobre el canvas (coordenadas internas)
  openEditor(map) {
    this.editor.open(map);
    this.setScene('editor');
  }

  // clic / toque sobre el canvas (coordenadas internas). type: 'down' | 'move' | 'up'
  onPointer(x, y, type = 'down') {
    if (this.adShow) {
      if (type !== 'down') return;
      const c = AD_CLOSE;
      const onX = x >= c.x - 6 && x <= c.x + c.w + 6 && y >= c.y - 6 && y <= c.y + c.h + 6;
      if (onX) { if (this.adShow.t >= AD_CLOSE_AFTER) this.adShow = null; }
      else openAd();
      return;
    }
    if (this.scene === 'editor') return this.editor.onPointer(x, y, type);
    if (type !== 'down') return;
    if (this.scene === 'fight' && this.lava && this.lava.onPointer(x, y)) return;
    if (this.scene === 'select') this.select.onPointer(x, y);
    else if (this.scene === 'pad') this.padView.onPointer(x, y);
    else if (this.scene === 'device') this.device.onPointer(x, y);
  }

  update(dt) {
    this.gamepads.poll();
    this.time += dt;
    this.net.update();
    // propaganda abierta: todo espera hasta que se cierre con la X
    if (document.body.dataset.ad !== (this.adShow ? '1' : '')) document.body.dataset.ad = this.adShow ? '1' : '';
    if (this.adShow) {
      this.adShow.t += dt;
      if (this.adShow.t >= AD_CLOSE_AFTER && this.keyboard.wasPressed(BINDINGS.global.menu)) this.adShow = null;
      this.keyboard.endTick();
      for (const p of this.net.players.values()) p.ctrl.endTick();
      return;
    }
    if (this.scene === 'pad') {
      if (this.keyboard.wasPressed(BINDINGS.global.menu)) this.leavePad();
    } else if (this.scene === 'device') this.device.update();
    else if (this.scene === 'editor') this.editor.update();
    else if (this.scene === 'select') this.select.update();
    else if (!this.drawing) {
      this.handleFightKeys();
      if (this.scene === 'fight' && !this.paused) this.step(dt);
    }
    this.keyboard.endTick();
    for (const p of this.net.players.values()) p.ctrl.endTick();
  }

  // este dispositivo se convierte en control de otra compu
  async joinRoom(code) {
    const err = await this.net.joinAsPad(code);
    if (!err) this.select.startPadPick(); // cada uno elige su personaje en su celular
    return err;
  }

  // volver a elegir personaje estando en una sala
  changePadPick() {
    this.select.startPadPick();
  }

  leavePad() {
    setWorldWidth(BASE_WORLD_WIDTH);
    this.net.host();
    this.select.phase = 'mode';
    this.select.padPick = false;
    this.setScene('select');
  }

  step(dt) {
    if (this.screenFlash > 0) this.screenFlash--;
    if (this.impact && this.impact.ticks > 0) this.impact.ticks--;
    // animación de Eutanasio: todo se queda quieto mientras se come la zanahoria dorada
    if (this.cutscene) {
      if (++this.cutscene.t >= CUTSCENE_TICKS) {
        const f = this.cutscene.f;
        this.cutscene = null;
        if (this.fighters.includes(f) && !f.isKO) this.makeGiantBunny(f);
      }
      return;
    }
    if (this.roundState === 'fight') this.fightTicks = (this.fightTicks || 0) + 1;
    this.camera.update(this.cameraTargets());

    // "hitstop": congelamos a los luchadores unos frames al impactar,
    // pero guardamos los botones apretados para que los combos no se pierdan.
    if (this.hitstop > 0) {
      this.hitstop--;
      for (const f of this.fighters) {
        const i = f.controller.getIntent(f, this);
        if (i.attackPressed && f.move && f.move.next) f.comboQueued = true;
      }
      return;
    }
    // cámara lenta (en el K.O.): la acción avanza 1 de cada 3 ticks
    if (this.slowmo > 0) {
      this.slowmo--;
      if (this.slowmo % 3) return;
    }

    this.level.update();
    if (Math.floor(this.time * 60) % 30 === 0) for (const f of this.fighters) { f.level = this.levelOf(f); f.playerName = this.nameOf(f); }
    for (const f of this.fighters) f.update(dt, this);
    separateFighters(this.fighters);
    this.limitSeparation();
    for (const f of this.fighters) f.depenetrate(this);
    this.portals.update(this);
    this.tick = (this.tick || 0) + 1;
    resolveHits(this.fighters, this, this.lava ? this.lava.targets() : null);
    if (this.wall) this.updateWall();
    if (this.lava) this.lava.update();
    this.bunnyStomps();
    this.projectiles.update(dt, this);
    this.effects.update(dt);
    this.updateRound();
  }

  // que ambos luchadores entren siempre en la cámara
  limitSeparation() {
    // en FIESTA solo se juntan los que juegan en esta misma pantalla
    const pool = this.matchType === 'versus' && !this.lava ? this.fighters : this.cameraTargets();
    const alive = pool.filter((f) => !f.isKO);
    if (alive.length < 2) return;
    let a = alive[0];
    let b = alive[0];
    for (const f of alive) { if (f.x < a.x) a = f; if (f.x > b.x) b = f; }
    const excess = b.x - a.x - CONFIG.MAX_SEPARATION;
    if (excess > 0) {
      a.x += excess / 2;
      b.x -= excess / 2;
    }
  }

  // FIESTA: gana la ronda el último que queda en pie
  updatePartyRound() {
    if (this.roundState === 'intro') {
      if (--this.roundTimer <= 0) this.roundState = 'fight';
    } else if (this.roundState === 'fight') {
      const alive = this.fighters.filter((f) => !f.isKO);
      if (alive.length <= 1) {
        if (alive[0]) this.wins[alive[0].slot]++;
        // experiencia: 10 por jugar la ronda, 40 al ganador (100 si gana la pelea)
        for (const f of this.fighters) this.giveXp(f, 10);
        if (alive[0]) this.giveXp(alive[0], this.wins[alive[0].slot] >= CONFIG.ROUNDS_TO_WIN ? 100 : 40);
        this.roundState = 'ko';
        this.roundTimer = CONFIG.ROUND_RESET_TICKS;
        this.hitstop = 14;
        this.slowmo = 60;
        this.screenFlash = 4;
        this.camera.addShake(8);
      }
    } else if (this.roundState === 'ko' && --this.roundTimer <= 0) {
      if (this.wins.some((w) => w >= CONFIG.ROUNDS_TO_WIN) && !this.practice) this.backToMenu();
      else {
        this.round++;
        this.startRound();
      }
    }
  }

  updateBossRound() {
    if (this.roundState === 'intro') {
      if (--this.roundTimer <= 0) this.roundState = 'fight';
      return;
    }
    // entre jefe y jefe: pausa corta y aparece el siguiente
    if (this.roundState === 'next') {
      if (--this.roundTimer > 0) return;
      this.bossIndex++;
      const i = this.fighters.indexOf(this.boss);
      const nb = this.makeBossFighter(this.bossDefs[this.bossIndex]);
      nb.reset();
      this.fighters[i] = nb;
      this.boss = nb;
      this.projectiles.clear();
      this.portals.clearAll();
      this.level.dynamic = [];
      for (const f of this.fighters) {
        if (f === nb || f.isKO) continue;
        f.health = Math.min(f.stats.maxHealth, f.health + 30); // premio: recupera vida
        f.energy = 100;
      }
      this.effects.explosion(nb.center.x, nb.center.y, 40);
      this.roundState = 'intro';
      this.roundTimer = CONFIG.ROUND_INTRO_TICKS;
      return;
    }
    if (this.roundState === 'fight') {
      // a la mitad de la vida, el jefe CAMBIA DE FORMA
      const b = this.boss;
      if (!b.phase2 && !b.isKO && b.health <= b.stats.maxHealth / 2) this.transformBoss(b);
      if (this.boss.isKO) for (const f of this.fighters) if (f !== this.boss) this.giveXp(f, 15 + this.bossIndex * 3);
      if (this.boss.isKO && this.bossIndex < this.bossDefs.length - 1) {
        this.roundState = 'next';
        this.roundTimer = 170;
        this.hitstop = 12;
        this.slowmo = 50;
        this.screenFlash = 5;
        const c = this.boss.center;
        this.effects.explosion(c.x, c.y, 60);
        this.impact = { x: c.x, y: c.y, ticks: 6 };
        return;
      }
      if (this.boss.isKO) {
        for (const f of this.fighters) if (f !== this.boss) this.giveXp(f, 50 + this.bossDefs.length * 5);
        this.roundState = 'win';
        this.roundTimer = 260;
        this.hitstop = 16;
        this.slowmo = 90;
        this.screenFlash = 6;
        this.camera.addShake(10);
        const c = this.boss.center;
        this.effects.explosion(c.x, c.y, 70);
        this.impact = { x: c.x, y: c.y, ticks: 8 };
        return;
      }
      for (const f of this.fighters) {
        if (f === this.boss || !f.isKO || f.koHandled) continue;
        f.koHandled = true;
        this.effects.explosion(f.center.x, f.center.y, 30);
        if (this.reserves[f.slot]) f.swapTimer = 90; // en 1.5 s entra su reserva
      }
      this.fighters.forEach((f, i) => {
        if (f.swapTimer > 0 && --f.swapTimer === 0) this.swapInReserve(i);
      });
      const nowPlayers = this.fighters.filter((f) => f !== this.boss); // (puede haber entrado la reserva)
      const pending = nowPlayers.some((f) => f.swapTimer > 0);
      if (nowPlayers.every((f) => f.isKO) && !pending) {
        this.roundState = 'lose';
        this.roundTimer = 260;
        this.slowmo = 60;
      }
      return;
    }
    if (--this.roundTimer <= 0) this.backToMenu();
  }

  updateRound() {
    if (this.lava) return; // en el mundo de lava, el final lo maneja lava.js
    if (this.matchType === 'boss') return this.updateBossRound();
    if (this.matchType === 'party') return this.updatePartyRound();
    if (this.roundState === 'intro') {
      if (--this.roundTimer <= 0) this.roundState = 'fight';
    } else if (this.roundState === 'fight') {
      const loser = this.fighters.find((f) => f.isKO);
      if (loser) {
        const winner = this.fighters.find((f) => f !== loser);
        this.wins[winner.slot]++;
        this.giveXp(winner, 20);
        winner.taunt = CONFIG.ROUND_RESET_TICKS; // festeja con su animación
        if (this.wins[winner.slot] >= CONFIG.ROUNDS_TO_WIN) this.giveXp(winner, 40); // premio por ganar la pelea
        this.roundState = 'ko';
        this.roundTimer = CONFIG.ROUND_RESET_TICKS;
        this.hitstop = 14;
        this.slowmo = 60;
        this.screenFlash = 4;
        this.camera.addShake(8);
        const c = loser.center;
        this.effects.explosion(c.x, c.y, 46);
        this.impact = { x: c.x, y: c.y, ticks: 6 };
      }
    } else if (this.roundState === 'ko' && --this.roundTimer <= 0) {
      // cada 3 rondas de versus: propaganda a pantalla completa
      if (!this.practice) {
        this.versusRounds = (this.versusRounds || 0) + 1;
        if (this.versusRounds % AD_EVERY_ROUNDS === 0) this.adShow = { t: 0 };
      }
      if (this.wins.some((w) => w >= CONFIG.ROUNDS_TO_WIN)) this.backToMenu();
      else {
        this.round++;
        this.startRound();
      }
    }
  }

  render() {
    this.renderScene();
    if (this.adShow) drawFullAd(this.ctx, this.adShow.t, this.time);
  }

  renderScene() {
    const ctx = this.ctx;
    // todo se dibuja en coordenadas del juego (640x360) escaladas a la resolución real
    const res = this.canvas.width / CONFIG.WIDTH;
    ctx.setTransform(res, 0, 0, res, 0, 0);
    ctx.imageSmoothingEnabled = false;
    if (this.scene === 'device') {
      this.device.draw(ctx, this.time);
      return;
    }
    if (this.scene === 'editor') {
      this.editor.draw(ctx, this.time);
      return;
    }
    if (this.scene === 'pad') {
      this.padView.draw(ctx, this.time);
      return;
    }
    if (this.scene === 'select') {
      this.select.draw(ctx, this.time);
      this.drawFocusHint(ctx);
      return;
    }
    const camX = this.camera.viewX;
    // 3D de la lava: la cámara va detrás de tu luchador
    if (this.lava && this.lava.k > 0.5) {
      const me = this.cameraTargets()[0] || this.lava.players[0];
      if (me) this.chase = followChase(this.chase, me, !this.chase);
      this.chaseTarget = me;
      setChase(this.chase || null);
    } else { this.chase = null; setChase(null); }
    ctx.save();
    ctx.translate(this.camera.ox, this.camera.oy);
    this.stage.drawBack(ctx, camX, this.time);

    ctx.save();
    ctx.translate(-camX, 0);
    this.level.drawDynamic(ctx);
    if (this.wall) drawForestWall(ctx, this.wall.hits, this.wall.broken, this.time);
    this.portals.draw(ctx, this.time);
    const order = [...this.fighters].sort((a, b) => (a.state === 'attack') - (b.state === 'attack'));
    if (this.lava && this.lava.k > 0) this.draw3DFighters(ctx, order, camX);
    else for (const f of order) drawFighter(ctx, f, this.time, this);
    if (this.lava && this.lava.players.length > 1 && !(this.lava.k > 0)) this.hud.drawNameTags(ctx, this.lava.players, -1);
    if (this.lava && this.lava.cube && this.lava.cube.holder && !this.chase) {
      const c = this.lava.cube;
      drawCubeAt(ctx, c.x, c.y, this.time);
    }
    if (this.matchType === 'party' && this.fighters.length > 2) this.hud.drawNameTags(ctx, this.fighters, -1);
    if (this.matchType === 'boss' && this.fighters.length > 2) this.hud.drawNameTags(ctx, this.fighters.filter((f) => !f.def.boss), -1);
    this.projectiles.draw(ctx, this.time, this.lava && this.lava.k > 0 ? this.depthXf(camX) : null);
    if (this.lava && this.lava.k > 0) {
      // en 3D cada efecto se ve a la profundidad del luchador más cercano
      const pool = this.fighters;
      const zAt = (x, y) => {
        let best = null;
        let bd = 1e9;
        for (const f of pool) { const d = Math.abs(f.x - x) + Math.abs(f.y - 30 - y); if (d < bd) { bd = d; best = f; } }
        return best ? best.z || 0 : 0;
      };
      this.effects.draw(ctx, this.depthXf(camX), zAt);
    } else this.effects.draw(ctx);
    if (this.debug) this.drawDebug(ctx);
    ctx.restore();

    this.stage.drawFront(ctx, camX, this.time);
    if (this.chase) drawFPHands(ctx, this.chaseTarget, this.chase, this.time);
    ctx.restore();
    // luz ambiente y viñeta (look más realista)
    atmosphere(ctx, CONFIG.WIDTH, CONFIG.HEIGHT, this.stage.def && this.stage.def.tint);

    if (this.screenFlash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${0.12 * this.screenFlash})`;
      ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    }
    if (this.impact && this.impact.ticks > 0) this.drawImpactFrame(ctx, camX);
    this.hud.draw(ctx, this);
    if (this.cutscene) drawBunnyCutscene(ctx, this.cutscene.t, this.cutscene.f.def, this.time);
    if (this.levelUpUntil > this.time) pxText(ctx, `¡SUBISTE A NIVEL ${this.levelUpTo}!`, CONFIG.WIDTH / 2, 96, '#5dff9a', 'center', 16, '#0c3a1c');
    this.drawFocusHint(ctx);
  }

  // ---- MURO SECRETO DEL BOSQUE: 5 golpes y se rompe; el que pasa entra al mundo de lava
  updateWall() {
    const w = this.wall;
    const right = CONFIG.STAGE_RIGHT;
    if (!w.broken) {
      for (const f of this.fighters) {
        const hb = f.getActiveHitbox();
        if (!hb || hb.x + hb.w < right - 2 || f.hitTargets.has(w.token)) continue;
        f.hitTargets.add(w.token);
        w.hits++;
        this.effects.spark(right - 4, hb.y + hb.h / 2, -1, 12, '#d8d0c8');
        this.effects.dust(right - 6, hb.y + hb.h / 2, 6, -1);
        this.camera.addShake(3);
        if (w.hits < WALL_HITS) this.effects.text(right - 30, hb.y - 10, `¡CRACK! ${w.hits}/${WALL_HITS}`, '#ffd84a');
        else {
          w.broken = true;
          this.effects.explosion(right - 10, CONFIG.GROUND_Y - 50, 60);
          for (let i = 0; i < 18; i++) this.effects.particles.push({ x: right - 8, y: CONFIG.GROUND_Y - 30 - Math.random() * 100, vx: -100 - Math.random() * 300, vy: -100 - Math.random() * 300, life: 50, size: 4, color: '#6a6460', gravity: 900 });
          this.effects.text(right - 120, CONFIG.GROUND_Y - 150, '¡SE ROMPIO EL MURO! ¡ENTREN!', '#ff9a2a');
          this.camera.addShake(10);
          this.screenFlash = 4;
        }
      }
      return;
    }
    if (this.roundState !== 'fight' && this.roundState !== 'intro') return;
    if (this.fighters.some((f) => !f.isKO && !f.def.boss && f.hurtbox.x + f.hurtbox.w >= right - 3)) this.enterLava();
  }

  // ---- entrar al MUNDO DE LAVA: todos juntos, en el mismo equipo
  enterLava() {
    const players = this.fighters.filter((f) => !f.def.boss && f.def.id !== 'muneco');
    this.wall = null;
    this.undoBunny();
    setWorldWidth(LAVA_W);
    this.lava = null;
    const lava = new LavaWorld(this, players);
    const def = lavaStageDef(() => (this.lava ? this.lava.cachedView : null));
    this.stage = new Stage(def);
    this.level = new Level(def.geometry);
    this.level.dynamic = [];
    this.projectiles.clear();
    this.portals.clearAll();
    this.effects.clear();
    this.reserves = [];
    this.reserve = null;
    this.boss = null;
    const spots = [];
    for (const r of ROCKS.slice(0, 3)) for (let k = 0; k < Math.max(1, Math.floor(r.w / 28)); k++) spots.push({ x: r.x + 14 + k * 28, y: r.top });
    players.forEach((f, i) => {
      const sp = spots[i % spots.length];
      f.spawnX = sp.x;
      f.spawnFacing = 1;
      f.reset();
      f.team = 0;
      f.y = sp.y - 1;
      f.onGround = false;
      f.health = Math.max(f.health, Math.round(f.stats.maxHealth * 0.6));
      f.invuln = 90;
    });
    this.fighters = [...players];
    this.lava = lava;
    lava.cachedView = lava.view();
    this.roundState = 'fight';
    this.hitstop = 0;
    this.slowmo = 0;
    this.screenFlash = 8;
    this.camera.snap(this.cameraTargets());
  }

  // transforma el dibujo de algo que está en (x, y, z) para que se vea a esa profundidad
  depthXf(camX) {
    const P = activeProj(camX, this.lava.k);
    return (c, x, y, z) => {
      const q = P(x, y, z || 0);
      if (q.behind || (P.chase && q.d < 60)) return false;
      c.translate(q.x + camX, q.y);
      c.scale(q.s, q.s);
      c.translate(-x, -y);
    };
  }

  // en 3D los luchadores tienen volumen: una copia oscura atrás (el costado) y sombra en el piso
  draw3DFighters(ctx, order, camX) {
    const k = this.lava.k;
    const direct = !!this.chase; // primera persona: se dibuja directo (más rápido en el celular)
    if (direct) return this.draw3DList(ctx, ctx, order, camX, k);
    if (!this.layer || this.layer.width !== this.canvas.width || this.layer.height !== this.canvas.height) {
      this.layer = document.createElement('canvas');
      this.layer.width = this.canvas.width;
      this.layer.height = this.canvas.height;
    }
    const L = this.layer.getContext('2d');
    L.setTransform(1, 0, 0, 1, 0, 0);
    L.clearRect(0, 0, this.layer.width, this.layer.height);
    L.setTransform(ctx.getTransform());
    L.imageSmoothingEnabled = false;
    const P = this.draw3DList(ctx, L, order, camX, k);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const res = this.canvas.width / CONFIG.WIDTH;
    ctx.filter = 'brightness(0.35)';
    const d = Math.max(1, Math.round(2.5 * k * res));
    if (!P.chase) for (let i = 2; i >= 1; i--) ctx.drawImage(this.layer, Math.round((d * i) / 2), -Math.round((d * i) / 2));
    ctx.filter = 'none';
    ctx.drawImage(this.layer, 0, 0);
    ctx.restore();
  }

  // sombras en ctx y luchadores en L (de atrás para adelante)
  draw3DList(ctx, L, order, camX, k) {
    const P = activeProj(camX, k);
    const xf = this.depthXf(camX);
    // de atrás para adelante
    const byDepth = P.chase
      ? [...order].sort((a, b) => P.depth(b.x, b.z) - P.depth(a.x, a.z))
      : [...order].sort((a, b) => (b.z || 0) - (a.z || 0));
    // sombras en el piso / en la roca
    for (const f of byDepth) {
      if (f.invisible > 0) continue;
      const solid = this.level.solids.filter((s) => f.inZ(s) && !s.base);
      let gy = CONFIG.GROUND_Y - 4;
      for (const s of solid) if (f.x >= s.x && f.x <= s.x + s.w && s.y >= f.y - 1 && s.y < gy) gy = s.y;
      const hgt = Math.max(0, gy - f.y);
      const q = P(f.x, gy - 1, f.z || 0);
      if (q.behind || (P.chase && f === this.chaseTarget && this.chase && this.chase.fp > 0.7)) continue;
      const r = Math.max(4, 14 - hgt * 0.05) * ((f.def.renderScale || 1.5) / 1.5) * q.s;
      ctx.fillStyle = `rgba(0,0,0,${0.45 * k * Math.max(0.2, 1 - hgt / 200)})`;
      ctx.beginPath();
      ctx.ellipse(q.x + camX, q.y, r, r * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const tagged = new Set(this.lava.players.length > 1 ? this.lava.players : []);
    for (const f of byDepth) {
      if (P.chase && f === this.chaseTarget && this.chase && this.chase.fp > 0.7) continue; // sos vos: no te ves
      L.save();
      if (xf(L, f.x, f.y, f.z) !== false) {
        drawFighter(L, f, this.time, this);
        if (tagged.has(f) && !(P.chase && f === this.chaseTarget)) this.hud.drawNameTags(L, [f], -1);
        if (this.lava.cube && this.lava.cube.holder === f && P.chase) drawCubeAt(L, f.x, f.hurtbox.y - 18, this.time);
      }
      L.restore();
    }
    return P;
  }

  // "impact frame": la pantalla se oscurece un instante y salen líneas desde el golpe
  drawImpactFrame(ctx, camX) {
    const im = this.impact;
    const x = im.x - camX;
    const y = im.y;
    ctx.fillStyle = im.ticks > 2 ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.25)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    ctx.fillStyle = im.ticks > 2 ? '#ffffff' : '#111111';
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + ((i * 7) % 5) * 0.05;
      const r0 = 26 + ((i * 13) % 20);
      const len = 120 + ((i * 37) % 260);
      for (let r = r0; r < r0 + len; r += 2) {
        ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 2, 2);
      }
    }
  }

  drawFocusHint(ctx) {
    if (this.isTouch || this.hasFocus) return;
    this.hud.drawFocusHint(ctx);
  }

  drawDebug(ctx) {
    for (const s of this.level.solids) {
      ctx.strokeStyle = s.oneWay ? '#7fff7f' : '#ff9f2a';
      ctx.strokeRect(Math.round(s.x) + 0.5, Math.round(s.y) + 0.5, s.w - 1, s.h - 1);
    }
    for (const f of this.fighters) {
      const h = f.hurtbox;
      ctx.strokeStyle = '#2ad1ff';
      ctx.strokeRect(Math.round(h.x) + 0.5, Math.round(h.y) + 0.5, h.w - 1, h.h - 1);
      const hb = f.getActiveHitbox();
      if (hb) {
        ctx.fillStyle = 'rgba(255,40,40,0.45)';
        ctx.fillRect(Math.round(hb.x), Math.round(hb.y), hb.w, hb.h);
      }
    }
  }
}
