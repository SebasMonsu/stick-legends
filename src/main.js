import { CONFIG } from './config.js';
import { AssetLoader } from './engine/assets.js';
import { startLoop } from './engine/loop.js';
import { CHARACTERS } from './characters/index.js';
import { Game } from './game/game.js';
import { setupTouchControls } from './input/touch.js';

const canvas = document.getElementById('game');
canvas.width = CONFIG.WIDTH;
canvas.height = CONFIG.HEIGHT;

// Escala entera (x2, x3, x4...) => píxeles perfectamente cuadrados y nítidos.
// En pantallas chicas (celular) se usa una escala fraccionaria para que entre.
function resize() {
  const bs = getComputedStyle(document.body);
  const rs = getComputedStyle(document.documentElement);
  const w = document.body.clientWidth - parseFloat(bs.paddingLeft) - parseFloat(bs.paddingRight) - 8;
  const h = innerHeight - parseFloat(rs.paddingTop) - parseFloat(rs.paddingBottom) - 8;
  const fit = Math.min(w / CONFIG.WIDTH, h / CONFIG.HEIGHT);
  const scale = fit >= 1 ? Math.floor(fit) : fit;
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
if (setupTouchControls(game.keyboard)) game.hud.showHelp = false; // en celular, botones en pantalla
window.game = game; // para inspeccionar desde la consola del navegador (F12)
startLoop((dt) => game.update(dt), () => game.render(), CONFIG.FIXED_DT);
