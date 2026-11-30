// Registro de personajes. Para sumar uno nuevo:
//   1. Copiá cualquier archivo de esta carpeta (ej. heroe-capa.js) y cambiale el id.
//   2. Importalo acá y agregalo a la lista.
//   3. (Opcional) poné su hoja en assets/sprites/<id>/sheet.png
import sombra from './sombra.js';
import azul from './azul.js';
import heroeCapa from './heroe-capa.js';
import ninjaLapiz from './ninja-lapiz.js';
import vaquero from './vaquero.js';
import explorador from './explorador.js';
import angel from './angel.js';
import portales from './portales.js';
import futbol from './futbol.js';
import sombrero from './sombrero.js';
import veloz from './veloz.js';
import moto from './moto.js';
import sable from './sable.js';
import fuerte from './fuerte.js';
import cuerdas from './cuerdas.js';
import tiempo from './tiempo.js';

export const CHARACTERS = [
  heroeCapa, angel, vaquero, ninjaLapiz, explorador, portales,
  azul, futbol, sombrero, veloz, moto, sable,
  fuerte, cuerdas, tiempo, sombra,
];

export function getCharacter(id) {
  return CHARACTERS.find((c) => c.id === id);
}
