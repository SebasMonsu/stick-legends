# Palizonka

Juego 2D de combate de stickmen en pixel art (HTML5 Canvas + JavaScript, sin motor ni dependencias).
Resolución interna 640×360 (se ve nítido en 1280×720, 1920×1080...), cámara con parallax, rondas al mejor de 3.

## Cómo abrirlo en el navegador

El juego usa módulos de JavaScript, así que **hay que abrirlo con un servidor local** (si hacés doble clic en `index.html` el navegador lo bloquea). Cualquiera de estas opciones sirve:

- **Con Node.js** (recomendado): en la carpeta del proyecto ejecutá `npm start` y abrí <http://localhost:8080>
- **Con Python**: `python -m http.server 8080` y abrí <http://localhost:8080>
- **Con VS Code**: instalá la extensión *Live Server*, clic derecho en `index.html` → *Open with Live Server*.

Después de cambiar código o sprites, solo recargá la página (F5).

## Publicarlo como página web (GitHub Pages)

El archivo `.github/workflows/pages.yml` publica el juego solo, cada vez que se sube un cambio. Para activarlo una sola vez:

1. En GitHub, en el repositorio: **Settings → General → Danger Zone → Change visibility → Public** (con la cuenta gratis, Pages solo funciona en repositorios públicos).
2. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. **Actions → Publicar juego → Run workflow**.

El juego queda en `https://sebasmonsu.github.io/stick-legends/`, sin necesidad de cuenta de Claude. Ahí funciona todo, también las salas en red (UNIRSE).

## Cómo se juega

Al abrir el juego te pregunta si jugás en **COMPUTADORA** o **CELULAR**. Después: 1) elegís tu luchador, 2) el rival (CPU o Jugador 2; en celular solo CPU) y 3) el escenario.

En **celular** hay un joystick y un botón para cada cosa: GOLPE, PODER 1, PODER 2, SALTO, IMPULSO y VOLAR (Héroe y Ángel). El **Ninja** abre una hoja para dibujar con el dedo: si dibujás una espada, casa, muro, plataforma o pelota, aparece eso (plantillas en `src/powers/recognizer.js`).
Durante la pelea no se puede cambiar de personaje; con **Esc** volvés al menú.

| Acción | Jugador 1 | Jugador 2 |
|---|---|---|
| Moverse | A / D | ← / → |
| Saltar (doble salto en el aire) | W o Espacio | ↑ |
| Volar (Héroe, Ángel) | saltar en el aire sin saltos restantes; W sube, S baja | ↑ / ↓ |
| Bajar de una plataforma | S + W | ↓ + ↑ |
| Atacar (combo de 3 golpes / ataque aéreo) | F | K |
| Impulso (dash) | G o Shift izq. (o tocar 2 veces rápido ← o →) | L (o 2 veces rápido) |
| Burla / festejo (+energía) | T | O |
| Poder | E | J |
| Poder 2 | Q (o S + E) | U (o ↓ + J) |
| Volar / dejar de volar (Héroe, Ángel) | R | I |

La primera vez el juego te pide tu **nombre** (queda guardado; se cambia con el botón **HOLA …** del menú). Aparece en las barras de vida y arriba de tu luchador en vez de P1 / J1.

Golpes nuevos: **↓ + golpe** = barrida (y sigue con gancho), **↓ + golpe en el aire** = patada en picada, **↑ + golpe en el aire** = patada mortal, **impulso + golpe** = embestida, y el 3er golpe del combo sigue con una patada giratoria. Cada personaje tiene su propio festejo.

Globales: **Esc** menú · **C** CPU/Jugador 2 · **P** pausa · **B** ver hitboxes · **H** ayuda · **doble clic** pantalla completa.
También funciona con **joystick** (A salta, X golpe, B impulso, Y poder) y en **celular** con botones en pantalla.

## Modos de juego

