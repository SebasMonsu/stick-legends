import { defineCharacter } from './base.js';
import { shade } from '../render/color.js';
import {
  power, use, shoot, areaBlast, pushWave, pullIn, lightning, teleportBehind, blink, dashStrike, heal, shield,
  poison, rainOn, slow, stun, swapPlaces, drainEnergy, selfBuff, goInvisible, flurryMove, biteMove, boomerang,
} from '../powers/kit.js';
import { createThing } from '../powers/pencil.js';
import { fireLaser } from '../powers/laser.js';

// PACK DE 100 PERSONAJES.
// Cada personaje es UNA línea en ROWS: combina "recetas" de poderes ya probadas.
// Para cambiar un poder, cambiá su receta (E o Q) en la fila del personaje.

// ---- recetas de poderes (c.a / c.b = colores del personaje) ----
const RECIPES = {
  bola: { label: 'BOLA', desc: 'Bola de energía', make: (c) => power('BOLA', 90, (f, w) => shoot(f, w, { speed: 460, size: 6, color: c.a, color2: c.b, damage: 7, trail: c.a })) },
  triple: { label: 'TRIPLE', desc: '3 disparos', make: (c) => power('TRIPLE', 180, (f, w) => shoot(f, w, { count: 3, spread: 0.18, speed: 460, size: 4, color: c.a, color2: c.b, damage: 4 })) },
  metralla: { label: 'METRALLA', desc: '5 disparos rápidos', make: (c) => power('METRALLA', 220, (f, w) => shoot(f, w, { count: 5, spread: 0.08, speed: 600, size: 2, color: c.a, color2: c.b, damage: 2, life: 50 }), { anim: 'shoot' }) },
  misil: { label: 'MISIL', desc: 'Misil que persigue', make: (c) => power('MISIL', 300, (f, w) => shoot(f, w, { speed: 300, homing: 900, size: 5, color: c.a, color2: c.b, damage: 9, explode: true, life: 150, trail: c.b }), { anim: 'shoot' }) },
  granada: { label: 'GRANADA', desc: 'Bomba que explota', make: (c) => power('GRANADA', 240, (f, w) => shoot(f, w, { speed: 320, up: 0.55, gravity: 1000, size: 5, color: c.a, color2: c.b, damage: 4, life: 140, blastOnEnd: { radius: 60, damage: 10, color: c.a } }), { anim: 'throw' }) },
  congelar: { label: 'CONGELAR', desc: 'Dardo que congela', make: (c) => power('CONGELAR', 300, (f, w) => shoot(f, w, { speed: 540, size: 4, color: c.a, color2: '#bff6ff', damage: 5, onHitTarget: (a, t) => { t.frozen = t.def.boss ? 25 : 50; } }), { anim: 'shoot' }) },
  veneno: { label: 'VENENO', desc: 'Dardo venenoso', make: (c) => power('VENENO', 220, (f, w) => shoot(f, w, { speed: 540, size: 3, color: c.a, color2: c.b, damage: 3, onHitTarget: (a, t) => poison(t, 240, 2, c.a) }), { anim: 'shoot' }) },
  frenar: { label: 'FRENAR', desc: 'Disparo que ralentiza', make: (c) => power('FRENAR', 220, (f, w) => shoot(f, w, { speed: 460, size: 5, color: c.a, color2: c.b, damage: 4, onHitTarget: (a, t, wd) => slow(t, wd, 150, 0.5) })) },
  aturdir: { label: 'ATURDIR', desc: 'Disparo que aturde', make: (c) => power('ATURDIR', 300, (f, w) => shoot(f, w, { speed: 420, size: 5, color: c.a, color2: c.b, damage: 3, onHitTarget: (a, t, wd) => stun(t, wd, 45) })) },
  rayo: { label: 'RAYO', desc: 'Rayo del cielo', make: (c) => power('RAYO', 300, (f, w) => lightning(f, w, { damage: 13, color: c.a })) },
  lluvia: { label: 'LLUVIA', desc: 'Lluvia sobre el rival', make: (c) => power('LLUVIA', 300, (f, w) => rainOn(f, w, { count: 4, damage: 4, color: c.a, color2: c.b })) },
  explosion: { label: 'EXPLOSION', desc: 'Explosión alrededor', make: (c) => power('EXPLOSION', 360, (f, w) => areaBlast(f, w, { radius: 80, damage: 11, color: c.a })) },
  onda: { label: 'ONDA', desc: 'Onda que empuja', make: (c) => power('ONDA', 300, (f, w) => pushWave(f, w, { radius: 130, force: 560, damage: 6, color: c.a })) },
  atraer: { label: 'ATRAER', desc: 'Atraer al rival', make: (c) => power('ATRAER', 240, (f, w) => pullIn(f, w, { color: c.a })) },
  detras: { label: 'DETRAS', desc: 'Aparecer detrás del rival', make: () => power('DETRAS', 240, teleportBehind, { startup: 5 }) },
  teleport: { label: 'TELEPORT', desc: 'Teletransporte', make: () => power('TELEPORT', 180, (f, w) => blink(f, w, 170), { startup: 3 }) },
  corte: { label: 'CORTE', desc: 'Corte veloz', make: (c) => power('CORTE', 240, (f, w) => dashStrike(f, w, { distance: 180, damage: 12, color: c.a }), { anim: 'dash', startup: 5 }) },
  curar: { label: 'CURAR', desc: 'Curarse 20', make: () => power('CURAR', 720, (f, w) => heal(f, w, 20)) },
  escudo: { label: 'ESCUDO', desc: 'Escudo 2 s', make: (c) => power('ESCUDO', 540, (f, w) => shield(f, w, 120, c.a)) },
  espejo: { label: 'ESPEJO', desc: 'Escudo que devuelve disparos', make: (c) => power('ESPEJO', 480, (f, w) => shield(f, w, 110, c.a, true), { startup: 3 }) },
  invisible: { label: 'INVISIBLE', desc: 'Invisible 2.5 s', make: () => power('INVISIBLE', 600, (f, w) => goInvisible(f, w, 150), { startup: 3 }) },
  furia: { label: 'FURIA', desc: 'Furia: pega más fuerte', make: (c) => power('FURIA', 840, (f, w) => selfBuff(f, w, 'FURIA', 300, (b) => ({ strength: 1.45, walkSpeed: b.walkSpeed * 1.15 }), c.a)) },
  velocidad: { label: 'VELOCIDAD', desc: 'Más rápido 5 s', make: (c) => power('VELOCIDAD', 720, (f, w) => selfBuff(f, w, 'VELOCIDAD', 300, (b) => ({ walkSpeed: b.walkSpeed * 1.7, dashSpeed: b.dashSpeed * 1.3 }), c.a)) },
  robar: { label: 'ROBAR', desc: 'Robar energía', make: () => power('ROBAR', 360, (f, w) => { drainEnergy(f, w); f.energy = 100; }) },
  cambio: { label: 'CAMBIO', desc: 'Cambiar de lugar con el rival', make: () => power('CAMBIO', 360, swapPlaces, { startup: 6 }) },
  rafaga: { label: 'RAFAGA', desc: 'Ráfaga de golpes', make: () => flurryMove('RAFAGA', 260) },
  golpe: { label: 'GOLPAZO', desc: 'Golpe potente', make: () => biteMove('GOLPAZO', 240, 13, 0) },
  drenar: { label: 'DRENAR', desc: 'Golpe que roba vida', make: () => biteMove('DRENAR', 260, 10, 8) },
  bumeran: { label: 'BUMERAN', desc: 'Arma que vuelve', make: (c) => power('BUMERAN', 150, (f, w) => boomerang(f, w, { flag: 'boomOut', damage: 7, color: c.a, color2: c.b }), { anim: 'throw' }) },
  muro: { label: 'MURO', desc: 'Crear un muro', make: () => power('MURO', 300, (f, w) => createThing(f, w, 'muro')) },
  laser: { label: 'LASER', desc: 'Rayo láser', key: 'laser', make: () => ({ anim: 'laser', startup: 12, active: 26, recovery: 14, hitbox: null, float: true, cooldown: 300, label: 'LASER', onActive: fireLaser }) },
  terremoto: { label: 'TERREMOTO', desc: 'Terremoto', make: () => power('TERREMOTO', 360, (f, w) => { w.effects.groundSlam(f.x, f.y, 100); areaBlast(f, w, { x: f.x, y: f.y - 10, radius: 105, damage: 11, size: 14 }); }, { anim: 'superPunch', startup: 12 }) },
  perforar: { label: 'PERFORAR', desc: 'Onda que atraviesa', make: (c) => power('PERFORAR', 200, (f, w) => shoot(f, w, { speed: 480, size: 8, color: c.a, color2: c.b, damage: 6, pierce: true, life: 60 })) },
  tornado: { label: 'TORNADO', desc: 'Tornado que levanta', make: (c) => power('TORNADO', 260, (f, w) => shoot(f, w, { speed: 340, size: 10, color: c.a, color2: c.b, damage: 6, pierce: true, life: 80, kb: { x: 120, y: 420 } })) },
};

