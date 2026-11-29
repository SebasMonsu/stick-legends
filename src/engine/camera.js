// Cámara fija con temblor de pantalla (screen shake) para los golpes fuertes.
export class Camera {
  constructor() {
    this.shake = 0;
    this.ox = 0;
    this.oy = 0;
  }

  addShake(amount) {
    this.shake = Math.min(8, this.shake + amount);
  }

  update() {
    if (this.shake > 0.1) {
      this.ox = Math.round((Math.random() * 2 - 1) * this.shake);
      this.oy = Math.round((Math.random() * 2 - 1) * this.shake);
      this.shake *= 0.85;
    } else {
      this.shake = 0; this.ox = 0; this.oy = 0;
    }
  }

  apply(ctx) {
    ctx.translate(this.ox, this.oy);
  }
}
