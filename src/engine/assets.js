import { SpriteSheet } from './spritesheet.js';

// Carga imágenes. Si una imagen no existe, no rompe: devuelve null y el juego
// usa el stickman procedural como reemplazo.
export class AssetLoader {
  constructor() {
    this.images = new Map();
    this.sheets = new Map();
  }

  loadImage(key, src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { this.images.set(key, img); resolve(img); };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  getImage(key) {
    return this.images.get(key) || null;
  }

  async loadCharacterSprites(characters) {
    await Promise.all(characters.map(async (ch) => {
      if (!ch.sprite) return;
      const img = await this.loadImage(`sprite:${ch.id}`, ch.sprite.src);
      if (img) {
        this.sheets.set(ch.id, new SpriteSheet(img, ch.sprite));
        console.info(`[sprites] ${ch.name}: usando ${ch.sprite.src}`);
      } else {
        console.info(`[sprites] ${ch.name}: no hay ${ch.sprite.src}, uso stickman procedural.`);
      }
    }));
  }

  getSheet(characterId) {
    return this.sheets.get(characterId) || null;
  }
}
