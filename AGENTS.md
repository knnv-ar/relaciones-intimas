# Relaciones íntimas · instrucciones para agentes de código

Este archivo es la única fuente de instrucciones para agentes (Antigravity CLI lo lee
directamente; Claude Code lo importa desde `CLAUDE.md`). La documentación para personas
está en `README.md`.

## Qué es

Libro-mapa digital del Departamento de Artes Dramáticas (UNA): un único mapa de
**5 filas × 10 columnas** de pantallas 16:9 (1920×1080) que el lector recorre en cuatro
direcciones. Cada pantalla tiene un fondo (un fragmento del mapa), texto y, a veces, audio.
HTML, CSS y JavaScript sin frameworks ni dependencias de npm.

## Comandos

- `node construir.mjs` arma `index.html` desde `contenido/*.md` y `plantilla.html`.
- `node servir.mjs [puerto]` sirve en la red local (8080) y reconstruye al cambiar `contenido/`
  o `plantilla.html`. Imprime la dirección para probar en el celular.
- No hay `npm install`: `marked` está incluido en `vendor/marked.esm.js` (no editarlo).
- No hay suite de pruebas. Para verificar cambios, abrir con Playwright/Chromium en 1920×1080,
  1366×768, celular apaisado (p. ej. 800×360 y 667×375 táctil) y tablet, y revisar la consola.

## Archivos

| Archivo | Qué es |
|---|---|
| `contenido/fF-cC.md` | Una pantalla (F = fila 1–5, C = columna 1–10). **Se edita.** |
| `plantilla.html` | Estructura de la página: visor, flechas, grilla de posición, avisos. |
| `estilos.css` | Todo el diseño. Variables al principio de `:root`. |
| `libro.js` | Navegación, gestos, audio, ajuste del texto, pantalla completa, avisos. |
| `construir.mjs` | Markdown → `index.html`. `FILAS`, `COLUMNAS` e `INICIO` están arriba. |
| `index.html` | **Generado. Nunca editarlo a mano**: se pisa en cada build. Sí se commitea. |
| `img/mapa/fF-cC.webp` | Fragmentos del mapa, uno por pantalla. |
| `img/iconos/`, `manifest.webmanifest` | Ícono y datos para instalarlo en la pantalla de inicio. |
| `audio/` | Audios. |

### Formato de una pantalla

```markdown
---
plantilla: tarjeta      # tarjeta (por defecto) | columnas | portada | libre
imagen: img/...         # opcional; por defecto img/mapa/fF-cC.webp
audio: audio/x.mp3      # opcional; agrega el reproductor
borrador: si            # opcional; no aparece en el índice
indice: no              # opcional; no aparece en el índice
---
# Título
Texto…
```

Marcas en el cuerpo (comentarios HTML): `<!-- columna -->` separa columnas,
`<!-- audio -->` ubica el reproductor, `<!-- indice -->` inserta el índice automático.
Se puede usar HTML (p. ej. la ficha catalográfica `.ficha` en `f1-c2.md`).

## Decisiones de diseño (no cambiarlas sin que Raulo lo pida)

- **Un solo mapa con una cámara.** `#mapa` se mueve con `transform` vía `--cam-f`/`--cam-c`.
  Las transiciones son solo de desplazamiento: **nunca opacidad** ni fundidos.
- **Las imágenes forman un mapa continuo** (19200×5400 cortado en 50). Se muestran siempre
  en 16:9 cubriendo la pantalla para que los bordes entre fragmentos empalmen.
- **Oscurecido uniforme del 10 %** (`filter: brightness(.9)`, `--oscurecido`). **Sin degradés.**
- **Ninguna pantalla con scroll.** Si el texto no entra o quedaría debajo de la grilla de
  posición, `ajustarTexto()` baja `--escala` solo lo justo (mínimo 0.6); en `columnas` prueba
  antes dejar un canal libre a la derecha (`--canal`). Toda tipografía dentro de `.contenido`
  debe multiplicarse por `var(--escala, 1)`. Preferir reacomodar el contenido antes que achicar.
- **Portada y columnas centradas en vertical**, con el mismo margen arriba y abajo (sin franja
  reservada abajo para la grilla de posición).
- **No hay modo vertical en celulares y tablets:** se muestra el aviso `#girar` (SVG animado)
  cada vez que el dispositivo está en vertical, **sin botón para seguir en vertical**.
  Respeta `prefers-reduced-motion`. En una ventana angosta de compu no aparece.
- **Pantalla completa:** en táctiles se vuelve a pedir con cada toque si se perdió; en la
  compu se pide una sola vez y se respeta si el lector sale con Esc. En iPhone no existe:
  se sugiere "Agregar a inicio" (`#sugerencia-inicio`).
- **Sin menú contextual** (clic derecho) y sin controles extra de navegación.
- **Grilla de puntos de posición abajo a la derecha** (a Raulo le gusta así).
- Texto de la plantilla `tarjeta` sobre un panel translúcido (`.panel`) para que se lea sobre
  papeles blancos.
- Se cargan solo la imagen actual y sus 4 vecinas; los audios recién al reproducirlos y se
  pausan al salir de la pantalla.
- La ficha catalográfica usa tipografía serif (Linux Libertine con alternativas).

## Convenciones

- Todo en **español rioplatense** (voseo): textos de la interfaz, comentarios, nombres de
  variables y funciones, mensajes de commit y PRs.
- Sin frameworks ni dependencias nuevas en el navegador. Rutas siempre **relativas**
  (el sitio se publica en `/relaciones-intimas/`).
- Después de tocar `contenido/`, `plantilla.html` o `construir.mjs`, correr
  `node construir.mjs` y commitear también `index.html`.
- Imágenes en WEBP (calidad ~85). Los PNG originales viven fuera del repo (`_respaldo-png/`).

## Publicación

- `main` está protegida (sin force push ni borrado): trabajar en una rama y abrir PR.
- Al fusionar en `main`, `.github/workflows/deploy.yml` corre `node construir.mjs`, copia
  solo los archivos del navegador a `_sitio/` y publica en GitHub Pages
  (https://knnv-ar.github.io/relaciones-intimas/). `netlify.toml` y `vercel.json` hacen lo mismo.
