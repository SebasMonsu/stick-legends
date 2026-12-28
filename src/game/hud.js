import { CONFIG } from '../config.js';
import { pxRect, pxText } from '../render/pixel.js';
import { drawStickmanHD } from '../render/stickman.js';
import { shade } from '../render/color.js';

import { WEAPON_NAMES } from '../powers/weapons.js';

const HELP = [
  'P1 A/D mover W saltar F golpe G impulso E poder Q poder 2 R volar',
  'P2 flechas K golpe L impulso J poder U poder 2 I volar',
  'P3 numerico 4/6 mover 8 saltar 7 golpe 9 impulso 1 poder 3 poder 2 0 volar',
  'Volando: W sube, S baja.  S+W baja de una plataforma',
  'Esc menu  C cpu/jugador  P pausa  H ayuda  Doble clic: pantalla',
];

// texto corto del estado del poder de cada luchador
function statusLabel(f, game) {
  if (f.invisible > 0) return `INVISIBLE ${Math.ceil(f.invisible / 60)}S`;
  if (f.shield > 0) return `ESCUDO ${Math.ceil(f.shield / 60)}S`;
  if (f.poison) return 'ENVENENADO';
  if (f.riding > 0) return `MOTO ${Math.ceil(f.riding / 60)}S`;
  if (f.plane > 0) return `AVION ${Math.ceil(f.plane / 60)}S`;
  if (f.buff) return `${f.buff.label} ${Math.ceil(f.buff.ticks / 60)}S`;
  if (f.stats.wallWalk && f.grav !== 'down') return `GRAVEDAD ${Math.ceil((f.stats.wallTime - f.wallTicks) / 60)}S`;
  if (f.weapon === 'blaster') return f.reload > 0 ? `RECARGA ${Math.ceil(f.reload / 60)}S` : `BLASTER ${f.ammo ?? 3}`;
  if (f.weapon) return WEAPON_NAMES[f.weapon];
  for (const [name, t] of Object.entries(f.cooldowns)) {
    const label = (f.moves[name] && f.moves[name].label) || (f.def.cooldownLabels && f.def.cooldownLabels[name]);
    if (t > 0 && label) return `${label} ${Math.ceil(t / 60)}S`;
  }
  if (f.flying) return 'VOLANDO';
  if (f.grav !== 'down') return 'GRAVEDAD!';
  for (const [name, m] of Object.entries(f.moves)) {
    if (m.oncePerMatch && game.usedOnce.has(`${f.slot}:${f.def.id}:${name}`)) return `${m.label} USADO`;
  }
  return '';
}

// Barra inclinada (paralelogramo) dibujada fila por fila.
function slantRect(ctx, x, y, w, h, color, slant, flip) {
  ctx.fillStyle = color;
  for (let r = 0; r < h; r++) {
    const o = Math.round((h - 1 - r) * slant);
    ctx.fillRect(flip ? x - o : x + o, y + r, w, 1);
  }
}

// Panel compacto de un luchador (modo FIESTA de 3 y pantalla del celular)
export function drawPanel(ctx, f, x, y, label, wins, time, w = 196) {
  pxRect(ctx, x - 1, y - 1, w + 2, 38, 'rgba(12,12,18,0.85)');
  pxRect(ctx, x + 1, y + 1, 26, 26, shade(f.def.colors.accent, -0.55));
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 1, y + 1, 26, 26);
  ctx.clip();
  drawStickmanHD(ctx, f.def, x + 13, y + 60, 1, 'idle', time, 0, { scale: 1.6, globalTime: time });
  ctx.restore();
  const name = (f.def.shortName || f.def.name).toUpperCase();
  pxText(ctx, `${label} ${name}`, x + 31, y + 2, '#ffffff', 'left', 8);
  const bw = w - 34;
  const ratio = Math.max(0, f.health / f.stats.maxHealth);
  pxRect(ctx, x + 31, y + 13, bw, 8, '#3a1418');
  const color = f.isKO ? '#555' : ratio > 0.5 ? '#3fd45c' : ratio > 0.25 ? '#f2c230' : '#ec3b2f';
  pxRect(ctx, x + 31, y + 13, Math.round(bw * ratio), 8, color);
  pxRect(ctx, x + 31, y + 13, Math.round(bw * ratio), 2, shade(color, 0.4));
  pxRect(ctx, x + 31, y + 24, Math.round(bw * 0.6 * (f.energy / 100)), 2, '#ffd84a');
  for (let i = 0; i < (wins || 0); i++) pxRect(ctx, x + w - 8 - i * 9, y + 24, 6, 6, '#ffd84a');
}