- **VERSUS**: 1 contra 1, contra la CPU o contra un amigo.
- **MODO JEFE**: 5 jefes seguidos, uno por uno (Entidad Gigante, Gólem Colosal, Rey Esqueleto, Mecha Titán y el jefe final Señor del Caos). Al vencer a cada uno se recupera vida. El primero es muy fácil y cada uno es más difícil. A mitad de vida cambian a su SEGUNDA FORMA, y todos tienen un MEGA LÁSER que cargan unos segundos (si les pegás mientras cargan, se interrumpe). Cada jugador elige 2 personajes: cuando cae el primero, entra el segundo. Se puede jugar de 1 o de 2 jugadores (juntos, no se pueden pegar entre ellos).
  - **Cantidad de jefes**: al elegir el escenario, con los botones **−** / **+** (o las teclas `-` / `+`) elegís de **5 a 30 jefes**. Hay 25 jefes nuevos (Dragón, Yeti, Pulpo, Faraón, …) y el último siempre es el Señor del Caos.
  - **Hasta 20 jugadores**: los celulares que entraron con UNIRSE juegan también contra los jefes. **Todos eligen 2 personajes** (en el celular: primero el luchador y después el de reserva); cuando cae el primero, entra el segundo. Con más jugadores, los jefes tienen más vida y el mapa es más ancho.
- **FIESTA (de 2 a 20 jugadores)**: todos contra todos. Gana la ronda el último en pie; gana el que llega a 2 rondas. En la compu juegan J1 (A/D/W/F...), y si querés J2 (flechas y K/L/J/U/I) y J3 (**teclado numérico**: 4/6 mover, 8 saltar, 5 bajar, 7 golpe, 9 impulso, 1 poder, 3 poder 2, 0 volar), cada uno como JUGADOR, CPU o NADIE (botón o tecla C). Los demás juegan desde sus **celulares** con el código de sala. **Con más jugadores el mapa es más ancho** (repite sus plataformas), y en cada celular **la cámara sigue a tu luchador**, que tiene arriba la marca **VOS J5**.
- **UNIRSE (jugar en red)**: en la pantalla de modos la compu muestra **SALA ####**. En el celular abrí el mismo link → **UNIRSE** → escribí el código. **El número de jugador es automático**: el primer celular es el 2, el siguiente el 3, y así (la compu es el 1). Después **elegís tu personaje en el celular** y esperás a que la compu empiece la FIESTA. Funciona en cualquier internet, tanto en el link de Claude como en la página web de GitHub Pages. En la página web la conexión es directa entre los dispositivos (WebRTC con [PeerJS](https://peerjs.com), incluido en `src/vendor/`, licencia MIT) y usa el servidor gratuito de PeerJS solo para encontrarse.
- **LEGENDARIOS** (solo con código, botón CODIGO): todos con abrigo largo y capucha, cara blanca con una cruz y aura de energía.
  - **RAYO ETERNO** (código `RAYOETERNO`): cortes de rayo azul / tormenta de rayos.
  - **CARMESI** (`CARMESI`): dos cortes rojos / espinas que salen del piso.
  - **SOL DIVINO** (`SOLDIVINO`): flechas de luz / anillo de oro que protege y cura.
  - **VIENTO ESMERALDA** (`ESMERALDA`): cuchillas de viento / tornado.
  - **ESCARCHA REAL** (`ESCARCHA`): cristales de hielo / picos que congelan.
  - **SEÑOR DE LAS CADENAS** (`CADENAS`): cadena que atrapa / portal oscuro.
  - **INFIERNO** (`INFIERNO`): bola de fuego gigante / columna de fuego.
  - **GLITCH** (`GLITCH`): rayo digital / teletransporte.
- **CIPICO** (código **CIPICO**, el legendario violeta): personaje secreto re poderoso. **E** bolas de fuego lila que persiguen, **Q** escudo lila que devuelve los disparos, **R** se convierte en un **DRAGON INMORTAL** lila por 8 segundos (vuela y no le hacen daño).
- **CODIGO SECRETO**: botón **CODIGO** en la pantalla de modos. Con el código **INMORTAL** se desbloquea **El Inmortal** (al final de la lista de personajes): no le hacen daño (se pone blanco), pega muy fuerte, vuela sin cansarse y atraviesa plataformas y bloques.

## Mandos (GameSir, Xbox, PlayStation)

Funciona con mandos en la compu y en el celular (por ejemplo un **GameSir G8** enchufado al celular). Conectá el mando, abrí el juego y apretá cualquier botón: aparece **MANDO CONECTADO** y en el celular se esconden los botones de la pantalla.

| Botón | Acción |
|---|---|
| Palanca izquierda o cruz | moverse (arriba = saltar / subir volando) |
| A | saltar · aceptar en los menús |
| X | golpe |
| B / R2 | impulso · volver en los menús |
| Y | poder 1 |
| L1 / L2 | poder 2 |
| R1 | volar |
| ≡ (menú) | pausa |
| ⧉ (vista) | menú |

