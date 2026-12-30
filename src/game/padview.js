import { recolor } from '../render/color.js';
import { getName } from './names.js';
import { lavaStageDef, LAVA_W, ZOMBIE, drawLavaHud, drawForestWall, makeProj, chaseProj, followChase, setChase, drawFPHands } from './lava.js';
import { CONFIG, setWorldWidth } from '../config.js';
import { widenStage } from '../stages/wide.js';
import { CHARACTERS } from '../characters/index.js';
import { buildBosses } from '../characters/boss.js';
import { myLevel, levelProgress } from './levels.js';
import { coins } from './shop.js';
import { STAGES } from '../stages/index.js';
import { buildCustomStage } from '../stages/custom.js';
import { Stage } from './stage.js';
import { Level } from './level.js';
import { GRAVITY_DIRS } from './fighter.js';
import { drawFighter } from '../render/fighterRenderer.js';
import { pxRect, pxText, pxCircle, pxLine } from '../render/pixel.js';
import { glow, glowLine, atmosphere } from '../render/light.js';
import { drawPanel, drawRoster, drawNameTags } from './hud.js';
import { drawStickmanHD } from '../render/stickman.js';
import { Effects } from './effects.js';
import { PortalSystem } from '../powers/portals.js';
import { drawNacho } from '../characters/nacho.js';
import { drawCarrot, drawBunnyCutscene } from '../render/bunny.js';
import { bunnyStageDef } from '../stages/bunny.js';

const FX_NAMES = { x: 'explosion', g: 'groundSlam', r: 'ring', b: 'burst', t: 'text', s: 'spark', d: 'dust' };

// Pantalla del CONTROL REMOTO (celular u otra compu que entró a una sala):
// dibuja la pelea con la "foto" que manda la compu anfitriona, suavizando el movimiento.
const GRAV = { d: 'down', u: 'up', l: 'left', r: 'right' };

export class PadView {
  constructor(game) {
    this.game = game;
    this.stageKey = null;
    this.stage = null;
    this.level = null;
    this.bossCache = {};
    this.lastFighterId = null;
    this.camX = null;
    this.effects = new Effects();   // explosiones, chispas y textos (los repite de la compu)
    this.portals = new PortalSystem();
    this.fxSeen = 0;
    this.fxTime = 0;
  }

  // repite los efectos nuevos que mandó la compu y los hace avanzar
  syncEffects(s) {
    const fx = s.fx || [];
    const maxSeq = fx.length ? fx[fx.length - 1][0] : 0;
    if (maxSeq < this.fxSeen) this.fxSeen = 0; // la compu empezó de nuevo
    for (const e of fx) {
      if (e[0] <= this.fxSeen) continue;
      const fn = FX_NAMES[e[1]];
      if (fn) try { this.effects[fn](...e.slice(2)); } catch { /* nada */ }
    }
    this.fxSeen = Math.max(this.fxSeen, maxSeq);
    const now = performance.now();
    if (!this.fxTime) this.fxTime = now;
    let steps = Math.min(4, Math.floor((now - this.fxTime) / (1000 / 60)));
    this.fxTime += steps * (1000 / 60);
    if (now - this.fxTime > 200) this.fxTime = now;
    while (steps-- > 0) this.effects.update(1 / 60);
    // paredes / casas dibujadas y portales
    this.level.dynamic = (s.dy || []).map(([x, y, w, h, k, life, facing]) => ({ x, y, w, h, kind: k === 1 ? 'casa' : k === 2 ? 'arco' : '', life, facing }));
    this.portals.pairs = new Map((s.po || []).map((pp, i) => [i, pp.map((q) => (q ? { x: q[0], y: q[1], color: q[2] } : null))]));
  }

  // botones de la pantalla de espera
  get buttons() {
    return {
      change: { x: CONFIG.WIDTH / 2 - 150, y: 300, w: 140, h: 24 },
      leave: { x: CONFIG.WIDTH / 2 + 10, y: 300, w: 140, h: 24 },
    };
  }

