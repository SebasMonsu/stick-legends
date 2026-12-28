import { RemoteController, PAD_BUTTONS } from './remote.js';
import { BINDINGS } from '../input/bindings.js';
import { STAGES } from '../stages/index.js';
import { CHARACTERS } from '../characters/index.js';
import { CONFIG } from '../config.js';
import { createPeerRoom } from './peerroom.js';
import { myLevel, addXp } from '../game/levels.js';
import { upgradesOf, selectedColor } from '../game/shop.js';
import { getName, cleanName } from '../game/names.js';

// JUGAR EN RED (salas con código) usando la capacidad "room" de la página.
//  - La compu que pelea es la ANFITRIONA: crea una sala con un código de 4 números.
//  - Otros dispositivos (hasta 19 celulares u otras compus) entran con ese código:
//    cada uno elige su personaje, manda sus botones (presence) y recibe una "foto"
//    de la pelea para verla en su pantalla, con la cámara siguiendo a SU luchador.
// Si la página no tiene "room" (por ejemplo, abierta con npm start), simplemente no aparece.

const GMAP = { down: 'd', up: 'u', left: 'l', right: 'r' };

export const MAX_PLAYERS = 20;

function makeToken() {
  try {
    const t = sessionStorage.getItem('stick-legends-token');
    if (t) return t;
  } catch { /* nada */ }
  const t = Math.random().toString(36).slice(2, 10);
  try { sessionStorage.setItem('stick-legends-token', t); } catch { /* nada */ }
  return t;
}

export class NetRoom {
  constructor(game) {
    this.game = game;
    this.room = null;      // capacidad room de Claude, o salas PeerJS (o null)
    this.named = null;     // sala con código
    this.code = null;
    this.role = null;      // 'host' | 'pad'
    // anfitrión: jugadores conectados, por su "token" (sobrevive si se reconectan)
    this.players = new Map(); // token -> { token, ctrl, pick, peer, online, order }
    this.peerToken = new Map();
    this.order = 0;
    this.slotOf = {};      // token -> número de luchador en la pelea actual
    this.xpEarned = {};    // token -> experiencia ganada en esta sala (se la mandamos a cada celular)
    this.xpSeen = 0;       // (celular) cuánta de esa experiencia ya sumamos
    this.levelUp = null;   // (celular) aviso de nivel nuevo
    // control remoto
    this.token = makeToken();
    this.pick = null;      // personaje elegido en ESTE celular
    this.pick2 = null;     // su 2do personaje (reserva en MODO JEFE)
    this.wantNum = 2;      // número de jugador que quiere ser (2..20)
    this.mySlot = null;
    this.hostSnap = null;
    this.prevSnap = null;
    this.snapAt = 0;
    this.prevAt = 0;
    this.hostMenu = null;
    this.counts = [0, 0, 0, 0, 0, 0];
    this.lastSent = '';
    this.tick = 0;
    this.error = '';
  }

  get available() { return !!this.room; }

  // 1) dentro de Claude: la capacidad "room"; 2) en la página web: PeerJS (WebRTC)
  async init() {
    try {
      if (window.claude && typeof window.claude.use === 'function') this.room = await window.claude.use('room');
    } catch { this.room = null; }
    if (!this.room) {
      try { this.room = await createPeerRoom(); } catch { this.room = null; }
    }
    if (this.room) await this.host();
  }

  joinRoomNamed(name, hub) {
    return this.room.kind === 'peer' ? this.room.join(name, { hub }) : this.room.join(name);
  }

  async leave() {
    try { if (this.named) await this.named.leave(); } catch { /* nada */ }
    this.named = null;
    this.code = null;
    this.role = null;
    for (const p of this.players.values()) p.ctrl.release();
    this.players.clear();
    this.peerToken.clear();
    this.slotOf = {};
    this.game.refreshControllers();
  }

  // ---------------------------------------------------------------- anfitrión
  async host() {
    if (!this.room) return;
    await this.leave();
    let code = '';
    for (let tries = 0; tries < 4 && !this.named; tries++) {
      code = String(1000 + Math.floor(Math.random() * 9000));
      try {
        this.named = await this.joinRoomNamed(`stick-${code}`, true);
      } catch {
        this.named = null; // código ocupado o sin conexión: probamos otro
      }
    }
    if (!this.named) {
      this.error = 'NO SE PUDO CREAR LA SALA';
      return;
    }
    this.code = code;
    this.role = 'host';
    this.named.onPeers((ch) => this.onHostPeers(ch));
  }

