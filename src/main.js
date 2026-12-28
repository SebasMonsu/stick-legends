import { CONFIG } from './config.js';
import { AssetLoader } from './engine/assets.js';
import { startLoop } from './engine/loop.js';
import { CHARACTERS } from './characters/index.js';
import { Game } from './game/game.js';
import { setupTouchControls } from './input/touch.js';
import { setRes } from './render/stickman.js';
import { getName } from './game/names.js';

const canvas = document.getElementById('game');
canvas.width = CONFIG.WIDTH;
canvas.height = CONFIG.HEIGHT;

// RESOLUCIÓN: el juego trabaja en 640x360, pero se dibuja en un canvas 2 o 3 veces
// más grande (según la pantalla) para que los personajes tengan más detalle.
let res = 1;
function setResolution(r, max = 6) {
  r = Math.max(2, Math.min(max, r)); // tope: canvas de 3840 px de ancho
  if (r === res) return;
  res = r;
  canvas.width = CONFIG.WIDTH * r;
  canvas.height = CONFIG.HEIGHT * r;
  setRes(r);
}

// Escala entera (x2, x3, x4...) => píxeles perfectamente cuadrados y nítidos.
// En pantallas chicas (celular) se usa una escala fraccionaria para que entre.
function resize() {
  const bs = getComputedStyle(document.body);
  const rs = getComputedStyle(document.documentElement);
  const w = document.body.clientWidth - parseFloat(bs.paddingLeft) - parseFloat(bs.paddingRight) - 8;
  const h = innerHeight - parseFloat(rs.paddingTop) - parseFloat(rs.paddingBottom) - 8;
  const fit = Math.min(w / CONFIG.WIDTH, h / CONFIG.HEIGHT);
  // escala entera (píxeles perfectos) si aprovecha bien la pantalla; si no, fraccionaria
  const scale = fit >= 1 && Math.floor(fit) / fit >= 0.88 ? Math.floor(fit) : fit;
  canvas.style.width = `${CONFIG.WIDTH * scale}px`;
  canvas.style.height = `${CONFIG.HEIGHT * scale}px`;
  // SUPERMUESTREO: se dibuja con el DOBLE de píxeles que muestra la pantalla y el navegador
  // lo achica suavizando los bordes => se ve más liso y "realista".
  // (en celulares un poco menos, para que vaya fluido)
  const screenPx = scale * (window.devicePixelRatio || 1);
  const touch = matchMedia('(pointer: coarse)').matches;
  const ss = touch ? 1.25 : 2;
  setResolution(Math.round(screenPx * ss), touch ? 4 : 6);
  // si el canvas tiene más píxeles que la pantalla, se achica suavizado; si no, nítido
  canvas.style.imageRendering = res > screenPx + 0.01 ? 'auto' : 'pixelated';
}
addEventListener('resize', resize);
resize();

const ctx = canvas.getContext('2d');
ctx.setTransform(res, 0, 0, res, 0, 0);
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
game.touch = setupTouchControls(game.keyboard); // se muestran solo en modo CELULAR

// Mandos (GameSir, Xbox, PlayStation...): aviso al conectar y, en el celular,
// se esconden los botones táctiles mientras haya un mando.
const padToast = document.createElement('div');
padToast.className = 'pad-toast';
padToast.hidden = true;
document.body.appendChild(padToast);
let toastTimer = 0;
game.gamepads.onChange = (count, name) => {
  document.body.dataset.pad = count > 0 ? '1' : '0';
  const short = (name || '').replace(/\(.*?\)/g, '').trim().slice(0, 28);
  padToast.textContent = count > 0 ? `MANDO CONECTADO${short ? ': ' + short : ''}` : 'MANDO DESCONECTADO';
  padToast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { padToast.hidden = true; }, 3000);
};
game.net.init(); // salas para jugar con otros dispositivos (si la página lo permite)
if (!getName()) game.nameUI.open(); // la primera vez: ¿cómo te llamás?

// Foco del teclado (dentro de un iframe hace falta un clic) y pantalla completa con doble clic.
game.hasFocus = document.hasFocus();
addEventListener('focus', () => { game.hasFocus = true; });
addEventListener('blur', () => { game.hasFocus = false; });
const toGame = (e, type) => {
  const r = canvas.getBoundingClientRect();
  game.onPointer(((e.clientX - r.left) / r.width) * CONFIG.WIDTH, ((e.clientY - r.top) / r.height) * CONFIG.HEIGHT, type);
};
canvas.addEventListener('pointerdown', (e) => {
  window.focus();
  game.hasFocus = true;
  canvas.setPointerCapture(e.pointerId);
  toGame(e, 'down');
});
canvas.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') toGame(e, 'move'); });
canvas.addEventListener('pointerup', (e) => toGame(e, 'up'));
canvas.style.touchAction = 'none';
canvas.addEventListener('dblclick', () => {
  const el = document.documentElement;
  if (document.fullscreenElement) document.exitFullscreen?.();
  else el.requestFullscreen?.().catch(() => { /* el navegador no lo permite: no pasa nada */ });
});
document.addEventListener('fullscreenchange', resize);
window.game = game; // para inspeccionar desde la consola del navegador (F12)
startLoop((dt) => game.update(dt), () => game.render(), CONFIG.FIXED_DT);

// INSTALAR como aplicación (Chrome / Android): service worker + botón INSTALAR en el menú
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') {
  try { navigator.serviceWorker?.register('sw.js').catch(() => { /* acá no se puede instalar */ }); } catch (e) { /* nada */ }
}
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  game.installPrompt = e; // el menú muestra el botón INSTALAR
});
addEventListener('appinstalled', () => { game.installPrompt = null; });