  onPointer(x, y) {
    if (this.game.net.hostSnap) return; // durante la pelea, los toques son de los controles
    const b = this.buttons;
    const inside = (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    if (inside(b.change)) this.game.changePadPick();
    else if (inside(b.leave)) this.game.leavePad();
  }

  drawButton(ctx, r, label, color) {
    pxRect(ctx, r.x, r.y, r.w, r.h, '#0c0c12');
    pxRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, '#22273f');
    pxRect(ctx, r.x + 1, r.y + 1, r.w - 2, 2, color);
    pxText(ctx, label, r.x + r.w / 2, r.y + 9, '#ffffff', 'center', 8);
  }

  defFor(id, tp) {
    const c = CHARACTERS.find((x) => x.id === id);
    if (c) return c;
    if (id === 'zombi-lava') return ZOMBIE;
    const key = tp ? 2 : 1;
    if (!this.bossCache[key]) this.bossCache[key] = buildBosses(tp ? 2 : 1, 30);
    return this.bossCache[key].find((x) => x.id === id) || CHARACTERS[0];
  }

  ensureStage(st, ww) {
    const key = JSON.stringify(st) + ':' + ww;
    if (key === this.stageKey) return;
    this.stageKey = key;
    let def;
    if (st === 'lava') {
      setWorldWidth(ww || LAVA_W);
      def = lavaStageDef(() => this.lavaView);
      this.stage = new Stage(def);
      this.level = new Level(def.geometry);
      return;
    }
    if (st === 'bunny') {
      setWorldWidth(ww || 1000);
      def = bunnyStageDef();
      this.stage = new Stage(def);
      this.level = new Level(def.geometry);
      return;
    }
    if (typeof st === 'number') def = STAGES[st] || STAGES[0];
    else {
      const pieces = (st.pc || []).map(([x, y, w, h, ow, ty]) => ({ x, y, w, h, oneWay: !!ow, type: ty === 1 ? 'spikes' : ty === 2 ? 'bounce' : null }));
      def = buildCustomStage({ name: 'Mapa', theme: st.th | 0, pieces });
    }
    setWorldWidth(ww || 1000);
    def = widenStage(def);
    this.stage = new Stage(def);
    this.level = new Level(def.geometry);
  }

  // arma un "luchador de mentira" con lo necesario para dibujarlo
  mock(a, b, k, tp) {
    const [id, x0, y0, facing, g, anim, at, prog, hp, max, flags, slot, en, weapon, hidden, num, lv, nm, cv, z] = a;
    let x = x0;
    let y = y0;
    if (b && b[0] === id && Math.abs(b[1] - x0) < 120) { x = b[1] + (x0 - b[1]) * k; y = b[2] + (y0 - b[2]) * k; }
    const def0 = this.defFor(id, tp);
    const phase2 = !!(flags & 16);
    const giant = !!(flags & 256);
    let def = phase2 ? { ...def0, colors: def0.colors2 || def0.colors, renderScale: (def0.renderScale || 2.25) * 1.12 } : def0;
    if (giant) def = { ...def, body: { w: 64, h: 120 }, renderScale: 4.5, nameTag: null };
    if (cv) def = { ...def, colors: recolor(def.colors, cv) };
    const grav = GRAV[g] || 'down';
    const G = GRAVITY_DIRS[grav];
    const body = def.body || { w: 20, h: 56 };
    const hurtbox = () => {
      const cx = x - (G.ey.x * body.h) / 2;
      const cy = y - (G.ey.y * body.h) / 2;
      const hx = (Math.abs(G.ex.x) * body.w) / 2 + (Math.abs(G.ey.x) * body.h) / 2;
      const hy = (Math.abs(G.ex.y) * body.w) / 2 + (Math.abs(G.ey.y) * body.h) / 2;
      return { x: cx - hx, y: cy - hy, w: hx * 2, h: hy * 2 };
    };
    return {
      def, x, y, facing, grav, G, trail: [], anim: { time: at }, animName: () => anim,
      move: prog >= 0 ? { name: '', smear: false } : null, moveProgress: Math.max(0, prog), moveTick: 0,
      invuln: 0, state: anim, flash: flags & 1, invisible: flags & 2 ? 100 : 0, shield: flags & 4 ? 100 : 0,
      shieldColor: '#7fd4ff', frozen: flags & 8 ? 10 : 0, eating: flags & 128 ? 10 : 0, giant, squashed: flags & 512 ? 10 : 0, dragonForm: flags & 1024 ? 10 : 0, vx: b && b[0] === id ? (x0 - b[1]) * 20 : 0, phase2, riding: flags & 32 ? 1 : 0, plane: flags & 64 ? 1 : 0,
      weapon: weapon || null, hidden: new Set(hidden ? String(hidden).split(',') : []),
      get hurtbox() { return hurtbox(); },
      get center() { const h = hurtbox(); return { x: h.x + h.w / 2, y: h.y + h.h / 2 }; },
      health: hp, displayHealth: hp, stats: { maxHealth: max }, energy: en, slot, playerNum: num || slot + 1, playerName: nm || null, z: z || 0, level: lv || 0, isKO: anim === 'ko',
      controller: {},
    };
  }

