import { CONFIG } from '../config.js';
import { CHARACTERS } from '../characters/index.js';
import { buildBosses } from '../characters/boss.js';
import { STAGES } from '../stages/index.js';
import { buildCustomStage } from '../stages/custom.js';
import { Stage } from './stage.js';
import { Level } from './level.js';
import { GRAVITY_DIRS } from './fighter.js';
import { drawFighter } from '../render/fighterRenderer.js';
import { pxRect, pxText, pxCircle, pxLine } from '../render/pixel.js';
import { glow, glowLine, atmosphere } from '../render/light.js';
import { drawPanel } from './hud.js';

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
  }

  defFor(id, tp) {
    const c = CHARACTERS.find((x) => x.id === id);
    if (c) return c;
    const key = tp ? 2 : 1;
    if (!this.bossCache[key]) this.bossCache[key] = buildBosses(!!tp);
    return this.bossCache[key].find((x) => x.id === id) || CHARACTERS[0];
  }

  ensureStage(st) {
    const key = JSON.stringify(st);
    if (key === this.stageKey) return;
    this.stageKey = key;
    let def;
    if (typeof st === 'number') def = STAGES[st] || STAGES[0];
    else {
      const pieces = (st.pc || []).map(([x, y, w, h, ow, ty]) => ({ x, y, w, h, oneWay: !!ow, type: ty === 1 ? 'spikes' : ty === 2 ? 'bounce' : null }));
      def = buildCustomStage({ name: 'Mapa', theme: st.th | 0, pieces });
    }
    this.stage = new Stage(def);
    this.level = new Level(def.geometry);
  }

  // arma un "luchador de mentira" con lo necesario para dibujarlo
  mock(a, b, k, tp) {
    const [id, x0, y0, facing, g, anim, at, prog, hp, max, flags, slot, en, weapon, hidden] = a;
    let x = x0;
    let y = y0;
    if (b && b[0] === id && Math.abs(b[1] - x0) < 120) { x = b[1] + (x0 - b[1]) * k; y = b[2] + (y0 - b[2]) * k; }
    const def0 = this.defFor(id, tp);
    const phase2 = !!(flags & 16);
    const def = phase2 ? { ...def0, colors: def0.colors2 || def0.colors, renderScale: (def0.renderScale || 2.25) * 1.12 } : def0;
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
      shieldColor: '#7fd4ff', frozen: flags & 8 ? 10 : 0, phase2, riding: flags & 32 ? 1 : 0, plane: flags & 64 ? 1 : 0,
      weapon: weapon || null, hidden: new Set(hidden ? String(hidden).split(',') : []),
      get hurtbox() { return hurtbox(); },
      get center() { const h = hurtbox(); return { x: h.x + h.w / 2, y: h.y + h.h / 2 }; },
      health: hp, displayHealth: hp, stats: { maxHealth: max }, energy: en, slot, isKO: anim === 'ko',
      controller: {},
    };
  }

  draw(ctx, time) {
    const net = this.game.net;
    const W = CONFIG.WIDTH;
    const H = CONFIG.HEIGHT;
    const s = net.hostSnap;
    if (!s) {
      pxRect(ctx, 0, 0, W, H, '#161b34');
      pxText(ctx, `SALA ${net.code || ''}`, W / 2, 110, '#ffd84a', 'center', 24, '#7a1a10');
      pxText(ctx, `SOS EL JUGADOR ${net.padSlot + 1}`, W / 2, 150, '#ffffff', 'center', 16);
      const msg = net.hostMenu === 'sin anfitrion' ? 'NO HAY NADIE CON ESE CODIGO TODAVIA...' : 'ESPERANDO QUE LA COMPU EMPIECE LA PELEA...';
      pxText(ctx, msg, W / 2, 190, '#cfd6ff', 'center', 8);
      pxText(ctx, 'Esc / MENU: salir de la sala', W / 2, 300, '#8da2ff', 'center', 8, null);
      return;
    }
    this.ensureStage(s.st);
    // suavizado entre la foto anterior y la actual
    const dtSnap = Math.max(16, net.snapAt - net.prevAt);
    const k = Math.min(1, (performance.now() - net.snapAt) / dtSnap);
    const prev = net.prevSnap;
    const fighters = s.f.map((a, i) => this.mock(a, prev && prev.f && prev.f[i], k, s.tp));
    // botones con los nombres de MIS poderes
    const me = fighters.find((f) => f.slot === net.padSlot && !f.def.boss);
    if (me && this.game.touch && me.def.id !== this.lastFighterId) { this.lastFighterId = me.def.id; this.game.touch.setFighter(me.def); }

    const camX = s.cx;
    this.stage.drawBack(ctx, camX, time);
    ctx.save();
    ctx.translate(-camX, 0);
    const world = { level: this.level, cpuEnabled: false };
    for (const f of fighters) drawFighter(ctx, f, time, world);
    for (const p of s.p || []) {
      if (p[0] === 'L') {
        const big = p[5];
        glowLine(ctx, p[1], p[2], p[3], p[4], big ? 22 : 8, '#ff3a2a', 0.85);
        pxLine(ctx, p[1], p[2], p[3], p[4], big ? 10 : 3, '#ff4a2a');
        pxLine(ctx, p[1], p[2], p[3], p[4], big ? 4 : 1, '#fff2c8');
      } else {
        glow(ctx, p[0], p[1], p[2] * 2.4, p[3], 0.55);
        pxCircle(ctx, p[0], p[1], p[2], p[3]);
      }
    }
    // marca sobre MI personaje
    if (me) {
      const h = me.hurtbox;
      pxText(ctx, `J${net.padSlot + 1}`, h.x + h.w / 2, h.y - 14, '#ffd84a', 'center', 8);
    }
    ctx.restore();
    this.stage.drawFront(ctx, camX, time);
    atmosphere(ctx, W, H, this.stage.def.tint);

    // barras de vida
    const n = fighters.length;
    const pw = Math.min(200, (W - 20) / n - 8);
    fighters.forEach((f, i) => {
      const label = f.def.boss ? 'JEFE' : `J${f.slot + 1}`;
      drawPanel(ctx, f, 10 + i * (pw + 8), 6, label, s.w ? s.w[f.slot] : 0, time, pw);
    });
    const mid = H / 2 - 40;
    const texts = { intro: s.mt === 'boss' ? '¡PREPARATE!' : `RONDA ${s.rd}`, ko: 'K.O.', win: '¡GANASTE!', lose: 'PERDISTE', next: '¡JEFE DERROTADO!' };
    if (texts[s.rs] && !(s.rs === 'intro' && CONFIG.ROUND_INTRO_TICKS - s.rt >= 50)) {
      pxText(ctx, texts[s.rs], W / 2, mid, '#ffd84a', 'center', 24, '#7a1a10');
    } else if (s.rs === 'intro') pxText(ctx, '¡PELEA!', W / 2, mid, '#ffd84a', 'center', 32, '#7a1a10');
    pxText(ctx, `SALA ${net.code} · J${net.padSlot + 1}`, W - 6, 50, '#8da2ff', 'right', 8, null);
  }
}
