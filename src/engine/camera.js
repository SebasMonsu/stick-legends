import { CONFIG } from '../config.js';

// Cámara horizontal que sigue el punto medio entre los luchadores, con temblor.
export class Camera {
  constructor() {
    this.x = 0;
    this.shake = 0;
    this.ox = 0;
    this.oy = 0;
  }

  targetFor(fighters) {
    const mid = fighters.reduce((s, f) => s + f.x, 0) / fighters.length;
    return Math.max(0, Math.min(CONFIG.WORLD_WIDTH - CONFIG.WIDTH, mid - CONFIG.WIDTH / 2));
  }

  snap(fighters) {
    this.x = this.targetFor(fighters);
  }

  addShake(amount) {
    this.shake = Math.min(10, this.shake + amount);
  }

  update(fighters) {
    this.x += (this.targetFor(fighters) - this.x) * 0.12;
    if (this.shake > 0.1) {
      this.ox = Math.round((Math.random() * 2 - 1) * this.shake);
      this.oy = Math.round((Math.random() * 2 - 1) * this.shake);
      this.shake *= 0.85;
    } else {
      this.shake = 0; this.ox = 0; this.oy = 0;
    }
  }

  get viewX() {
    return Math.round(this.x);
  }
}
