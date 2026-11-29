import { CONFIG } from '../config.js';

// Escenario. Si existe assets/backgrounds/escenario.png se usa esa imagen (480x270);
// si no, se genera un fondo pixel art procedural (una sola vez, en un canvas aparte).
export class Stage {
  constructor(backgroundImage = null) {
    this.image = backgroundImage;
    this.cache = document.createElement('canvas');
    this.cache.width = CONFIG.WIDTH;
    this.cache.height = CONFIG.HEIGHT;
    this.render(this.cache.getContext('2d'));
  }

  render(ctx) {
    const W = CONFIG.WIDTH;
    const H = CONFIG.HEIGHT;
    const G = CONFIG.GROUND_Y;
    ctx.imageSmoothingEnabled = false;

    if (this.image) {
      ctx.drawImage(this.image, 0, 0, W, H);
      return;
    }

    // cielo en bandas (degradé "pixelado")
    const sky = ['#f3efe6', '#ece6da', '#e4dccd', '#dbd1c0', '#d0c5b3', '#c4b8a6'];
    const band = Math.ceil(G / sky.length);
    sky.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * band, W, band); });

    // sol
    ctx.fillStyle = '#f6d9a8';
    for (let y = -14; y <= 14; y++) {
      const hw = Math.floor(Math.sqrt(196 - y * y));
      ctx.fillRect(380 - hw, 60 + y, hw * 2, 1);
    }

    // edificios lejanos (con semilla fija para que siempre sea igual)
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const layers = [
      { color: '#b9ad9c', win: '#cbbfae', minH: 40, maxH: 110, y: G - 6 },
      { color: '#a0937f', win: '#b3a691', minH: 20, maxH: 70, y: G - 2 },
    ];
    for (const L of layers) {
      let x = -10;
      while (x < W) {
        const w = 18 + Math.floor(rnd() * 34);
        const h = L.minH + Math.floor(rnd() * (L.maxH - L.minH));
        ctx.fillStyle = L.color;
        ctx.fillRect(x, L.y - h, w, h);
        ctx.fillStyle = L.win;
        for (let wy = L.y - h + 5; wy < L.y - 6; wy += 7) {
          for (let wx = x + 3; wx < x + w - 3; wx += 5) if (rnd() < 0.55) ctx.fillRect(wx, wy, 2, 3);
        }
        x += w + 2 + Math.floor(rnd() * 6);
      }
    }

    // suelo
    ctx.fillStyle = '#3d3a36';
    ctx.fillRect(0, G, W, H - G);
    ctx.fillStyle = '#5a554e';
    ctx.fillRect(0, G, W, 2);
    ctx.fillStyle = '#2e2b28';
    for (let x = 0; x < W; x += 24) ctx.fillRect(x + ((Math.floor(x / 24) % 2) * 12), G + 8, 10, 1);
    for (let x = 6; x < W; x += 31) ctx.fillRect(x, G + 20, 14, 1);
    ctx.fillStyle = '#4a4640';
    for (let x = 0; x < W; x += 3) if (rnd() < 0.3) ctx.fillRect(x, G + 2 + Math.floor(rnd() * 30), 1, 1);
  }

  draw(ctx) {
    ctx.drawImage(this.cache, 0, 0);
  }
}
