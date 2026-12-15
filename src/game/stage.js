import { CONFIG } from '../config.js';
import { rng } from '../render/paint.js';

// Escenario con capas de parallax. Cada capa se pinta UNA sola vez en un canvas
// aparte (rápido) y después solo se desplaza según la cámara.
// Si existe assets/backgrounds/escenario.png, se usa esa imagen como fondo
// (si es más ancha que 640, se desplaza con la cámara).
export class Stage {
  constructor(def, backgroundImage = null) {
    this.def = def;
    this.name = def.name;
    this.back = [];
    this.front = [];
    this.geometry = def.geometry;
    if (backgroundImage) {
      const extra = backgroundImage.width - CONFIG.WIDTH;
      const range = CONFIG.WORLD_WIDTH - CONFIG.WIDTH;
      this.back.push({ canvas: backgroundImage, parallax: extra > 0 ? extra / range : 0 });
      return;
    }
    def.layers.forEach((layer, i) => {
      const w = layer.loopWidth || Math.ceil(CONFIG.WIDTH + (CONFIG.WORLD_WIDTH - CONFIG.WIDTH) * layer.parallax) + 2;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = CONFIG.HEIGHT;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      const rnd = rng(1234 + i * 977);
      layer.paint(ctx, w, CONFIG.HEIGHT, rnd, CONFIG.GROUND_Y);
      if (layer.parallax === 1 && !layer.front && def.paintGeometry) def.paintGeometry(ctx, rnd);
      (layer.front ? this.front : this.back).push({ canvas, parallax: layer.parallax, scroll: layer.scroll || 0 });
    });
  }

  drawLayers(ctx, layers, camX, time) {
    for (const L of layers) {
      if (L.scroll) {
        const w = L.canvas.width;
        const off = Math.round(((camX * L.parallax + time * L.scroll) % w + w) % w);
        ctx.drawImage(L.canvas, -off, 0);
        ctx.drawImage(L.canvas, w - off, 0);
      } else {
        ctx.drawImage(L.canvas, -Math.round(camX * L.parallax), 0);
      }
    }
  }

  drawBack(ctx, camX, time) {
    this.drawLayers(ctx, this.back, camX, time);
    if (this.def.animate) this.def.animate(ctx, camX, time); // fondo animado (fuego del conejo)
  }
  drawFront(ctx, camX, time) { this.drawLayers(ctx, this.front, camX, time); }
}
