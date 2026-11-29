import { CONFIG } from '../config.js';
import { BINDINGS } from '../input/bindings.js';
import { pxRect, pxText } from '../render/pixel.js';

// Primera pantalla: ¿jugás en computadora o en celular?
const CARD_W = 220;
const CARD_H = 170;
const CARDS = [
  { mode: 'pc', title: 'COMPUTADORA', lines: ['Teclado o joystick', 'Contra CPU o 2 jugadores'] },
  { mode: 'mobile', title: 'CELULAR', lines: ['Botones en pantalla', 'Solo contra la CPU'] },
];

export class DeviceScreen {
  constructor(game, preferMobile) {
    this.game = game;
    this.cursor = preferMobile ? 1 : 0;
  }

  rect(i) {
    const total = CARDS.length * CARD_W + 30;
    return { x: (CONFIG.WIDTH - total) / 2 + i * (CARD_W + 30), y: 92, w: CARD_W, h: CARD_H };
  }

  update() {
    const kb = this.game.keyboard;
    const m = BINDINGS.menu;
    if (kb.wasPressed(m.left)) this.cursor = 0;
    if (kb.wasPressed(m.right)) this.cursor = 1;
    if (kb.wasPressed(m.confirm)) this.game.chooseMode(CARDS[this.cursor].mode);
  }

  onPointer(x, y) {
    CARDS.forEach((c, i) => {
      const r = this.rect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) this.game.chooseMode(c.mode);
    });
  }

  drawIcon(ctx, mode, cx, cy) {
    if (mode === 'pc') {
      pxRect(ctx, cx - 34, cy - 30, 68, 44, '#0c0c12');
      pxRect(ctx, cx - 31, cy - 27, 62, 38, '#7fd4ff');
      pxRect(ctx, cx - 31, cy - 27, 62, 6, '#bfe8ff');
      pxRect(ctx, cx - 6, cy + 14, 12, 8, '#0c0c12');
      pxRect(ctx, cx - 40, cy + 22, 80, 10, '#0c0c12');
      for (let i = 0; i < 9; i++) pxRect(ctx, cx - 37 + i * 8, cy + 24, 6, 2, '#5a6080');
      for (let i = 0; i < 9; i++) pxRect(ctx, cx - 37 + i * 8, cy + 28, 6, 2, '#5a6080');
    } else {
      pxRect(ctx, cx - 18, cy - 34, 36, 66, '#0c0c12');
      pxRect(ctx, cx - 15, cy - 28, 30, 52, '#7fd4ff');
      pxRect(ctx, cx - 15, cy - 28, 30, 8, '#bfe8ff');
      pxRect(ctx, cx - 4, cy + 26, 8, 3, '#5a6080');
      pxRect(ctx, cx - 10, cy + 10, 6, 6, '#ffd84a');
      pxRect(ctx, cx + 4, cy + 10, 6, 6, '#c78bff');
    }
  }

  draw(ctx, time) {
    const W = CONFIG.WIDTH;
    const H = CONFIG.HEIGHT;
    pxRect(ctx, 0, 0, W, H, '#161b34');
    ctx.fillStyle = '#20274a';
    for (let x = 0; x < W; x += 16) ctx.fillRect(x, 0, 1, H);
    for (let y = 0; y < H; y += 16) ctx.fillRect(0, y, W, 1);
    pxText(ctx, 'STICK LEGENDS', W / 2, 18, '#ffd84a', 'center', 24, '#7a1a10');
    pxText(ctx, '¿DONDE ESTAS JUGANDO?', W / 2, 60, '#ffffff', 'center', 8);
    CARDS.forEach((c, i) => {
      const r = this.rect(i);
      const on = i === this.cursor;
      const bob = on ? Math.round(Math.sin(time * 6)) - 1 : 0;
      pxRect(ctx, r.x - 3, r.y - 3 + bob, r.w + 6, r.h + 6, on ? '#ffd84a' : '#0c0c12');
      pxRect(ctx, r.x, r.y + bob, r.w, r.h, '#1d2340');
      this.drawIcon(ctx, c.mode, r.x + r.w / 2, r.y + 60 + bob);
      pxText(ctx, c.title, r.x + r.w / 2, r.y + 108 + bob, on ? '#ffd84a' : '#ffffff', 'center', 8);
      c.lines.forEach((l, k) => pxText(ctx, l, r.x + r.w / 2, r.y + 128 + k * 12 + bob, '#cfd6ff', 'center', 8, null));
    });
    pxText(ctx, 'Toca o hace clic en una opcion', W / 2, 300, '#8da2ff', 'center', 8, null);
  }
}