  // jugadores conectados ahora, en el orden en que entraron
  get online() {
    return [...this.players.values()].filter((p) => p.online).sort((a, b) => a.order - b.order);
  }

  // VERSUS / JEFE: el primer celular conectado es el Jugador 2
  remoteFor(slot) {
    if (slot !== 1) return null;
    const first = this.online[0];
    return first ? first.ctrl : null;
  }

  onHostPeers(ch) {
    let changed = false;
    for (const p of ch.left) {
      const token = this.peerToken.get(p.peer);
      const pl = token && this.players.get(token);
      this.peerToken.delete(p.peer);
      if (pl && pl.peer === p.peer) {
        pl.online = false;
        pl.ctrl.release();
        changed = true;
      }
    }
    for (const p of [...ch.joined, ...ch.updated]) {
      if (p.sameTab) continue;
      const pr = p.presence || {};
      if (pr.role !== 'pad' || typeof pr.id !== 'string') continue;
      const token = pr.id.slice(0, 16);
      let pl = this.players.get(token);
      if (!pl) {
        if (this.online.length >= MAX_PLAYERS - 1) continue; // sala llena
        pl = { token, ctrl: new RemoteController(token), pick: null, peer: p.peer, online: true, order: this.order++ };
        this.players.set(token, pl);
        changed = true;
      }
      if (!pl.online || pl.peer !== p.peer) { pl.online = true; pl.peer = p.peer; changed = true; }
      this.peerToken.set(p.peer, token);
      const pick = Number.isInteger(pr.pick) && pr.pick >= 0 && pr.pick < CHARACTERS.length ? pr.pick : null;
      pl.pick = pick;
      // mejoras compradas en el celular para sus 2 personajes
      pl.up = Array.isArray(pr.up) ? pr.up.slice(0, 2).map((u) => (Array.isArray(u) ? u.slice(0, 3).map((x) => Math.max(0, Math.min(5, x | 0))) : [0, 0, 0])) : [];
      pl.pick2 = Number.isInteger(pr.pick2) && pr.pick2 >= 0 && pr.pick2 < CHARACTERS.length ? pr.pick2 : null;
      pl.name = cleanName(pr.nm) || null;
      pl.col = Array.isArray(pr.col) ? pr.col.slice(0, 2).map((x) => Math.max(0, Math.min(6, x | 0))) : [0, 0];
      pl.lv = Number.isInteger(pr.lv) ? Math.max(1, Math.min(999, pr.lv)) : 1;
      pl.ctrl.apply(pr.in);
    }
    if (changed) { this.assignNums(); this.game.refreshControllers(); }
  }

  // NÚMERO de cada celular: automático, en el orden en que entraron (el 1 es la compu).
  // Si uno es el 2, el que sigue es el 3, y así.
  assignNums() {
    const used = new Set([1]);
    for (const pl of this.online) {
      if (Number.isInteger(pl.num) && pl.num >= 2 && !used.has(pl.num)) { used.add(pl.num); continue; }
      pl.num = null;
    }
    for (const pl of this.online) {
      if (pl.num) continue;
      let n = 2;
      while (used.has(n)) n++;
      pl.num = n;
      used.add(n);
    }
  }

  numsMap() {
    const m = {};
    for (const pl of this.online) m[pl.token] = pl.num;
    return m;
  }

  // EFECTOS: anota cada explosión, chispa, texto... para repetirlos en los celulares
  hookEffects(eff) {
    this.fx = [];
    this.fxSeq = 0;
    let depth = 0;
    const codes = { explosion: 'x', groundSlam: 'g', ring: 'r', burst: 'b', text: 't', spark: 's', dust: 'd' };
    for (const [name, code] of Object.entries(codes)) {
      const orig = eff[name].bind(eff);
      eff[name] = (...args) => {
        // (solo lo de afuera: la explosión ya hace sus propios anillos en el celular)
        if (depth === 0 && this.role === 'host' && this.game.scene === 'fight') {
          this.fx.push([++this.fxSeq, code, ...args.map((a) => (typeof a === 'number' ? Math.round(a * 10) / 10 : typeof a === 'string' ? a.slice(0, 24) : 0))]);
          if (this.fx.length > 24) this.fx.shift();
        }
        depth++;
        try { return orig(...args); } finally { depth--; }
      };
    }
  }