// FIESTA grande (4 a 20 luchadores): barritas chicas en 2 filas
export function drawRoster(ctx, fighters, wins, tagOf, mineSlot = -1, top = 4) {
  const n = fighters.length;
  const cols = Math.min(10, Math.ceil(n / 2));
  const w = Math.floor((CONFIG.WIDTH - 12) / cols) - 4;
  const sorted = [...fighters].sort((a, b) => (a.playerNum || a.slot + 1) - (b.playerNum || b.slot + 1));
  sorted.forEach((f, i) => {
    const x = 6 + (i % cols) * (w + 4);
    const y = top + Math.floor(i / cols) * 22;
    const mine = f.slot === mineSlot;
    pxRect(ctx, x, y, w, 20, mine ? 'rgba(90,70,10,0.9)' : 'rgba(12,12,18,0.82)');
    pxRect(ctx, x, y, 3, 20, f.def.colors.accent);
    pxText(ctx, (f.playerName || tagOf(f).split('·')[0]) + ' ' + (f.def.shortName || f.def.name).toUpperCase().slice(0, Math.max(3, Math.floor((w - 30) / 8))), x + 5, y + 2, mine ? '#ffd84a' : '#ffffff', 'left', 8, null);
    const ratio = Math.max(0, f.health / f.stats.maxHealth);
    const color = f.isKO ? '#555' : ratio > 0.5 ? '#3fd45c' : ratio > 0.25 ? '#f2c230' : '#ec3b2f';
    pxRect(ctx, x + 5, y + 13, w - 9, 4, '#3a1418');
    pxRect(ctx, x + 5, y + 13, Math.round((w - 9) * ratio), 4, color);
    for (let k = 0; k < (wins[f.slot] || 0); k++) pxRect(ctx, x + w - 6 - k * 5, y + 3, 3, 3, '#ffd84a');
  });
}

// número de cada jugador flotando sobre su cabeza (en el mundo, antes de restaurar la cámara)
export function drawNameTags(ctx, fighters, mineSlot = -1) {
  for (const f of fighters) {
    if (f.isKO || f.invisible > 0) continue;
    const h = f.hurtbox;
    const mine = f.slot === mineSlot;
    const lv = f.level ? ` NV${f.level}` : '';
    const who = f.playerName || `J${f.playerNum || f.slot + 1}`;
    const label = (mine ? `VOS ${who}` : who) + lv;
    const x = h.x + h.w / 2;
    const y = h.y - 16;
    const w = label.length * 8 + 6;
    pxRect(ctx, x - w / 2, y - 2, w, 12, mine ? '#ffd84a' : 'rgba(12,12,18,0.75)');
    pxText(ctx, label, x, y, mine ? '#1a1a24' : f.def.colors.accent, 'center', 8, null);
    if (mine) pxRect(ctx, x - 3, y + 10, 6, 4, '#ffd84a');
  }
}

export class Hud {
  drawNameTags(ctx, fighters, mineSlot) { drawNameTags(ctx, fighters, mineSlot); }

  constructor() {
    this.showHelp = true;
  }

