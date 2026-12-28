# Palizonka en Google Play: todo lo que pide la tienda

En esta carpeta está todo lo que se sube a Play Console. Lo tiene que subir **un adulto con su cuenta de desarrollador** de Google Play.

## Archivos para subir

| Lo que pide Google | Archivo |
|---|---|
| Ícono de la app (512×512) | `icono-512.png` |
| Gráfico destacado (1024×500) | `grafico-destacado-1024x500.png` |
| Capturas de pantalla (mínimo 2) | `captura-1-menu.png`, `captura-2-pelea.png`, `captura-3-jefe.png`, `captura-4-tienda.png` |
| Política de privacidad | https://sebasmonsu.github.io/stick-legends/privacy.html |
| La app (`.aab`) | se arma en PWABuilder (ver paso 2) |

## Textos de la ficha (copiar y pegar)

**Nombre de la app** (máx. 30):
```
Palizonka
```

**Descripción breve** (máx. 80):
```
Peleas de palitos: más de 180 luchadores, jefes gigantes y fiesta de 20.
```

**Descripción completa:**
```
¡Bienvenido a PALIZONKA, el juego de peleas de palitos!

Elegí entre más de 180 luchadores, cada uno con sus propios poderes: rayos, portales, motos, lápices mágicos, agujeros negros y mucho más.

MODOS DE JUEGO
• VERSUS: 1 contra 1 contra la computadora o contra un amigo.
• JEFES: enfrentá de 5 a 30 jefes gigantes que cambian de forma cuando se enojan.
• FIESTA: todos contra todos, hasta 20 jugadores.
• UNIRSE: usá tu celular como control y jugá en la sala de otro dispositivo con un código de 4 números.

TIENDA Y MEJORAS
Ganá monedas peleando, comprá personajes (los más poderosos cuestan más) y mejorá su vida, fuerza y velocidad.

PERSONAJES SECRETOS
Hay personajes escondidos que solo se consiguen con códigos secretos. ¿Los encontrás a todos?

• Gratis
• Sin cuenta ni registro
• Funciona sin internet (las salas con otros celulares necesitan internet)
• Creá tus propios mapas con el editor
```

## Pasos

1. **Cuenta:** un adulto entra a https://play.google.com/console, crea la cuenta de desarrollador (US$25, una sola vez) y verifica su identidad.
2. **Armar la app:** en https://www.pwabuilder.com pegá `https://sebasmonsu.github.io/stick-legends/` → **Start** → **Package for stores** → **Android** → **Generate Package**.
   - App name: `Palizonka`
   - Package ID: `io.github.sebasmonsu.palizonka` (**no se puede cambiar nunca más**)
   - Display mode: `Fullscreen`
   - Descargás un `.zip` con el `.aab` y la clave de firma (`signing.keystore` + su contraseña). **Guardá la clave en un lugar seguro, fuera de este repositorio:** sin ella no se puede actualizar la app nunca más.
3. **Crear la app en Play Console:** *Crear app* → nombre `Palizonka`, idioma Español, **Juego**, **Gratis**.
4. **Configuración de la app** (lo que Play Console va marcando):
   - Política de privacidad: el link de arriba.
   - Acceso a la app: *todo disponible sin restricciones*.
   - Anuncios: **Sí, contiene anuncios** (la propaganda de WAR ONLINE cuenta como anuncio).
   - Clasificación de contenido: cuestionario → categoría *Juego*; violencia de caricatura/fantasía, sin sangre; sin compras con dinero real; sin chat; los jugadores pueden jugar juntos en salas.
   - Público objetivo: elegí las edades. Si incluís menores de 13, Google pide reglas extra (Families).
   - Seguridad de los datos: **No recopila ni comparte datos**.
5. **Ficha de Play Store:** pegá los textos de arriba y subí el ícono, el gráfico destacado y las capturas.
6. **Subir el `.aab`:** *Pruebas → Prueba cerrada* → crear versión → subir el `.aab`. Agregá a los testers (si la cuenta es personal y nueva, Google pide unos 12 testers durante 14 días; mirá el número exacto en la consola).
7. Cuando termine la prueba: **Producción → Solicitar acceso** y enviar a revisión. Google tarda unos días en aprobarla.

## Después
Los cambios del juego llegan solos a la app, porque carga la página de GitHub Pages. Solo hace falta subir un `.aab` nuevo si cambia el nombre, el ícono o la configuración de la app.
