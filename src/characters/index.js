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
// pack de 18 personajes nuevos
import fuego from './fuego.js';
import hielo from './hielo.js';
import trueno from './trueno.js';
import fantasma from './fantasma.js';
import robot from './robot.js';
import doctor from './doctor.js';
import rey from './rey.js';
import pirata from './pirata.js';
import mago from './mago.js';
import vampiro from './vampiro.js';
import samurai from './samurai.js';
import boxeador from './boxeador.js';
import astronauta from './astronauta.js';
import planta from './planta.js';
import bomba from './bomba.js';
import iman from './iman.js';
import cristal from './cristal.js';
import golem from './golem.js';
// pack de 28 personajes más
import rockero from './rockero.js';
import chef from './chef.js';
import diablo from './diablo.js';
import ladron from './ladron.js';
import cientifica from './cientifica.js';
import arquero from './arquero.js';
import nieve from './nieve.js';
import dj from './dj.js';
import payaso from './payaso.js';
import policia from './policia.js';
import bombero from './bombero.js';
import surfista from './surfista.js';
import cazador from './cazador.js';
import mimo from './mimo.js';
import luchador from './luchador.js';
import hacker from './hacker.js';
import titan from './titan.js';
import pulga from './pulga.js';
import arena from './arena.js';
import luz from './luz.js';
import eco from './eco.js';
import cartas from './cartas.js';
// pack de 39 personajes más
import momia from './momia.js';
import zombi from './zombi.js';
import esqueleto from './esqueleto.js';
import vikingo from './vikingo.js';
import caballero from './caballero.js';
import princesa from './princesa.js';
import hada from './hada.js';
import bruja from './bruja.js';
import alien from './alien.js';
import mecanico from './mecanico.js';
import beisbol from './beisbol.js';
import tenista from './tenista.js';
import karateka from './karateka.js';
import sumo from './sumo.js';
import viento from './viento.js';
import monje from './monje.js';
import cyborg from './cyborg.js';
import magma from './magma.js';
import tormenta from './tormenta.js';
import oscuro from './oscuro.js';
import arcoiris from './arcoiris.js';
import gamer from './gamer.js';
import skater from './skater.js';
import cantante from './cantante.js';
import pintor from './pintor.js';
import buzo from './buzo.js';
import reina from './reina.js';
import granjero from './granjero.js';
import { PACK100 } from './pack100.js';
import inmortal from './inmortal.js';
import nacho from './nacho.js';
import eutanasio from './eutanasio.js';
import cipico from './cipico.js';
import { LEGENDARIOS, LEGEND_CODES } from './legendarios.js';

export const CHARACTERS = [
  heroeCapa, angel, vaquero, ninjaLapiz, explorador, portales,
  azul, futbol, sombrero, veloz, moto, sable,
  fuerte, cuerdas, tiempo,
  fuego, hielo, trueno, fantasma, robot, doctor, rey, pirata, mago,
  vampiro, samurai, boxeador, astronauta, planta, bomba, iman, cristal, golem,
  rockero, chef, diablo, ladron, cientifica, arquero,
  nieve, dj, payaso, policia, bombero, surfista, cazador,
  mimo, luchador, hacker, titan, pulga, arena, luz, eco, cartas,
  momia, zombi, esqueleto, vikingo, caballero, princesa, hada, bruja, alien,
  mecanico, beisbol, tenista, karateka, sumo, viento, monje,
  cyborg,
  magma, tormenta, oscuro, arcoiris, gamer, skater, cantante, pintor,
  buzo, reina, granjero,
  ...PACK100, // pack de 100 personajes (pack100.js)
  sombra,
  // SECRETOS: siempre al final; solo aparecen en el menú con su código
  inmortal,
  nacho,
  eutanasio,
  cipico,
  ...LEGENDARIOS,
];

// cuántos personajes NO secretos hay (los secretos van todos al final)
export const NORMAL_COUNT = CHARACTERS.filter((c) => !c.secret).length;
export const randomNormalIndex = () => Math.floor(Math.random() * NORMAL_COUNT);

// personajes secretos desbloqueados con códigos (se guardan en este navegador)
const SECRET_KEY = 'stick-legends-secretos';
export const SECRET_CODES = { INMORTAL: 'inmortal', NACHO: 'nacho', EUTANASIO: 'eutanasio', CIPICO: 'cipico', SIPICO: 'cipico', CIPIKO: 'cipico', ...LEGEND_CODES };
export function unlockedSecrets() {
  try { return JSON.parse(localStorage.getItem(SECRET_KEY) || '[]'); } catch { return []; }
}
export function tryCode(text) {
  const id = SECRET_CODES[String(text || '').trim().toUpperCase()];
  if (!id) return null;
  const list = unlockedSecrets();
  if (!list.includes(id)) list.push(id);
  try { localStorage.setItem(SECRET_KEY, JSON.stringify(list)); } catch { /* nada */ }
  return CHARACTERS.find((c) => c.id === id);
}
export function isSecretUnlocked(i) {
  const ch = CHARACTERS[i];
  return !!ch && (!ch.secret || unlockedSecrets().includes(ch.id));
}
// cuántos personajes se muestran en el menú: si desbloqueaste algún secreto, aparecen
// los lugares de todos los secretos (los que te faltan se ven como "???")
export function visibleCount() {
  const any = CHARACTERS.some((c, i) => c.secret && isSecretUnlocked(i));
  return any ? CHARACTERS.length : NORMAL_COUNT;
}

export function getCharacter(id) {
  return CHARACTERS.find((c) => c.id === id);
}
