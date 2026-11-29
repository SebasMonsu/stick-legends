# Stick Legends

Juego 2D de combate de stickmen en pixel art (HTML5 Canvas + JavaScript, sin motor ni dependencias).
Resolución interna 640×360 (se ve nítido en 1280×720, 1920×1080...), cámara con parallax, rondas al mejor de 3.

## Cómo abrirlo en el navegador

El juego usa módulos de JavaScript, así que **hay que abrirlo con un servidor local** (si hacés doble clic en `index.html` el navegador lo bloquea). Cualquiera de estas opciones sirve:

- **Con Node.js** (recomendado): en la carpeta del proyecto ejecutá `npm start` y abrí <http://localhost:8080>
- **Con Python**: `python -m http.server 8080` y abrí <http://localhost:8080>
- **Con VS Code**: instalá la extensión *Live Server*, clic derecho en `index.html` → *Open with Live Server*.

Después de cambiar código o sprites, solo recargá la página (F5).

## Controles

| Acción | Jugador 1 | Jugador 2 |
|---|---|---|
| Moverse | A / D | ← / → |
| Saltar (doble salto en el aire) | W o Espacio | ↑ |
| Atacar (combo de 3 golpes / ataque aéreo) | F | K |
| Impulso (dash, también en el aire) | G o Shift izq. | L |
| Especial (reservado) | E | J |
| Cambiar personaje | Q | O |

Globales: **C** CPU on/off para P2 · **R** reiniciar partida · **V** cambiar escenario (Bosque / Ciudad) · **B** ver hitboxes · **P/Esc** pausa · **H** ocultar ayuda.

## Dónde van tus imágenes

```
assets/
  sprites/
    heroe-capa/sheet.png     ← Héroe negro con capa roja
    sombra/sheet.png         ← Entidad oscura con garras / tentáculos
    azul/sheet.png           ← Personaje azul multi-extremidades
    ninja-lapiz/sheet.png    ← Ninja del lápiz
    vaquero/sheet.png        ← Vaquero marrón con aro
    explorador/sheet.png     ← Explorador verde con visor
    angel/sheet.png          ← Ángel dorado con alas y aureola
  backgrounds/
    escenario.png            ← (opcional) fondo de 640×360 o más ancho (hasta 1000 px: se desplaza con la cámara)
```

Mientras un personaje no tenga `sheet.png`, el juego dibuja un **stickman procedural** con sus colores y accesorios. Apenas ponés la imagen, se usa automáticamente (y si a tu hoja le faltan filas, esas animaciones siguen usando el stickman).

### Formato de la hoja de sprites

- Frames de **96×96 px**, el personaje mirando a la **derecha** (el stickman de referencia mide ~60 px de alto).
- Los pies apoyados en el píxel **(48, 95)** de cada frame.
- PNG con fondo transparente.
- Una fila por animación:

| Fila | Animación | Frames |
|---|---|---|
| 0 | idle | 4 |
| 1 | walk | 6 |
| 2 | jump | 2 |
| 3 | fall | 2 |
| 4 | dash | 3 |
| 5 | attack1 (golpe 1) | 4 |
| 6 | attack2 (golpe 2) | 4 |
| 7 | attack3 (remate) | 5 |
| 8 | airAttack | 4 |
| 9 | hurt | 2 |
| 10 | ko | 3 |

**Plantilla automática:** con el servidor andando abrí <http://localhost:8080/tools/plantilla-sprites.html>, elegí el personaje y descargá un PNG con la grilla y las poses ya ubicadas, para dibujar encima.

¿Tu hoja tiene otro tamaño u orden? Se cambia en el archivo del personaje (`src/characters/<id>.js`), por ejemplo:

```js
sprite: {
  frameWidth: 48, frameHeight: 48, anchorX: 24, anchorY: 47, scale: 1,
  animations: { walk: { row: 2, count: 8, fps: 12 } },
},
```

El pixel art nunca se ve borroso: el juego se dibuja a 640×360 y se escala por múltiplos enteros con `image-rendering: pixelated` e `imageSmoothingEnabled = false`.

## Estructura del código

```
src/
  main.js                 arranque, escalado de pantalla, carga de imágenes
  config.js               gravedad, suelo, tiempos de salto, etc.
  engine/                 bucle de 60 ticks fijos, carga de assets, spritesheets, animación, cámara
  input/                  teclado, mapeo de teclas, controllers (teclado y CPU)
  characters/             UN ARCHIVO POR PERSONAJE (stats, colores, sprites, movimientos, especial)
  combat/                 movimientos como datos (moves.js) y detección de golpes (combat.js)
  game/                   Game (partida, rondas, cámara), Fighter (física + estados), efectos, escenario, HUD
  stages/                 escenarios procedurales por capas de parallax (bosque, ciudad)
  render/                 dibujo pixel-perfect, stickman procedural (poses, accesorios), pinceles de escenarios
tools/
  server.mjs              servidor local sin dependencias (npm start)
  plantilla-sprites.html  generador de plantillas de sprites
```

Ideas clave para seguir sumando cosas:

- **Personaje nuevo**: copiar un archivo de `src/characters/`, cambiarle el `id` y sumarlo en `src/characters/index.js`.
- **Ataques**: son datos (`startup`, `active`, `recovery`, `damage`, `knockback`, `hitbox`...). Cada personaje puede pisar valores en su campo `moves`.
- **Escenario nuevo**: copiar `src/stages/forest.js` y sumarlo en `src/stages/index.js`.
- **Poderes especiales**: cada personaje tiene un campo `special(fighter, game)` que se ejecuta con E / J.
