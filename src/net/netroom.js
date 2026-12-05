import { RemoteController, PAD_BUTTONS } from './remote.js';
import { BINDINGS } from '../input/bindings.js';
import { STAGES } from '../stages/index.js';
import { createPeerRoom } from './peerroom.js';

// JUGAR EN RED (salas con código) usando la capacidad "room" de la página.
//  - La compu que pelea es la ANFITRIONA: crea una sala con un código de 4 números.
//  - Otro dispositivo (celular u otra compu) entra con ese código como Jugador 2 o 3:
//    manda sus botones (presence) y recibe una "foto" de la pelea para verla en su pantalla.
// Si la página no tiene "room" (por ejemplo, abierta con npm start), simplemente no aparece.

const GMAP = { down: 'd', up: 'u', left: 'l', right: 'r' };

export class NetRoom {
  constructor(game) {
    this.game = game;
    this.room = null;      // capacidad room (o null)
    this.named = null;     // sala con código
    this.code = null;
    this.role = null;      // 'host' | 'pad'
    this.padPeers = new Map(); // peer -> slot (anfitrión)
    this.hostSnap = null;  // última foto recibida (control)
    this.prevSnap = null;
    this.snapAt = 0;
    this.prevAt = 0;
    this.hostMenu = null;
    this.padSlot = 1;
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
    this.padPeers.clear();
    for (let s = 1; s < 3; s++) this.game.remotes[s] = null;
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

  onHostPeers(ch) {
    const game = this.game;
    let changed = false;
    for (const p of ch.left) {
      const slot = this.padPeers.get(p.peer);
      if (slot !== undefined) {
        this.padPeers.delete(p.peer);
        game.remotes[slot] = null;
        changed = true;
      }
    }
    for (const p of [...ch.joined, ...ch.updated]) {
      if (p.sameTab) continue;
      const pr = p.presence || {};
      if (pr.role !== 'pad') continue;
      const slot = pr.slot === 2 ? 2 : 1;
      let mine = this.padPeers.get(p.peer);
      if (mine !== slot) {
        // el lugar está libre (o era suyo)
        const taken = [...this.padPeers.entries()].find(([peer, s]) => s === slot && peer !== p.peer);
        if (taken) continue;
        if (mine !== undefined) game.remotes[mine] = null;
        this.padPeers.set(p.peer, slot);
        game.remotes[slot] = new RemoteController(p.peer);
        mine = slot;
        changed = true;
      }
      game.remotes[slot].apply(pr.in);
    }
    if (changed) game.refreshControllers();
  }

  // "foto" compacta de la pelea para los controles remotos (cabe en 4 KB)
  snapshot() {
    const g = this.game;
    const def = g.stage && g.stage.def;
    let st = STAGES.indexOf(def);
    if (st < 0 && def && def.custom) {
      st = { th: def.themeIndex | 0, pc: (def.pieces || []).slice(0, 30).map((q) => [q.x, q.y, q.w, q.h, q.oneWay ? 1 : 0, q.type === 'spikes' ? 1 : q.type === 'bounce' ? 2 : 0]) };
    }
    const f = g.fighters.map((x) => {
      const flags = (x.flash > 0 ? 1 : 0) | (x.invisible > 0 ? 2 : 0) | (x.shield > 0 ? 4 : 0) | (x.frozen > 0 ? 8 : 0)
        | (x.phase2 ? 16 : 0) | (x.riding > 0 ? 32 : 0) | (x.plane > 0 ? 64 : 0);
      return [x.def.id, Math.round(x.x), Math.round(x.y), x.facing, GMAP[x.grav] || 'd', x.animName(), +x.anim.time.toFixed(2),
        x.move ? +x.moveProgress.toFixed(2) : -1, Math.round(x.health), x.stats.maxHealth, flags, x.slot, Math.round(x.energy),
        x.weapon || 0, x.hidden && x.hidden.size ? [...x.hidden].join(',') : 0];
    });
    const p = [];
    for (const q of g.projectiles.list) {
      if (p.length >= 20) break;
      if (q.ox !== undefined && q.ex !== undefined) p.push(['L', Math.round(q.ox), Math.round(q.oy), Math.round(q.ex), Math.round(q.ey), q.kind === 'megalaser' ? 1 : 0]);
      else p.push([Math.round(q.x), Math.round(q.y), Math.max(2, Math.round(Math.max(q.w, q.h) / 2)), q.glowColor || '#ffffff']);
    }
    const snap = {
      cx: g.camera.viewX, st, rs: g.roundState, rt: g.roundTimer, rd: g.round, w: g.wins, mt: g.matchType,
      bi: g.bossIndex || 0, tp: g.twoPlayers ? 1 : 0, f, p,
    };
    if (JSON.stringify(snap).length > 3300) snap.p = [];
    if (JSON.stringify(snap).length > 3300 && typeof st === 'object') snap.st = st.th;
    return snap;
  }

  // ---------------------------------------------------------------- control
  async joinAsPad(code, slot) {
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
    this.padSlot = slot === 2 ? 2 : 1;
    this.hostSnap = null;
    this.prevSnap = null;
    this.hostMenu = null;
    this.counts = [0, 0, 0, 0, 0, 0];
    this.lastSent = '';
    this.named.onPeers((ch) => this.onPadPeers(ch));
    this.sendPad(true);
    return '';
  }

  onPadPeers(ch) {
    const host = ch.peers.find((p) => !p.sameTab && p.presence && p.presence.role === 'host');
    if (!host) { this.hostSnap = null; this.hostMenu = 'sin anfitrion'; return; }
    const pr = host.presence;
    this.hostPads = pr.pads || {};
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

  // botones del teclado / pantalla táctil de ESTE dispositivo -> sala
  sendPad(force = false) {
    if (this.role !== 'pad' || !this.named) return;
    const kb = this.game.keyboard;
    const b1 = BINDINGS.p1;
    const b2 = BINDINGS.p2;
    const held = (k) => kb.isHeld([...b1[k], ...b2[k]]);
    const h = (held('left') ? 1 : 0) | (held('right') ? 2 : 0) | (held('down') ? 4 : 0) | (held('up') ? 8 : 0) | (held('jump') ? 16 : 0);
    const keys = { jump: 'jump', attack: 'attack', dash: 'dash', special: 'special', special2: 'special2', fly: 'fly' };
    PAD_BUTTONS.forEach((btn, i) => {
      const k = keys[btn];
      if (kb.wasPressed([...b1[k], ...b2[k]])) this.counts[i] = (this.counts[i] + 1) % 1000;
    });
    const msg = { h, c: this.counts };
    const key = JSON.stringify(msg) + this.padSlot;
    if (!force && key === this.lastSent) return;
    this.lastSent = key;
    this.named.presence({ role: 'pad', slot: this.padSlot, in: msg }).catch(() => {});
  }

  // ---------------------------------------------------------------- cada tick
  update() {
    this.tick++;
    if (!this.named) return;
    if (this.role === 'host') {
      const g = this.game;
      const pads = {};
      for (const [peer, slot] of this.padPeers) pads[slot + 1] = peer;
      if (g.scene === 'fight') {
        if (this.tick % 3 === 0) this.named.presence({ role: 'host', s: this.snapshot(), pads, menu: null }).catch(() => {});
      } else if (this.tick % 30 === 0) {
        this.named.presence({ role: 'host', s: null, pads, menu: g.scene }).catch(() => {});
      }
    } else if (this.role === 'pad') {
      this.sendPad();
    }
  }
}
