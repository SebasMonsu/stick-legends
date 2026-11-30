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
import leon from './leon.js';
import gato from './gato.js';
import rockero from './rockero.js';
import chef from './chef.js';
import tortuga from './tortuga.js';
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
import abeja from './abeja.js';
import tiburon from './tiburon.js';
import dragon from './dragon.js';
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
import pinguino from './pinguino.js';
import pulpo from './pulpo.js';
import cyborg from './cyborg.js';
import zorro from './zorro.js';
import buho from './buho.js';
import serpiente from './serpiente.js';
import murcielago from './murcielago.js';
import lobo from './lobo.js';
import oso from './oso.js';
import mono from './mono.js';
import conejo from './conejo.js';
import cocodrilo from './cocodrilo.js';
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

export const CHARACTERS = [
  heroeCapa, angel, vaquero, ninjaLapiz, explorador, portales,
  azul, futbol, sombrero, veloz, moto, sable,
  fuerte, cuerdas, tiempo,
  fuego, hielo, trueno, fantasma, robot, doctor, rey, pirata, mago,
  vampiro, samurai, boxeador, astronauta, planta, bomba, iman, cristal, golem,
  leon, gato, rockero, chef, tortuga, diablo, ladron, cientifica, arquero,
  nieve, dj, payaso, policia, bombero, surfista, cazador, abeja, tiburon,
  dragon, mimo, luchador, hacker, titan, pulga, arena, luz, eco, cartas,
  momia, zombi, esqueleto, vikingo, caballero, princesa, hada, bruja, alien,
  mecanico, beisbol, tenista, karateka, sumo, viento, monje, pinguino, pulpo,
  cyborg, zorro, buho, serpiente, murcielago, lobo, oso, mono, conejo,
  cocodrilo, magma, tormenta, oscuro, arcoiris, gamer, skater, cantante, pintor,
  buzo, reina, granjero,
  sombra,
];

export function getCharacter(id) {
  return CHARACTERS.find((c) => c.id === id);
}