  // "foto" compacta de la pelea para los controles remotos (cabe en 4 KB)
  snapshot() {
    const g = this.game;
    const def = g.stage && g.stage.def;
    const base = def && (def.baseDef || def);
    let st = STAGES.indexOf(base);
    if (def && def.bunny) st = 'bunny'; // escenario negro con fuego del conejo gigante
    if (def && def.lava) st = 'lava'; // mundo secreto de lava
    if (st === -1 && base && base.custom) {
      st = { th: def.themeIndex | 0, pc: (base.pieces || []).slice(0, 30).map((q) => [q.x, q.y, q.w, q.h, q.oneWay ? 1 : 0, q.type === 'spikes' ? 1 : q.type === 'bounce' ? 2 : 0]) };
    }
    const f = g.fighters.map((x) => {
      const flags = (x.flash > 0 ? 1 : 0) | (x.invisible > 0 ? 2 : 0) | (x.shield > 0 ? 4 : 0) | (x.frozen > 0 ? 8 : 0)
        | (x.phase2 ? 16 : 0) | (x.riding > 0 ? 32 : 0) | (x.plane > 0 ? 64 : 0) | (x.eating > 0 ? 128 : 0)
        | (x.giant ? 256 : 0) | (x.squashed > 0 ? 512 : 0) | (x.dragonForm > 0 ? 1024 : 0);
      return [x.def.id, Math.round(x.x), Math.round(x.y), x.facing, GMAP[x.grav] || 'd', x.animName(), +x.anim.time.toFixed(2),
        x.move ? +x.moveProgress.toFixed(2) : -1, Math.round(x.health), x.stats.maxHealth, flags, x.slot, Math.round(x.energy),
        x.weapon || 0, x.hidden && x.hidden.size ? [...x.hidden].join(',') : 0, x.playerNum || x.slot + 1, x.level || 0, x.playerName || 0, x.colorVariant || 0, Math.round(x.z || 0)];
    });
    const p = [];
    for (const q of g.projectiles.list) {
      if (p.length >= 20) break;
      if (q.ox !== undefined && q.ex !== undefined) p.push(['L', Math.round(q.ox), Math.round(q.oy), Math.round(q.ex), Math.round(q.ey), q.kind === 'megalaser' ? 1 : 0]);
      else {
        const e = [Math.round(q.x), Math.round(q.y), Math.max(2, Math.round(Math.max(q.w, q.h) / 2)), q.glowColor || '#ffffff'];
        if (q.netShape) e.push(q.netShape);
        p.push(e);
      }
    }
    // cosas dibujadas en el escenario (paredes, casas, arcos...) y portales
    const dy = g.level.dynamic.slice(0, 12).map((d) => [Math.round(d.x), Math.round(d.y), Math.round(d.w), Math.round(d.h),
      d.kind === 'casa' ? 1 : d.kind === 'arco' ? 2 : 0, Math.min(999, d.life | 0), d.facing || 1]);
    const pos = (q) => (q ? [Math.round(q.x), Math.round(q.y), q.color] : 0);
    const po = g.portals ? [...g.portals.pairs.values()].slice(0, 6).map((arr) => [pos(arr[0]), pos(arr[1])]) : [];
    const snap = {
      cx: g.camera.viewX, ww: CONFIG.WORLD_WIDTH, st, rs: g.roundState, rt: g.roundTimer, rd: g.round, w: g.wins, mt: g.matchType,
      bi: g.bossIndex || 0, tp: g.twoPlayers ? 1 : 0, f, p, fx: (this.fx || []).slice(-14), dy, po,
    };
    // animación de la zanahoria dorada (se ve en todas las pantallas)
    if (g.cutscene) snap.cs = [g.cutscene.t, g.fighters.indexOf(g.cutscene.f)];
    // mundo de lava (serpiente, dragón, piedras, cubo) y el muro del bosque
    if (g.lava && g.lava.cachedView) {
      const v = { ...g.lava.cachedView, fb: g.lava.cachedView.fb.slice(0, 8) };
      snap.lv = JSON.parse(JSON.stringify(v, (k, x) => (typeof x === 'number' ? Math.round(x * 100) / 100 : x)));
      snap.lp = g.lava.players.map((f) => g.fighters.indexOf(f));
    }
    if (g.wall) snap.sw = g.wall.broken ? 9 : g.wall.hits;
    if (JSON.stringify(snap).length > 3300) snap.fx = snap.fx.slice(-5);
    if (JSON.stringify(snap).length > 3300) snap.dy = snap.dy.slice(0, 4);
    if (JSON.stringify(snap).length > 3300) snap.p = [];
    if (JSON.stringify(snap).length > 3300 && typeof st === 'object') snap.st = st.th;
    return snap;
  }