  drawPlayer(ctx, f, left, game) {
    const W = 236;
    const H = 12;
    const S = 0.6;
    const y = 14;
    const portrait = 34;
    const px = left ? 8 : CONFIG.WIDTH - 8 - portrait;
    const bx = left ? px + portrait + 4 : px - 4 - W;
    const flip = !left;
    const accent = f.def.colors.accent;

    // retrato del personaje (dibujado con su propio stickman)
    pxRect(ctx, px - 2, y - 6, portrait + 4, portrait + 4, '#0c0c12');
    pxRect(ctx, px, y - 4, portrait, portrait, shade(accent, -0.55));
    pxRect(ctx, px, y - 4, portrait, 2, accent);
    ctx.save();
    ctx.beginPath();
    ctx.rect(px, y - 4, portrait, portrait);
    ctx.clip();
    drawStickmanHD(ctx, f.def, px + portrait / 2 - 2, y + 74, left ? 1 : -1, 'idle', game.time, 0, { scale: 2.1, globalTime: game.time });
    ctx.restore();

    // marco + fondo + vida fantasma + vida
    const ratio = f.health / f.stats.maxHealth;
    const ghost = f.displayHealth / f.stats.maxHealth;
    slantRect(ctx, bx - 2, y - 2, W + 4, H + 4, '#0c0c12', S, flip);
    slantRect(ctx, bx, y, W, H, '#3a1418', S, flip);
    const gw = Math.round(W * ghost);
    const hw = Math.round(W * ratio);
    if (gw > 0) slantRect(ctx, left ? bx + W - gw : bx, y, gw, H, '#fff4e0', S, flip);
    const color = ratio > 0.5 ? '#3fd45c' : ratio > 0.25 ? '#f2c230' : '#ec3b2f';
    if (hw > 0) {
      slantRect(ctx, left ? bx + W - hw : bx, y, hw, H, color, S, flip);
      slantRect(ctx, left ? bx + W - hw : bx, y, hw, 3, shade(color, 0.45), S, flip);
      slantRect(ctx, left ? bx + W - hw : bx, y + H - 3, hw, 3, shade(color, -0.3), S, flip);
    }
    // marcas cada 25%
    for (let i = 1; i < 4; i++) {
      const mx = bx + Math.round((W * i) / 4);
      for (let r = 0; r < H; r++) {
        const o = Math.round((H - 1 - r) * S);
        pxRect(ctx, flip ? mx - o : mx + o, y + r, 1, 1, 'rgba(0,0,0,0.35)');
      }
    }

    // nombre
    const tag = f.def.boss ? 'JEFE' : `${f.playerName || (left ? 'P1' : 'P2')}${f.controller.isCpu ? '·CPU' : f.controller.isRemote && !f.playerName ? '·CEL' : ''}`;
    pxText(ctx, `${tag} ${(f.def.name.length > 18 ? f.def.shortName : f.def.name).toUpperCase()}`, left ? bx + 2 : bx + W - 2, y + H + 6, '#ffffff', left ? 'left' : 'right', 8);

    // rondas ganadas (rombos) y barra de impulso
    if (game.matchType !== 'boss') for (let i = 0; i < CONFIG.ROUNDS_TO_WIN; i++) {
      const won = game.wins[f.slot] > i;
      const cx = left ? bx + W - 8 - i * 12 : bx + 8 + i * 12;
      pxRect(ctx, cx - 4, y + H + 6, 8, 8, '#0c0c12');
      pxRect(ctx, cx - 3, y + H + 7, 6, 6, won ? '#ffd84a' : '#3a3a48');
    }
    // energía para poderes (y vuelo)
    const ex = left ? bx + 2 : bx + W - 102;
    pxRect(ctx, ex - 1, y + H + 17, 102, 5, '#0c0c12');
    pxRect(ctx, ex, y + H + 18, Math.round(100 * (f.energy / 100)), 3, f.energy >= 30 ? '#ffd84a' : '#a08a3a');
    const label = statusLabel(f, game);
    if (label) pxText(ctx, label, left ? ex + 108 : ex - 6, y + H + 16, '#bfe8ff', left ? 'left' : 'right', 8);
  }