El primer mando es el Jugador 1 y el segundo el Jugador 2.

## Escenarios y editor de mapas

Hay 5 escenarios: Bosque, Ciudad, Templo del Cielo, Volcán y Laboratorio. En la pantalla de escenarios, **CREAR MAPA** abre un editor: elegís el fondo y arrastrás para dibujar bloques, plataformas, espinas (lastiman) y rebotes (te lanzan alto), sin límite de piezas. Los mapas se guardan en el navegador (se pueden editar o borrar).

## Personajes y poderes

| Personaje | Poderes |
|---|---|
| Héroe de Capa | Láser de los ojos (E), súper golpe (S+E), vuelo, súper fuerza |
| Ángel Dorado | Lanza su aureola como boomerang (E), vuelo |
| Vaquero del Aro | Gravedad: camina por paredes y techo (máx. 5 s), invierte su gravedad (E) o la del rival (Q) |
| Ninja del Lápiz | Dibuja un muro (E) o una plataforma (S+E), máximo 2 a la vez (`src/powers/pencil.js`) |
| Explorador Verde | Cambia de arma (E): espada o bláster |
| Rojo Portal | Pone portal A/B (E), agujero negro que atrae a todos (Q, 1 vez por partido) |
| Azul Multi-Extremidades | Golpes rápidos (poder por definir) |
| Verde Fútbol | Patea su pelota, que rebota unas veces (E); arco (Q): si el rival lo toca, pelotazo (cada 15 s) |
| Sombrero Invisible | Invisible 4 s (E), tira su sombrero que vuelve (Q) |
| Rosa Veloz | Modo velocidad 5 s: más rápida y pega más fuerte (E) |
| Piloto Azul | Moto (E) o avión (Q, vuela ~3 s): si choca al rival o apretás golpe, explota. Recibe menos daño |
| Sable Rojo | Sable gigante 5 s (E), después espera 15 s |
| Rojo Fuerte | Súper fuerza, golpe de fuerza (E), en el aire sin saltos: cae con fuerza al piso |
| Máscara de Cuerdas | Lazo que atrapa y trae al rival (E, después espera 5 s), gancho para colgarse (Q) |
| Reloj del Tiempo (creado por Claude) | Burbuja que congela al rival 2 s (E), rebobinar: vuelve 2 s atrás y recupera vida (Q) |
| Llama Ardiente | Bola de fuego que quema (E), explosión de fuego (Q) |
| Escarcha | Dardo que congela (E), escudo de hielo (Q) |
| Rayo Amarillo | Rayo del cielo (E), carrera eléctrica (Q) |
| Fantasma | Aparece detrás del rival (E), atravesar golpes (Q) |
| Robot X | Misil teledirigido (E), escudo de energía (Q) |
| Doctora Cura | Curarse (E), dardo de veneno (Q) |
| Rey Púrpura | Onda real que empuja (E), furia real (Q) |
| Pirata | Bala de cañón (E), gancho (Q) |
| Mago Azul | 3 misiles mágicos (E), teletransporte (Q) |
| Vampiro | Mordida que roba vida (E), murciélagos (Q) |
| Samurái | Corte veloz (E), guardia (Q) |
| Boxeador | Gancho al cielo (E), ráfaga de piñas (Q) |
| Astronauta | Vuela, láser (E), rayo tractor (Q) |
| Enredadera | Raíz que atrapa (E), se cura (Q) |
| Bombardero | Bomba (E), autoexplosión (Q) |
| Imán | Atraer (E), repeler (Q) |
| Cristal | Escudo espejo que devuelve proyectiles (E), lluvia de cristales (Q) |
| Gólem de Piedra | Terremoto (E), roca (Q), muy resistente |
| Rockero, Chef, Diablito, Ladrón, Científica, Arquero, Copo de Nieve, DJ Bajo, Payaso, Policía, Bombero, Surfista, Cazador de Sombras, Mimo, Luchador Enmascarado, Hacker, Titán, Pulga, Señor Arena, Señora Luz, Eco, Mago de Cartas | Pack: cada uno con 2 poderes (E y Q), ver su archivo en `src/characters/` |
| Momia, Zombi, Esqueleto, Vikingo, Caballero, Princesa Estrella, Hada, Bruja, Alien, Mecánico, Beisbolista, Tenista, Karateka, Luchador de Sumo, Ninja del Viento, Monje, Cyborg, Magma, Tormenta, Señor Oscuro, Arcoíris, Gamer, Skater, Cantante, Pintor, Buzo, Reina de Hielo, Granjero | Pack: cada uno con 2 poderes (E y Q) |
| Pack de 100 (joyas, elementos, espacio, ciencia ficción, fantasía, oficios y deportes) | Definidos en una línea cada uno en `src/characters/pack100.js` combinando recetas de poderes |
| Entidad Oscura (ENEMIGO) | 4 manos con garras, ataques muy rápidos, ráfaga de garras (E) |