  // ---------------------------------------------------------------- control
  async joinAsPad(code) {
    if (!this.room) return 'Esta pagina no puede conectarse';
    if (!/^\d{4}$/.test(code)) return 'El codigo son 4 numeros';
    await this.leave();
    try {
      this.named = await this.joinRoomNamed(`stick-${code}`, false);
    } catch (e) {
      this.named = null;
      if (e && e.type === 'peer-unavailable') return 'No existe la sala ' + code + '. Revisa el codigo';
      return 'No se pudo entrar a la sala. Revisa internet';
    }
    this.code = code;
    this.role = 'pad';
    this.mySlot = null;
    this.hostSnap = null;
    this.prevSnap = null;
    this.hostMenu = null;
    this.counts = [0, 0, 0, 0, 0, 0];
    this.lastSent = '';
    this.named.onPeers((ch) => this.onPadPeers(ch));
    this.sendPad(true);
    return '';
  }

  setPick(index, index2 = null) {
    this.pick = index;
    this.pick2 = index2;
    this.sendPad(true);
  }

  onPadPeers(ch) {
    const host = ch.peers.find((p) => !p.sameTab && p.presence && p.presence.role === 'host');
    if (!host) { this.hostSnap = null; this.hostMenu = 'sin anfitrion'; return; }
    const pr = host.presence;
    const slot = pr.pads ? pr.pads[this.token] : undefined;
    // experiencia que me ganó la compu: sumo solo lo nuevo
    const earned = pr.xp && Number.isFinite(pr.xp[this.token]) ? pr.xp[this.token] : null;
    if (earned !== null) {
      if (earned < this.xpSeen) this.xpSeen = 0; // la compu empezó de nuevo
      const up = addXp(earned - this.xpSeen);
      this.xpSeen = earned;
      if (up) this.levelUp = { level: up, until: performance.now() + 3500 };
    }
    this.mySlot = Number.isInteger(slot) ? slot : null;
    this.hostPlayers = pr.n | 0;
    if (pr.nums && Number.isInteger(pr.nums[this.token])) this.myNum = pr.nums[this.token];
    if (pr.s) {
      if (pr.s !== this.hostSnap) {
        this.prevSnap = this.hostSnap;
        this.prevAt = this.snapAt;
        this.hostSnap = pr.s;
        this.snapAt = performance.now();
      }
      this.hostMenu = null;
    } else {
      this.hostSnap = null;
      this.hostMenu = pr.menu || 'menu';
    }
  }

  // botones del teclado / pantalla táctil / mando de ESTE dispositivo -> sala
  sendPad(force = false) {
    if (this.role !== 'pad' || !this.named) return;
    const kb = this.game.keyboard;
    const bs = [BINDINGS.p1, BINDINGS.p2, BINDINGS.p3];
    const codes = (k) => bs.flatMap((b) => b[k]);
    const held = (k) => kb.isHeld(codes(k));
    const h = (held('left') ? 1 : 0) | (held('right') ? 2 : 0) | (held('down') ? 4 : 0) | (held('up') ? 8 : 0) | (held('jump') ? 16 : 0);
    PAD_BUTTONS.forEach((btn, i) => {
      if (kb.wasPressed(codes(btn))) this.counts[i] = (this.counts[i] + 1) % 1000;
    });
    const msg = { h, c: this.counts };
    const up = [this.pick, this.pick2].map((i) => (i !== null ? upgradesOf(i) : [0, 0, 0]));
    const col = [this.pick, this.pick2].map((i) => (i !== null ? selectedColor(i) : 0));
    const key = JSON.stringify(msg) + JSON.stringify(up) + this.pick + ':' + this.pick2 + ':' + col + ':' + getName() + ':' + myLevel();
    if (!force && key === this.lastSent) return;
    this.lastSent = key;
    this.named.presence({ role: 'pad', id: this.token, pick: this.pick, pick2: this.pick2, up, col, nm: getName(), lv: myLevel(), in: msg }).catch(() => {});
  }

  // ---------------------------------------------------------------- cada tick
  update() {
    this.tick++;
    if (!this.named) return;
    if (this.role === 'host') {
      const g = this.game;
      const n = this.online.length;
      if (g.scene === 'fight') {
        if (this.tick % 3 === 0) this.named.presence({ role: 'host', s: this.snapshot(), pads: this.slotOf, nums: this.numsMap(), xp: this.xpEarned, n, menu: null }).catch(() => {});
      } else if (this.tick % 30 === 0) {
        this.named.presence({ role: 'host', s: null, pads: {}, nums: this.numsMap(), xp: this.xpEarned, n, menu: g.scene }).catch(() => {});
      }
    } else if (this.role === 'pad') {
      this.sendPad();
    }
  }
}
