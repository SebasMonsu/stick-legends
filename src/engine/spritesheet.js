// Hoja de sprites en grilla. Cada animación es una lista de frames {col, row}.
// Se dibuja SIEMPRE con imageSmoothingEnabled = false y en coordenadas enteras,
// así el pixel art queda nítido.
export function normalizeAnimation(def) {
  const frames = def.frames
    ? def.frames.map((f) => (Array.isArray(f) ? { col: f[0], row: f[1] } : f))
    : Array.from({ length: def.count || 1 }, (_, i) => ({ col: (def.start || 0) + i, row: def.row || 0 }));
  return { fps: def.fps || 10, loop: def.loop !== false, frames };
}

export class SpriteSheet {
  constructor(image, cfg) {
    this.image = image;
    this.fw = cfg.frameWidth;
    this.fh = cfg.frameHeight;
    this.anchorX = cfg.anchorX ?? Math.floor(cfg.frameWidth / 2);
    this.anchorY = cfg.anchorY ?? cfg.frameHeight - 1;
    this.scale = cfg.scale || 1;
    this.cols = Math.floor(image.width / this.fw);
    this.rows = Math.floor(image.height / this.fh);
    this.animations = {};
    for (const [name, def] of Object.entries(cfg.animations || {})) {
      const anim = normalizeAnimation(def);
      // solo se usan animaciones cuyos frames existen realmente en la imagen
      if (anim.frames.every((f) => f.col < this.cols && f.row < this.rows)) this.animations[name] = anim;
    }
  }

  has(name) {
    return !!this.animations[name];
  }

  // x, y = posición de los pies en el mundo. facing = 1 (derecha) o -1 (izquierda).
  // Se asume que la hoja está dibujada mirando a la DERECHA.
  draw(ctx, frame, x, y, facing = 1) {
    const s = this.scale;
    const dx = Math.round(x);
    const dy = Math.round(y - this.anchorY * s);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(dx, dy);
    if (facing < 0) ctx.scale(-1, 1);
    ctx.drawImage(
      this.image,
      frame.col * this.fw, frame.row * this.fh, this.fw, this.fh,
      Math.round(-this.anchorX * s), 0, this.fw * s, this.fh * s,
    );
    ctx.restore();
  }
}