Los poderes gastan **energía** (barra amarilla debajo de la vida), que se recarga sola.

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
- **Escenario nuevo**: copiar `src/stages/forest.js` (su `geometry` define suelo, plataformas y bloques) y sumarlo en `src/stages/index.js`.
- **Poderes**: cada personaje define `special` (E) y `specialDown` (S+E) en su archivo; la lógica de cada poder está en `src/powers/`.
- **Poderes especiales**: cada personaje tiene un campo `special(fighter, game)` que se ejecuta con E / J.

## Niveles

Cada dispositivo (compu o celular) tiene su **NIVEL**, que se guarda en ese dispositivo y sube jugando:
- FIESTA: 10 de experiencia por ronda jugada, 40 por ganar una ronda y 100 por ganar la pelea.
- JEFES: 15 (o más) por cada jefe derrotado y un premio grande al ganar todo.
- VERSUS: 20 por ronda ganada.

El nivel aparece en el menú (con su barra), sobre la cabeza de cada jugador (`J3 NV5`) y en la pantalla de espera del celular. Cuando subís, aparece "¡SUBISTE A NIVEL N!".

## Mundo de lava (secreto del bosque)

En el mapa del **bosque**, pegale **5 veces al muro de la derecha**: se rompe y, si caminás hasta el borde, entran todos juntos (como equipo) a un **mundo de lava** con rocas. Si tocás la lava te quema y te tira para la roca más cercana.
1. Aparece una **serpiente gigante**: cuando muerde y se queda trabada, ¡pegale! (ahí recibe el doble de daño). Al vencerla deja un **cubo 3D**.
2. Agarrá el cubo: **enseguida el juego **cambia a MODO 3D** y ves **con los ojos de tu luchador** (primera persona: ves tus brazos y pegás con las manos). **W / ↑** camina para adelante, **S / ↓** se da vuelta, **A / D** se mueve de costado, **Espacio** salta. Hay que estar a la misma profundidad que el rival para pegarle.
3. Llega un **dragón que tira fuego** (más fácil que antes). Se muere si rompen las **5 piedras brillantes** (las cuidan zombis) o pegándole directamente.

## Tienda: dinero, personajes y mejoras

- Jugando ganás **dinero** (lo mismo que la experiencia: rondas, jefes derrotados, victorias). Cada dispositivo guarda el suyo.
- Los primeros **6 personajes son gratis**. Los demás tienen candado y precio **según su PODER** (vida, fuerza, velocidad, resistencia y si vuela): DEBIL $150 · NORMAL $300 · BUENO $500 · FUERTE $800 · MUY FUERTE $1200 · LEGENDARIO $2000. En la tienda se ve la barra de PODER de cada uno. Para jugar con uno bloqueado, tocá ELEGIR: te pregunta si lo querés comprar y con otro toque lo comprás.
- En el menú está el botón **TIENDA** (muestra tus monedas). Ahí comprás personajes y **mejoras para cada personaje por separado**:
  - **VIDA**: +10% de vida por nivel.
  - **FUERZA**: +8% de daño por nivel.
  - **VELOC**: +6% de velocidad por nivel.
  - Cada mejora llega hasta el nivel 5. Cuesta 60, 120, 180, 240 y 300. Teclas 1, 2 y 3, o tocando los botones.
- **COLORES**: en la tienda, el botón **COLOR** muestra los otros colores del personaje (azul, verde, rojo, violeta, dorado, negro) y con **COMPRAR $100** lo comprás (después **USAR ESTE**). Si dos jugadores usan el mismo personaje con el mismo color, al segundo le toca otro color automáticamente.
- Al **ganar una pelea** te dan un premio extra (+$40) y cada vez que ganás dinero aparece **+$** arriba de tu luchador.
- Los rivales de la CPU pueden ser cualquier personaje. Los celulares usan sus propias compras y mejoras.

