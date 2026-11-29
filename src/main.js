import { CONFIG } from './config.js';
import { AssetLoader } from './engine/assets.js';
import { startLoop } from './engine/loop.js';
import { CHARACTERS } from './characters/index.js';
import { Game } from './game/game.js';

const canvas = document.getElementById('game');
canvas.width = CONFIG.WIDTH;
canvas.height = CONFIG.HEIGHT;

// Escala entera (x2, x3, x4...) => píxeles perfectamente cuadrados y nítidos.
function resize() {
  const scale = Math.max(1, Math.floor(Math.min(innerWidth / CONFIG.WIDTH, innerHeight / CONFIG.HEIGHT)));
  canvas.style.width = `${CONFIG.WIDTH * scale}px`;
  canvas.style.height = `${CONFIG.HEIGHT * scale}px`;
}
addEventListener('resize', resize);
resize();

const ctx = canvas.getContext('2d');
ctx.fillStyle = '#000';
ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
ctx.fillStyle = '#fff';
ctx.font = '8px monospace';
ctx.fillText('Cargando...', 10, 20);

// fuente pixel (si no hay internet, se usa una monoespaciada)
try {
  await Promise.race([document.fonts.load('8px "Press Start 2P"'), new Promise((r) => setTimeout(r, 1500))]);
} catch { /* sin fuente, no pasa nada */ }

const assets = new AssetLoader();
await Promise.all([
  assets.loadCharacterSprites(CHARACTERS),
  assets.loadImage('background', 'assets/backgrounds/escenario.png'),
]);

const game = new Game(canvas, assets);
window.game = game; // para inspeccionar desde la consola del navegador (F12)
startLoop((dt) => game.update(dt), () => game.render(), CONFIG.FIXED_DT);
