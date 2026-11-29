import { CONFIG } from '../config.js';
import { pxRect, pxText } from '../render/pixel.js';

const HELP = [
  'P1: A/D mover  W/Espacio saltar  F atacar  G/Shift impulso  E especial  Q cambiar pj',
  'P2: Flechas  K atacar  L impulso  J especial  O cambiar pj',
  'C: CPU on/off   R: reiniciar   B: hitboxes   P: pausa   H: ocultar ayuda',
];

export class Hud {
  constructor() {
    this.showHelp = true;
  }

  drawBar(ctx, f, left) {
    const W = 180;
    const x = left ? 10 : CONFIG.WIDTH - 10 - W;
    const y = 10;
    const ratio = f.health / f.stats.maxHealth;
    const ghost = f.displayHealth / f.stats.maxHealth;
    pxRect(ctx, x - 1, y - 1, W + 2, 10, '#000');
    pxRect(ctx, x, y, W, 8, '#3a1414');
    const gw = Math.round(W * ghost);
    const hw = Math.round(W * ratio);
    pxRect(ctx, left ? x : x + W - gw, y, gw, 8, '#f4f4f4');
    const color = ratio > 0.5 ? '#3ad65a' : ratio > 0.25 ? '#f2c230' : '#e8392e';
    pxRect(ctx, left ? x : x + W - hw, y, hw, 8, color);
    pxRect(ctx, left ? x : x + W - hw, y, hw, 2, 'rgba(255,255,255,0.35)');

    // color del personaje como "retrato"
    const cx = left ? x : x + W - 10;
    pxRect(ctx, cx, y + 11, 10, 10, '#000');
    pxRect(ctx, cx + 1, y + 12, 8, 8, f.def.colors.body);
    pxRect(ctx, cx + 1, y + 18, 8, 2, f.def.colors.accent);
    const tag = `${left ? 'P1' : 'P2'}${f.controller.isCpu ? ' CPU' : ''}`;
    pxText(ctx, `${tag}  ${f.def.name}`, left ? x + 13 : x + W - 13, y + 12, '#ffffff', left ? 'left' : 'right');

    // indicador de impulso disponible
    const ready = f.dashCooldown <= 0;
    pxRect(ctx, left ? x : x + W - 30, y + 24, 30, 2, '#000');
    const k = ready ? 1 : 1 - f.dashCooldown / f.stats.dashCooldown;
    pxRect(ctx, left ? x : x + W - 30, y + 24, Math.round(30 * k), 2, ready ? '#7fd4ff' : '#4a6a80');
  }

  draw(ctx, game) {
    const [a, b] = game.fighters;
    this.drawBar(ctx, a, true);
    this.drawBar(ctx, b, false);

    if (game.roundState === 'ko') {
      const winner = game.fighters.find((f) => !f.isKO);
      pxText(ctx, 'K.O.!', CONFIG.WIDTH / 2, 90, '#ff4a3a', 'center', 24);
      if (winner) pxText(ctx, `Gana ${winner.def.name}`, CONFIG.WIDTH / 2, 120, '#ffffff', 'center');
    }
    if (game.paused) pxText(ctx, 'PAUSA', CONFIG.WIDTH / 2, 100, '#ffffff', 'center', 16);

    if (this.showHelp) {
      pxRect(ctx, 0, CONFIG.HEIGHT - 30, CONFIG.WIDTH, 30, 'rgba(0,0,0,0.55)');
      HELP.forEach((line, i) => pxText(ctx, line, 4, CONFIG.HEIGHT - 29 + i * 9, '#e8e8e8', 'left', 7));
    }
  }
}