### Probar personajes

En la TIENDA, el botón **PROBAR (T)** te deja jugar con cualquier personaje, aunque no lo tengas, contra un **muñeco quieto**. En el modo prueba no ganás dinero ni experiencia. Con Esc volvés a la tienda.

### Códigos (botón CODIGO del menú)

| Código | Qué hace |
|---|---|
| `NIVEL` | +500 de experiencia (una vez; no da monedas) |
| `PIEDRAS` | desbloquea los 10 personajes de piedras preciosas |
| `ESPACIO` | desbloquea 11 personajes del espacio |
| `FANTASIA` | desbloquea 11 personajes de fantasía |
| `ENEMIGO` | desbloquea a la Entidad Oscura (Sombra) |
| `SUPERHEROE` | el Héroe con todas las mejoras al máximo |
| `TODOS` | desbloquea todos los personajes |
| `INMORTAL` | el personaje secreto Inmortal |
| `NACHO` | el personaje secreto Nacho: naranja, bajito y muy fuerte; tira nachos y el que recibe se queda quieto comiendo nachos sin poder atacar |
| `EUTANASIO` | el personaje secreto Eutanasio: una persona con orejas de conejo (con su nombre arriba). E tira zanahorias. Q, después de 5 segundos de pelea, muestra en todas las pantallas cómo se come una zanahoria dorada brillante y se vuelve un CONEJO GIGANTE (gordito, una oreja, ojos rojos brillantes) que aplasta al caminar: el rival queda bajito y aplastado. El mapa se agranda y se vuelve negro con fuego y zanahorias cayendo; en la ronda siguiente todo vuelve a la normal |

## Celular o computadora: automático

El juego descubre solo si se abrió en un celular/tablet o en una computadora y entra directo al menú. Si se equivoca, con ATRAS en el menú se puede elegir a mano.

## En la sala, todos ven todo

Los celulares de la sala ven lo mismo que la compu: explosiones, chispas, textos, anillos, paredes y casas dibujadas, portales, los nachos y quién está comiendo nachos.

## Propaganda (WAR ONLINE)

- En el menú de modos hay un cartel con la foto que invita a probar **WAR ONLINE** (sin la palabra "publicidad"). Al tocarlo se abre el juego en otra pestaña.
- Cada **3 rondas de VERSUS** aparece la propaganda a pantalla completa con la foto. A los **5 segundos** aparece una **X** arriba a la derecha para volver (o Esc). Tocar la foto abre el juego.
- El link, el nombre y los textos se cambian en `src/game/ad.js`; la foto es `assets/ad/war.jpg`.

## Política de privacidad

Está en `privacy.html`: https://sebasmonsu.github.io/stick-legends/privacy.html (es el link que pide Google Play).

## Instalar como aplicación

**Link para compartir:** https://sebasmonsu.github.io/stick-legends/ (código QR: `assets/icons/qr-instalar.png`)

El juego es una **aplicación web instalable** (PWA): tiene `manifest.webmanifest`, íconos y un service worker (`sw.js`) que lo deja jugar sin internet.

- **Android (Chrome):** abrí https://sebasmonsu.github.io/stick-legends/ → botón **INSTALAR** en el menú (o menú ⋮ → *Instalar aplicación*). Queda con su ícono, a pantalla completa.
- **Computadora (Chrome/Edge):** botón **INSTALAR** del menú o el ícono de instalar en la barra de direcciones.
- **iPhone (Safari):** Compartir → *Agregar a inicio*.
- **Google Play:** todo lo que pide la tienda (íconos, capturas, textos y pasos) está en la carpeta [`play-store/`](play-store/LEEME.md). Resumen: usá [PWABuilder](https://www.pwabuilder.com) con el link del juego → *Package for stores* → *Android*. Nombre de la app: **Palizonka**; ID del paquete sugerido: `io.github.sebasmonsu.palizonka`. También se puede con [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) (`bubblewrap init --manifest https://sebasmonsu.github.io/stick-legends/manifest.webmanifest`), que arma el `.aab` para subir. Hace falta una cuenta de desarrollador de Google Play a nombre de un adulto.
- **Que aparezca en Google:** la página tiene descripción, datos para buscadores y `sitemap.xml`. Para que Google la encuentre antes, el dueño la agrega en [Google Search Console](https://search.google.com/search-console) y envía el sitemap.