  draw(ctx, time) {
    const net = this.game.net;
    const W = CONFIG.WIDTH;
    const H = CONFIG.HEIGHT;
    const s = net.hostSnap;
    // los botones táctiles solo aparecen cuando hay pelea
    const scene = s ? 'pad' : 'padwait';
    if (document.body.dataset.scene !== scene) document.body.dataset.scene = scene;
    if (!s) {
      this.camX = null;
      pxRect(ctx, 0, 0, W, H, '#161b34');
      ctx.fillStyle = '#20274a';
      for (let x = 0; x < W; x += 16) ctx.fillRect(x, 0, 1, H);
      pxText(ctx, `SALA ${net.code || ''}`, W / 2, 24, '#ffd84a', 'center', 24, '#7a1a10');
      pxText(ctx, `${getName() || 'JUGADOR'} · SOS EL JUGADOR ${net.myNum || '...'}`, W / 2, 64, '#ffffff', 'center', 16);
      const ch = net.pick !== null ? CHARACTERS[net.pick] : null;
      if (ch) {
        pxRect(ctx, W / 2 - 60, 92, 120, 130, '#0c0c12');
        pxRect(ctx, W / 2 - 58, 94, 116, 126, '#22273f');
        drawStickmanHD(ctx, ch, W / 2, 200, 1, 'idle', time, 0, { globalTime: time, scale: 1.8 });
        pxText(ctx, ch.name.toUpperCase(), W / 2, 230, '#ffd84a', 'center', 8);
        // su 2do personaje (reserva para los jefes)
        const ch2 = net.pick2 !== null ? CHARACTERS[net.pick2] : null;
        if (ch2) {
          const rx = W / 2 - 130;
          pxRect(ctx, rx - 40, 112, 80, 96, '#0c0c12');
          pxRect(ctx, rx - 38, 114, 76, 92, '#22273f');
          drawStickmanHD(ctx, ch2, rx, 196, 1, 'idle', time + 0.4, 0, { globalTime: time, scale: 1.2 });
          pxText(ctx, '2do: ' + ch2.shortName.toUpperCase(), rx, 214, '#cfd6ff', 'center', 8, null);
        }
      } else pxText(ctx, 'TODAVIA NO ELEGISTE PERSONAJE', W / 2, 150, '#ff9a8a', 'center', 8);
      // mi nivel (se guarda en este celular)
      const lv = myLevel();
      pxText(ctx, `NIVEL ${lv}`, W / 2 + 130, 150, '#ffd84a', 'center', 16, '#7a1a10');
      pxRect(ctx, W / 2 + 80, 172, 100, 6, '#0c0c12');
      pxRect(ctx, W / 2 + 81, 173, Math.round(98 * levelProgress()), 4, '#ffd84a');
      pxText(ctx, 'JUGANDO SUBIS', W / 2 + 130, 186, '#cfd6ff', 'center', 8, null);
      pxText(ctx, `MONEDAS: $${coins()}`, W / 2 + 130, 202, '#5dff9a', 'center', 8, null);
      this.drawLevelUp(ctx);
      const msg = net.hostMenu === 'sin anfitrion' ? 'NO HAY NADIE CON ESE CODIGO TODAVIA...'
        : `ESPERANDO QUE LA COMPU EMPIECE LA FIESTA...${net.hostPlayers ? `  (${net.hostPlayers} CONECTADOS)` : ''}`;
      pxText(ctx, msg, W / 2, 256, '#cfd6ff', 'center', 8);
      const b = this.buttons;
      this.drawButton(ctx, b.change, 'CAMBIAR PERSONAJE', '#5dff9a');
      this.drawButton(ctx, b.leave, 'SALIR DE LA SALA', '#ff7a6a');
      return;
    }
    this.ensureStage(s.st, s.ww);
    this.lavaView = s.lv || null;
    // suavizado entre la foto anterior y la actual
    const dtSnap = Math.max(16, net.snapAt - net.prevAt);
    const k = Math.min(1, (performance.now() - net.snapAt) / dtSnap);
    const prev = net.prevSnap;
    const fighters = s.f.map((a, i) => this.mock(a, prev && prev.f && prev.f[i], k, s.tp));
    // botones con los nombres de MIS poderes
    const mySlot = net.mySlot !== null ? net.mySlot : (s.mt !== 'party' ? 1 : -1);
    const me = fighters.find((f) => f.slot === mySlot && !f.def.boss);
    if (me && this.game.touch && me.def.id !== this.lastFighterId) { this.lastFighterId = me.def.id; this.game.touch.setFighter(me.def); }

    // cámara propia: sigue a MI luchador (si no estoy en la pelea, la de la compu)
    let target = s.cx;
    if (me) target = Math.max(0, Math.min(CONFIG.WORLD_WIDTH - W, me.x - W / 2));
    this.camX = this.camX === null ? target : this.camX + (target - this.camX) * 0.18;
    const camX = Math.round(this.camX);
    // 3D: cámara detrás de MI luchador
    const lk0 = this.lavaView && this.lavaView.k;
    if (lk0 > 0.5 && me) { this.chase = followChase(this.chase, me, !this.chase); setChase(this.chase); } else { this.chase = null; setChase(null); }
    this.stage.drawBack(ctx, camX, time);
    ctx.save();
    ctx.translate(-camX, 0);
    this.syncEffects(s);
    this.level.drawDynamic(ctx);
    if (s.sw !== undefined) drawForestWall(ctx, s.sw === 9 ? 5 : s.sw, s.sw === 9, time);
    this.portals.draw(ctx, time);
    const world = { level: this.level, cpuEnabled: false };
    const lk = this.lavaView && this.lavaView.k;
    if (lk > 0) {
      // mundo 3D: cada uno a su profundidad (los de atrás primero)
      const P = this.chase ? chaseProj(this.chase) : makeProj(camX, lk);
      const dep = (f) => (P.chase ? P.depth(f.x, f.z) : f.z);
      for (const f of [...fighters].sort((a, b) => dep(b) - dep(a))) {
        const q = P(f.x, f.y, f.z);
        if (q.behind || (P.chase && q.d < 60)) continue;
        if (P.chase && f === me && this.chase.fp > 0.7) continue;
        ctx.save();
        ctx.translate(q.x + camX, q.y);
        ctx.scale(q.s, q.s);
        ctx.translate(-f.x, -f.y);
        drawFighter(ctx, f, time, world);
        ctx.restore();
      }
    } else for (const f of fighters) drawFighter(ctx, f, time, world);
    // en 3D: proyectiles y efectos a la profundidad del luchador más cercano
    let xf = null;
    let zAt = null;
    if (lk > 0) {
      const P = this.chase ? chaseProj(this.chase) : makeProj(camX, lk);
      xf = (c, x, y, z) => {
        const q = P(x, y, z || 0);
        if (q.behind || (P.chase && q.d < 60)) return false;
        c.translate(q.x + camX, q.y);
        c.scale(q.s, q.s);
        c.translate(-x, -y);
      };
      zAt = (x, y) => {
        let best = null;
        let bd = 1e9;
        for (const f of fighters) { const d = Math.abs(f.x - x) + Math.abs(f.y - 30 - y); if (d < bd) { bd = d; best = f; } }
        return best ? best.z || 0 : 0;
      };
    }
    for (const p of s.p || []) {
      if (xf) { ctx.save(); if (xf(ctx, p[0] === 'L' ? p[1] : p[0], p[0] === 'L' ? p[2] : p[1], zAt(p[0], p[1])) === false) { ctx.restore(); continue; } }
      if (p[0] === 'L') {
        const big = p[5];
        glowLine(ctx, p[1], p[2], p[3], p[4], big ? 22 : 8, '#ff3a2a', 0.85);
        pxLine(ctx, p[1], p[2], p[3], p[4], big ? 10 : 3, '#ff4a2a');
        pxLine(ctx, p[1], p[2], p[3], p[4], big ? 4 : 1, '#fff2c8');
      } else if (p[4] === 'n') {
        drawNacho(ctx, { x: p[0], y: p[1], age: time * 60 }, time);
      } else if (p[4] === 'c') {
        drawCarrot(ctx, p[0], p[1], 1, 1, false);
      } else {
        glow(ctx, p[0], p[1], p[2] * 2.4, p[3], 0.55);
        pxCircle(ctx, p[0], p[1], p[2], p[3]);
      }
      if (xf) ctx.restore();
    }
    this.effects.draw(ctx, xf, zAt);
    // número de cada uno sobre su cabeza (el mío dice VOS)
    if (!(lk > 0)) drawNameTags(ctx, fighters.filter((f) => !f.def.boss && !f.def.zombie), me ? me.slot : -1);
    ctx.restore();
    this.stage.drawFront(ctx, camX, time);
    if (this.chase) drawFPHands(ctx, me, this.chase, time);
    atmosphere(ctx, W, H, this.stage.def.tint);

    // mundo de lava: su propio HUD
    if (s.lv) {
      drawLavaHud(ctx, s.lv, time, (s.lp || []).map((i) => fighters[i]).filter(Boolean), true);
      pxText(ctx, `SALA ${net.code}${me ? ` · VOS SOS J${me.playerNum}` : ''}`, W - 6, H - 12, '#8da2ff', 'right', 8, null);
      this.drawLevelUp(ctx);
      return;
    }
    // barras de vida
    const n = fighters.length;
    const wins = s.w || [];
    if (n > 3) drawRoster(ctx, fighters, wins, (f) => (f.def.boss ? 'JEFE' : `J${f.playerNum}`), me ? me.slot : -1);
    else {
      const pw = Math.min(200, (W - 20) / n - 8);
      fighters.forEach((f, i) => {
        const label = f.def.boss ? 'JEFE' : f === me ? `VOS ${f.playerName || 'J' + f.playerNum}` : (f.playerName || `J${f.playerNum}`);
        drawPanel(ctx, f, 10 + i * (pw + 8), 6, label, wins[f.slot] || 0, time, pw);
      });
    }
    const mid = H / 2 - 40;
    const texts = { intro: s.mt === 'boss' ? '¡PREPARATE!' : `RONDA ${s.rd}`, ko: 'K.O.', win: '¡GANASTE!', lose: 'PERDISTE', next: '¡JEFE DERROTADO!' };
    if (texts[s.rs] && !(s.rs === 'intro' && CONFIG.ROUND_INTRO_TICKS - s.rt >= 50)) {
      pxText(ctx, texts[s.rs], W / 2, mid, '#ffd84a', 'center', 24, '#7a1a10');
    } else if (s.rs === 'intro') pxText(ctx, '¡PELEA!', W / 2, mid, '#ffd84a', 'center', 32, '#7a1a10');
    if (!me && s.mt === 'party') pxText(ctx, 'ESTA PELEA EMPEZO SIN VOS: ENTRAS EN LA PROXIMA', W / 2, H - 70, '#ffd84a', 'center', 8);
    pxText(ctx, `SALA ${net.code}${me ? ` · VOS SOS J${me.playerNum} · NIVEL ${myLevel()}` : ''}`, W - 6, n > 3 ? 52 : 50, '#8da2ff', 'right', 8, null);
    // animación de Eutanasio comiendo la zanahoria dorada (encima de todo)
    if (s.cs) drawBunnyCutscene(ctx, s.cs[0] + k * 3, fighters[s.cs[1]] && fighters[s.cs[1]].def, time);
    this.drawLevelUp(ctx);
  }

  // aviso grande cuando este celular sube de nivel
  drawLevelUp(ctx) {
    const up = this.game.net.levelUp;
    if (!up || performance.now() > up.until) return;
    pxText(ctx, `¡SUBISTE A NIVEL ${up.level}!`, CONFIG.WIDTH / 2, 96, '#5dff9a', 'center', 16, '#0c3a1c');
  }
}