// ---- tipos de cuerpo ----
const PRESETS = {
  normal: {},
  rapido: { walkSpeed: 195, airJumps: 2, weight: 0.85 },
  fuerte: { strength: 1.25, weight: 1.3, walkSpeed: 150 },
  tanque: { damageTaken: 0.8, weight: 1.6, walkSpeed: 130, maxHealth: 115 },
  volador: { canFly: true, flySpeed: 235, flyCost: 14 },
  ligero: { walkSpeed: 180, jumpVelocity: 700, weight: 0.8 },
  grande: { damageTaken: 0.85, weight: 1.8, walkSpeed: 125, maxHealth: 120, strength: 1.2 },
  mini: { walkSpeed: 210, airJumps: 3, weight: 0.7, maxHealth: 85 },
};
const SIZES = {
  grande: { renderScale: 1.7, moveScale: 1.15, body: { w: 24, h: 64 } },
  mini: { renderScale: 1.1, moveScale: 0.85, body: { w: 14, h: 42 } },
};

// [id, nombre, nombre corto, color cuerpo, color 1, color 2, accesorios, tipo de cuerpo, poder E, poder Q]
const ROWS = [
  // joyas y metales
  ['rubi', 'Rubí', 'RUBI', '#d61f3a', '#ff6a8a', '#ffd0dc', ['crystalHead'], 'normal', 'bola', 'espejo'],
  ['zafiro', 'Zafiro', 'ZAFIRO', '#1f4ad6', '#6a9aff', '#d0e0ff', ['crystalHead'], 'normal', 'congelar', 'escudo'],
  ['esmeralda', 'Esmeralda', 'ESMERALDA', '#1fa85a', '#6aff9a', '#d0ffe0', ['crystalHead'], 'normal', 'veneno', 'curar'],
  ['diamante', 'Diamante', 'DIAMANTE', '#e8f8ff', '#9ae0ff', '#ffffff', ['crystalHead'], 'tanque', 'espejo', 'golpe'],
  ['obsidiana', 'Obsidiana', 'OBSIDIANA', '#1a1420', '#7a3fd0', '#c78bff', ['crystalHead'], 'fuerte', 'golpe', 'terremoto'],
  ['ambar', 'Ámbar', 'AMBAR', '#e89a1a', '#ffd84a', '#fff0b0', ['crystalHead'], 'normal', 'aturdir', 'escudo'],
  ['perla', 'Perla', 'PERLA', '#f4f0ec', '#ffd0e8', '#ffffff', ['star'], 'normal', 'perforar', 'curar'],
  ['bronce', 'Bronce', 'BRONCE', '#b8783a', '#e8a868', '#ffd8a8', ['helmet'], 'tanque', 'golpe', 'onda'],
  ['plata', 'Plata', 'PLATA', '#c0c8d0', '#ffffff', '#8a9aa8', ['helmet'], 'rapido', 'corte', 'escudo'],
  ['oro', 'Oro', 'ORO', '#e8c02a', '#fff0a0', '#b8901a', ['crown'], 'fuerte', 'furia', 'explosion'],
  // espacio y elementos
  ['cometa', 'Cometa', 'COMETA', '#3a6ad8', '#ffd84a', '#ffffff', ['flameHead'], 'rapido', 'bola', 'corte'],
  ['meteoro', 'Meteoro', 'METEORO', '#6a3a2a', '#ff7a1a', '#ffd84a', ['rockSpots'], 'tanque', 'granada', 'terremoto'],
  ['nebulosa', 'Nebulosa', 'NEBULOSA', '#6a2ab0', '#ff6ad8', '#6ad8ff', ['star'], 'volador', 'misil', 'teleport'],
  ['eclipse', 'Eclipse', 'ECLIPSE', '#1a1a2a', '#ffd84a', '#ff6a1a', ['halo'], 'normal', 'laser', 'invisible'],
  ['aurora', 'Aurora', 'AURORA', '#2ad8a8', '#c86aff', '#6affd8', ['star'], 'volador', 'perforar', 'curar'],
  ['solar', 'Solar', 'SOLAR', '#ffc81a', '#ff7a1a', '#fff0a0', ['flameHead'], 'normal', 'laser', 'explosion'],
  ['lunar', 'Lunar', 'LUNAR', '#c8d0e8', '#6a7ab8', '#ffffff', ['halo'], 'ligero', 'frenar', 'teleport'],
  ['estelar', 'Polvo Estelar', 'ESTELAR', '#f0e0ff', '#ffd84a', '#c8a8ff', ['star'], 'ligero', 'lluvia', 'teleport'],
  ['niebla', 'Niebla', 'NIEBLA', '#b8c0c8', '#e8f0f8', '#8a96a4', ['ghostEyes'], 'ligero', 'invisible', 'frenar'],
  ['granizo', 'Granizo', 'GRANIZO', '#a8d8f0', '#ffffff', '#4fa8ff', ['crystalHead'], 'normal', 'lluvia', 'congelar'],
  ['marea', 'Marea', 'MAREA', '#1a8ac8', '#6ad8ff', '#ffffff', ['headband'], 'normal', 'onda', 'atraer'],
  ['ceniza', 'Ceniza', 'CENIZA', '#5a5250', '#ff7a1a', '#a8a0a0', ['flameHead'], 'normal', 'frenar', 'explosion'],
  ['brisa', 'Brisa', 'BRISA', '#b8f0e0', '#ffffff', '#6ad8c8', ['scarf'], 'rapido', 'tornado', 'teleport'],
  ['glaciar', 'Glaciar', 'GLACIAR', '#8ad0f0', '#e8fbff', '#2a7ab0', ['crystalHead'], 'tanque', 'congelar', 'muro'],
  ['musgo', 'Musgo', 'MUSGO', '#4a7a3a', '#8ac85a', '#c8e8a0', ['leafHead'], 'tanque', 'veneno', 'curar'],
  ['espina', 'Espina', 'ESPINA', '#2a6a2a', '#c8f05a', '#e84a6a', ['leafHead'], 'normal', 'triple', 'escudo'],
  ['chispa', 'Chispa', 'CHISPA', '#ffe84a', '#ffffff', '#ff8a1a', ['boltHead'], 'mini', 'rayo', 'corte'],
  ['plasma', 'Plasma', 'PLASMA', '#d84aff', '#ffffff', '#6ad8ff', ['boltHead'], 'normal', 'perforar', 'velocidad'],
  ['neon', 'Neón', 'NEON', '#1a1a1a', '#2affd8', '#ff2ad8', ['glasses'], 'rapido', 'metralla', 'velocidad'],
  ['pixel', 'Píxel', 'PIXEL', '#4a8aff', '#ffd84a', '#ff4a4a', ['antenna'], 'mini', 'triple', 'cambio'],
  // ciencia ficción
  ['androide', 'Androide', 'ANDROIDE', '#d8dde6', '#4fe3ff', '#ff4a4a', ['antenna', 'visor'], 'normal', 'laser', 'escudo'],
  ['holograma', 'Holograma', 'HOLOGRAMA', '#6ad8ff', '#ffffff', '#2a6ad8', ['visor'], 'ligero', 'detras', 'invisible'],
  ['clon', 'Clon', 'CLON', '#8a8a9a', '#ffd84a', '#ffffff', ['goggles'], 'normal', 'rafaga', 'cambio'],
  ['nanobot', 'Nanobot', 'NANOBOT', '#3a4a5a', '#5dff9a', '#c0c8d0', ['antenna'], 'mini', 'misil', 'curar'],
  ['dron', 'Dron', 'DRON', '#5a6a7a', '#ff4a4a', '#c0c8d0', ['antenna', 'goggles'], 'volador', 'metralla', 'misil'],
  ['exo', 'Exoesqueleto', 'EXO', '#4a5a6a', '#ffd84a', '#ff7a1a', ['helmet', 'bigArm'], 'grande', 'golpe', 'misil'],
  ['glitch', 'Glitch', 'GLITCH', '#ff2ad8', '#2affd8', '#ffffff', ['glasses'], 'rapido', 'teleport', 'aturdir'],
  ['ciberninja', 'Ciberninja', 'CIBERNINJA', '#1a1a2a', '#2affd8', '#ff2a6a', ['visor', 'scarf'], 'rapido', 'corte', 'teleport'],
  ['viajero', 'Viajero del Tiempo', 'VIAJERO', '#8a6a3a', '#4fe3ff', '#ffd84a', ['goggles', 'backpack'], 'normal', 'cambio', 'aturdir'],
  ['teletransportador', 'Teletransportador', 'TELEPORT', '#6a3ad8', '#c78bff', '#ffffff', ['spaceHelmet'], 'normal', 'detras', 'teleport'],
  ['piloto-espacial', 'Piloto Espacial', 'PILOTO', '#e8e8f0', '#ff7a1a', '#4fa8ff', ['spaceHelmet', 'backpack'], 'volador', 'laser', 'misil'],
  ['corsario', 'Pirata Espacial', 'CORSARIO', '#3a2a5a', '#ff4a8a', '#ffd84a', ['eyepatch', 'spaceHelmet'], 'normal', 'metralla', 'granada'],
  // fantasía
  ['druida', 'Druida', 'DRUIDA', '#5a7a3a', '#8ae85a', '#c8a070', ['leafHead', 'beard'], 'normal', 'veneno', 'curar'],
  ['paladin', 'Paladín', 'PALADIN', '#e8e0c8', '#ffd84a', '#4a8aff', ['helmet', 'cape'], 'tanque', 'corte', 'curar'],
  ['nigromante', 'Nigromante', 'NIGRO', '#2a1a3a', '#5dff9a', '#c8c0d0', ['skull', 'cape'], 'normal', 'drenar', 'lluvia'],
  ['hechicera', 'Hechicera', 'HECHICERA', '#8a2ab0', '#ff6ad8', '#ffd84a', ['wizardHat'], 'normal', 'misil', 'escudo'],
  ['elfa', 'Elfa', 'ELFA', '#4ab86a', '#ffd84a', '#e8f8d0', ['leafHead'], 'ligero', 'triple', 'teleport'],
  ['enano', 'Enano Herrero', 'ENANO', '#a8683a', '#c0c8d0', '#e89a2a', ['beard', 'helmet'], 'mini', 'golpe', 'terremoto'],
  ['ogro', 'Ogro', 'OGRO', '#6a8a3a', '#8a6a3a', '#e8e0c8', ['fangs'], 'grande', 'golpe', 'terremoto'],
  ['genio', 'Genio', 'GENIO', '#3a8aff', '#ffd84a', '#ffffff', ['star'], 'volador', 'cambio', 'explosion'],
  ['duende', 'Duende', 'DUENDE', '#3aa84a', '#d61f1f', '#ffd84a', ['cap'], 'mini', 'robar', 'teleport'],
  ['bardo', 'Bardo', 'BARDO', '#c84a6a', '#ffd84a', '#6a3a2a', ['guitar', 'cap'], 'normal', 'perforar', 'curar'],
  ['alquimista', 'Alquimista', 'ALQUIMISTA', '#6a4a8a', '#5dff9a', '#ffd84a', ['glasses'], 'normal', 'granada', 'veneno'],
  ['chaman', 'Chamán', 'CHAMAN', '#8a5a3a', '#ff7a1a', '#6ac8ff', ['headband'], 'normal', 'rayo', 'curar'],
  ['oraculo', 'Oráculo', 'ORACULO', '#e8e0ff', '#c78bff', '#ffd84a', ['halo'], 'normal', 'aturdir', 'espejo'],
  ['valquiria', 'Valquiria', 'VALQUIRIA', '#d8d8e8', '#ffd84a', '#6ac8ff', ['helmet', 'wings'], 'volador', 'corte', 'furia'],
  ['gladiador', 'Gladiador', 'GLADIADOR', '#c8783a', '#d61f1f', '#c0c8d0', ['helmet'], 'fuerte', 'golpe', 'furia'],
  ['centinela', 'Centinela', 'CENTINELA', '#4a5a8a', '#ffd84a', '#c0c8d0', ['helmet'], 'tanque', 'escudo', 'onda'],
  ['espectro', 'Espectro', 'ESPECTRO', '#c8c8f0', '#8a6aff', '#2a2a3a', ['ghostEyes'], 'ligero', 'detras', 'drenar'],
  ['juglar', 'Juglar', 'JUGLAR', '#e84a2a', '#ffd84a', '#4a8aff', ['clownNose'], 'ligero', 'triple', 'aturdir'],
  ['hechicero-rojo', 'Hechicero Rojo', 'HECHICERO', '#a81a2a', '#ff7a1a', '#ffd84a', ['wizardHat'], 'normal', 'bola', 'explosion'],
  ['gargola', 'Gárgola', 'GARGOLA', '#6a6a72', '#9a9aa8', '#ff4a4a', ['horns', 'wings', 'eyes'], 'volador', 'golpe', 'terremoto'],
  ['troll', 'Troll', 'TROLL', '#5a7a6a', '#a8c8a0', '#ffd84a', ['mohawk'], 'grande', 'golpe', 'curar'],
  // oficios
  ['cartero', 'Cartero', 'CARTERO', '#3a5ab0', '#ffd84a', '#d61f1f', ['cap', 'backpack'], 'rapido', 'bumeran', 'velocidad'],
  ['bibliotecaria', 'Bibliotecaria', 'BIBLIO', '#8a4a6a', '#ffd84a', '#f4f0e8', ['glasses'], 'normal', 'lluvia', 'aturdir'],
  ['carpintero', 'Carpintero', 'CARPINTERO', '#c87a3a', '#8a5a2a', '#ffd84a', ['cap'], 'fuerte', 'bumeran', 'muro'],
  ['albanil', 'Albañil', 'ALBANIL', '#e8a83a', '#c0c0c0', '#d61f1f', ['helmet'], 'tanque', 'muro', 'golpe'],
  ['jardinera', 'Jardinera', 'JARDINERA', '#5ab84a', '#ff6ab0', '#ffd84a', ['strawHat'], 'normal', 'veneno', 'curar'],
  ['panadero', 'Panadero', 'PANADERO', '#f4f0e8', '#e8b878', '#8a5a2a', ['chefHat'], 'normal', 'triple', 'curar'],
  ['enfermera', 'Enfermera', 'ENFERMERA', '#f4f4f8', '#ff4a6a', '#6ac8ff', ['medCross'], 'normal', 'curar', 'aturdir'],
  ['aviadora', 'Aviadora', 'AVIADORA', '#8a6a4a', '#ffd84a', '#d61f1f', ['goggles', 'scarf'], 'volador', 'metralla', 'corte'],
  ['capitan', 'Capitán', 'CAPITAN', '#1a2a5a', '#ffd84a', '#ffffff', ['cap', 'beard'], 'normal', 'granada', 'onda'],
  ['detective', 'Detective', 'DETECTIVE', '#6a5a4a', '#ffd84a', '#3a3a3a', ['hat'], 'normal', 'aturdir', 'invisible'],
  ['espia', 'Espía', 'ESPIA', '#1a1a1a', '#d61f1f', '#c0c0c0', ['glasses'], 'rapido', 'invisible', 'corte'],
  ['bailarina', 'Bailarina', 'BAILARINA', '#ff8ad8', '#ffffff', '#ffd84a', ['star'], 'ligero', 'rafaga', 'velocidad'],
  ['malabarista', 'Malabarista', 'MALABAR', '#ffd84a', '#ff4a4a', '#4a8aff', ['handOrbs'], 'normal', 'triple', 'bumeran'],
  ['acrobata', 'Acróbata', 'ACROBATA', '#ff6a2a', '#ffd84a', '#ffffff', ['headband'], 'ligero', 'corte', 'teleport'],
  ['ilusionista', 'Ilusionista', 'ILUSION', '#3a1a4a', '#c78bff', '#ffffff', ['hat', 'cape'], 'normal', 'cambio', 'invisible'],
  ['fotografo', 'Fotógrafo', 'FOTOGRAFO', '#4a4a5a', '#ffffff', '#ffd84a', ['cap'], 'normal', 'aturdir', 'velocidad'],
  ['profesora', 'Profesora', 'PROFE', '#8a3a4a', '#ffd84a', '#f4f0e8', ['glasses'], 'normal', 'lluvia', 'escudo'],
  ['electricista', 'Electricista', 'ELECTRICO', '#e8a81a', '#4fe3ff', '#3a3a3a', ['helmet'], 'normal', 'rayo', 'aturdir'],
  ['plomero', 'Plomero', 'PLOMERO', '#d61f1f', '#3a5ad8', '#ffd84a', ['cap'], 'fuerte', 'golpe', 'atraer'],
  ['minero', 'Minero', 'MINERO', '#6a5a4a', '#ffd84a', '#c0c0c0', ['helmet'], 'fuerte', 'granada', 'terremoto'],
  ['lenador', 'Leñador', 'LENADOR', '#c81e1e', '#3a3a3a', '#c8a070', ['beard', 'cap'], 'fuerte', 'corte', 'golpe'],
  ['pescador', 'Pescador', 'PESCADOR', '#4a7a8a', '#ffd84a', '#c8a070', ['strawHat'], 'normal', 'atraer', 'bumeran'],
  ['barbero', 'Barbero', 'BARBERO', '#f4f4f8', '#d61f1f', '#3a5ad8', ['mohawk'], 'rapido', 'corte', 'rafaga'],
  ['guardia', 'Guardia', 'GUARDIA', '#2a3a2a', '#ffd84a', '#c0c0c0', ['cap'], 'tanque', 'escudo', 'atraer'],
  ['arbitro', 'Árbitro', 'ARBITRO', '#1a1a1a', '#ffffff', '#ffd84a', ['cap'], 'normal', 'aturdir', 'onda'],
  ['camarero', 'Camarero', 'CAMARERO', '#f4f4f4', '#1a1a1a', '#d61f1f', ['glasses'], 'rapido', 'bumeran', 'velocidad'],
  // deportes
  ['golfista', 'Golfista', 'GOLF', '#f4f4f4', '#4ab84a', '#ffd84a', ['cap'], 'normal', 'bola', 'corte'],
  ['esquiador', 'Esquiador', 'ESQUI', '#d61f3a', '#ffffff', '#4fa8ff', ['goggles'], 'rapido', 'corte', 'congelar'],
  ['ciclista', 'Ciclista', 'CICLISTA', '#ffd21a', '#1a1a1a', '#4fa8ff', ['helmet', 'glasses'], 'rapido', 'corte', 'velocidad'],
  ['nadador', 'Nadador', 'NADADOR', '#1a6ad8', '#6ad8ff', '#ffffff', ['goggles'], 'ligero', 'onda', 'atraer'],
  ['basquet', 'Basquetbolista', 'BASQUET', '#e86a1a', '#1a1a1a', '#ffffff', ['headband'], 'ligero', 'bola', 'rafaga'],
  ['portero', 'Portero', 'PORTERO', '#2ab84a', '#ffd84a', '#ffffff', ['gloves'], 'tanque', 'escudo', 'espejo'],
  ['gimnasta', 'Gimnasta', 'GIMNASTA', '#c84aff', '#ffd84a', '#ffffff', ['headband'], 'ligero', 'teleport', 'rafaga'],
  ['esgrimista', 'Esgrimista', 'ESGRIMA', '#f4f4f4', '#c0c0c0', '#1a1a1a', ['gridMask'], 'rapido', 'corte', 'escudo'],
  ['escalador', 'Escalador', 'ESCALADOR', '#e86a2a', '#c8a070', '#3a3a3a', ['helmet', 'ropeArms'], 'normal', 'atraer', 'golpe'],
  ['corredor', 'Corredor', 'CORREDOR', '#4fa8ff', '#ffd84a', '#ffffff', ['headband'], 'rapido', 'velocidad', 'corte'],
  // historia
  ['faraon', 'Faraón', 'FARAON', '#e8c02a', '#1a3a8a', '#ffd84a', ['crown'], 'normal', 'lluvia', 'drenar'],
];

function make([id, name, short, body, a, b, accessories, preset, E, Q]) {
  const c = { a, b };
  const re = RECIPES[E];
  const rq = RECIPES[Q];
  const ek = re.key || 'e';
  const qk = rq.key || 'q';
  return defineCharacter({
    id, name, shortName: short,
    powers: [`${re.desc} (E)`, `${rq.desc} (Q)`],
    buttons: [re.label, rq.label],
    colors: { body, bodyBack: shade(body, -0.25), accent: a, accent2: b, capColor: a, smear: '#ffffff' },
    accessories,
    stats: { ...PRESETS[preset] },
    ...(SIZES[preset] || {}),
    moves: { [ek]: re.make(c), [qk]: rq.make(c) },
    special: use(ek),
    specialDown: use(qk),
  });
}

export const PACK100 = ROWS.map(make);