  // tarjetita chica: compañero (P2) o el personaje de reserva
  drawMini(ctx, f, x, y, label, game) {
    pxRect(ctx, x, y, 22, 22, '#0c0c12');
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 1, y + 1, 20, 20);
    ctx.clip();
    pxRect(ctx, x + 1, y + 1, 20, 20, shade(f.def.colors.accent, -0.55));
    drawStickmanHD(ctx, f.def, x + 10, y + 52, 1, 'idle', game.time, 0, { scale: 1.4, globalTime: game.time });
    ctx.restore();
    pxText(ctx, `${label} ${f.def.shortName.toUpperCase()}`, x + 26, y + 1, '#ffffff', 'left', 8);
    const ratio = f.health / f.stats.maxHealth;
    pxRect(ctx, x + 26, y + 12, 102, 7, '#0c0c12');
    pxRect(ctx, x + 27, y + 13, Math.round(100 * ratio), 5, f.isKO ? '#444' : ratio > 0.5 ? '#3fd45c' : ratio > 0.25 ? '#f2c230' : '#ec3b2f');
  }

  draw(ctx, game) {
    if (game.lava) {
      game.lava.drawHud(ctx, game);
      if (game.paused) pxText(ctx, 'PAUSA', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2, '#ffffff', 'center', 24);
      return;
    }
    const cx0 = CONFIG.WIDTH / 2;
    if (game.matchType === 'boss') {
      const players = game.fighters.filter((f) => !f.def.boss);
      this.drawPlayer(ctx, players[0], true, game);
      this.drawPlayer(ctx, game.boss, false, game);
      if (players.length > 2) {
        // muchos jugadores contra el jefe: barritas del resto abajo de las barras grandes
        const rest = players.slice(1);
        drawRoster(ctx, rest, [], (f) => `J${f.playerNum || f.slot + 1}${f.controller.isRemote ? '·CEL' : ''}`, -1, 62);
      }
      let my = players.length > 2 ? 62 + Math.ceil((players.length - 1) / Math.min(10, Math.ceil((players.length - 1) / 2))) * 22 : 66;
      if (players[1] && players.length <= 2) { this.drawMini(ctx, players[1], 8, my, 'P2', game); my += 26; }
      const res = game.reserves || [];
      if (res[0]) { this.drawMini(ctx, res[0], 8, my, players[1] ? 'RES P1' : 'RESERVA', game); my += 26; }
      if (res[1]) this.drawMini(ctx, res[1], 8, my, 'RES P2', game);
      pxRect(ctx, cx0 - 24, 8, 48, 22, '#0c0c12');
      pxRect(ctx, cx0 - 22, 10, 44, 18, '#3a1418');
      const total = game.bossDefs ? game.bossDefs.length : 1;
      pxText(ctx, `${(game.bossIndex || 0) + 1}/${total}`, cx0, 15, '#ff6a6a', 'center', 8);
      const mid = CONFIG.HEIGHT / 2 - 40;
      if (game.roundState === 'intro') {
        const t = CONFIG.ROUND_INTRO_TICKS - game.roundTimer;
        if (t < 50) {
          const n = (game.bossIndex || 0) + 1;
          const total = game.bossDefs ? game.bossDefs.length : 1;
          pxText(ctx, n === total ? 'JEFE FINAL' : `JEFE ${n} DE ${total}`, cx0, mid - 10, '#ff6a6a', 'center', 16, '#1a1a24');
          pxText(ctx, game.boss.def.name.toUpperCase(), cx0, mid + 16, '#ffffff', 'center', 16, '#1a1a24');
        }
        else pxText(ctx, '¡PELEA!', cx0, mid, '#ffd84a', 'center', 32, '#7a1a10');
      }
      if (game.roundState === 'next') {
        const nxt = game.bossDefs[game.bossIndex + 1];
        pxText(ctx, '¡JEFE DERROTADO!', cx0, mid, '#ffd84a', 'center', 24, '#7a1a10');
        pxText(ctx, `+30 DE VIDA   SIGUIENTE: ${nxt.name.toUpperCase()}`, cx0, mid + 36, '#ffffff', 'center', 8);
      }
      if (game.roundState === 'win') {
        pxText(ctx, '¡GANASTE!', cx0, mid, '#ffd84a', 'center', 32, '#7a1a10');
        pxText(ctx, `DERROTASTE A LOS ${game.bossDefs.length} JEFES`, cx0, mid + 44, '#ffffff', 'center', 8);
      }
      if (game.roundState === 'lose') {
        pxText(ctx, 'PERDISTE', cx0, mid, '#ff4a3a', 'center', 32, '#2a0a08');
        pxText(ctx, 'EL JEFE GANO ESTA VEZ', cx0, mid + 44, '#ffffff', 'center', 8);
      }
      if (game.paused) pxText(ctx, 'PAUSA', cx0, mid, '#ffffff', 'center', 24);
      this.drawHelp(ctx, game);
      return;
    }
    if (game.matchType === 'party') {
      const tagOf = (f) => `J${f.playerNum || f.slot + 1}${f.controller.isCpu ? '·CPU' : f.controller.isRemote ? '·CEL' : ''}`;
      if (game.fighters.length <= 3) {
        // FIESTA chica: paneles grandes arriba
        game.fighters.forEach((f, i) => drawPanel(ctx, f, 10 + i * 211, 8, tagOf(f), game.wins[f.slot], game.time, 200));
      } else drawRoster(ctx, game.fighters, game.wins, tagOf);
      this.drawCenter(ctx, game, true);
      return;
    }
    const [a, b] = game.fighters;
    this.drawPlayer(ctx, a, true, game);
    this.drawPlayer(ctx, b, false, game);
    this.drawCenter(ctx, game, false);
  }

  drawCenter(ctx, game, party) {

    // centro: número de ronda
    const cx = CONFIG.WIDTH / 2;
    if (party) {
      pxText(ctx, `RONDA ${game.round}`, cx, 50, '#ffd84a', 'center', 8);
    } else {
      pxRect(ctx, cx - 18, 8, 36, 22, '#0c0c12');
      pxRect(ctx, cx - 16, 10, 32, 18, '#22222e');
      pxText(ctx, `R${game.round}`, cx, 15, '#ffd84a', 'center', 8);
    }

    const mid = CONFIG.HEIGHT / 2 - 40;
    if (game.roundState === 'intro') {
      const t = CONFIG.ROUND_INTRO_TICKS - game.roundTimer;
      if (t < 50) pxText(ctx, `RONDA ${game.round}`, cx, mid, '#ffffff', 'center', 24, '#1a1a24');
      else pxText(ctx, '¡PELEA!', cx, mid, '#ffd84a', 'center', 32, '#7a1a10');
    }
    if (game.roundState === 'ko') {
      pxText(ctx, 'K.O.', cx, mid, '#ff4a3a', 'center', 40, '#2a0a08');
      const winner = game.fighters.find((f) => !f.isKO);
      if (winner) {
        const match = game.wins[winner.slot] >= CONFIG.ROUNDS_TO_WIN;
        pxText(ctx, match ? `¡${winner.def.name.toUpperCase()} GANA LA PELEA!` : `GANA ${winner.def.name.toUpperCase()}`,
          cx, mid + 52, '#ffffff', 'center', 8);
      }
    }
    if (game.paused) pxText(ctx, 'PAUSA', cx, mid, '#ffffff', 'center', 24);
    if (game.practice) {
      pxRect(ctx, cx - 170, 58, 340, 14, 'rgba(12,12,18,0.8)');
      pxText(ctx, 'MODO PRUEBA · NO GANAS DINERO · ESC: VOLVER', cx, 61, '#5dff9a', 'center', 8, null);
    }

    this.drawHelp(ctx, game);
  }

  drawHelp(ctx, game) {
    if (this.showHelp && game.time < (this.helpUntil ?? Infinity)) {
      const help = game.matchType === 'party' ? HELP : HELP.filter((l) => !l.startsWith('P3'));
      const hh = help.length * 10 + 4;
      pxRect(ctx, 0, CONFIG.HEIGHT - hh, CONFIG.WIDTH, hh, 'rgba(0,0,0,0.6)');
      help.forEach((line, i) => pxText(ctx, line, 6, CONFIG.HEIGHT - hh + 3 + i * 10, i === help.length - 1 ? '#ffd84a' : '#e8e8e8', 'left', 8, null));
    }

  }

  // En la compu, el teclado solo responde si la página tiene el foco.
  drawFocusHint(ctx) {
    const cx = CONFIG.WIDTH / 2;
    pxRect(ctx, cx - 150, 150, 300, 26, 'rgba(0,0,0,0.8)');
    pxText(ctx, 'HACE CLIC AQUI PARA JUGAR', cx, 159, '#ffd84a', 'center', 8);
  }
}
