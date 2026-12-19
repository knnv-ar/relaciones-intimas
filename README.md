# Relaciones íntimas — libro-mapa

[![GitHub Pages](https://img.shields.io/github/actions/workflow/status/knnv-ar/relaciones-intimas/deploy.yml?branch=main&style=for-the-badge&label=GitHub%20Pages)](https://knnv-ar.github.io/relaciones-intimas/)
[![UNA](https://img.shields.io/badge/UNA-Artes%20Dram%C3%A1ticas-730029?style=for-the-badge)](https://dramaticas.una.edu.ar)

> **Reflexiones artísticas sobre el campo vincular**
> Publicación digital del **Departamento de Artes Dramáticas** de la **Universidad Nacional de las Artes (UNA)**.

👉 **[Leer el libro en línea](https://knnv-ar.github.io/relaciones-intimas/)**

Un libro que se lee como un mapa: el lector lo recorre en cuatro direcciones, se detiene
donde quiere, lee los textos y escucha los audios que le interesen. Hecho con HTML, CSS y
JavaScript, sin frameworks.

---

El libro es un solo mapa de **10 × 5 pantallas** (cada una 1920 × 1080) y una "cámara" que se
desplaza sobre él. Sin frameworks: HTML, CSS y JavaScript (unos 12 KB comprimidos).

## Abrirlo

**En la compu, sin instalar nada:** doble clic en `index.html`.

**En la compu y en el celular (recomendado):**

```bash
npm start        # o: node servir.mjs
```

No hace falta `npm install`: no hay dependencias (el conversor de Markdown,
[marked](https://marked.js.org), está incluido en `vendor/`).

La consola muestra dos direcciones: `http://localhost:8080/` para la compu y
`http://192.168.x.x:8080/` para el celular (tiene que estar en el mismo wifi).
Si el celular no conecta, Windows suele preguntar si permite a Node en la red
privada: hay que aceptar.

Mientras `npm start` está corriendo, cada cambio que guardes en `contenido/`
se reconstruye solo: alcanza con recargar la página.

## Cómo se navega

| | Desktop | Celular |
|---|---|---|
| Moverse | flechas del teclado, rueda o trackpad, flechas en los bordes | deslizar el dedo (el mapa lo sigue) |
| Saltar | clic en la grilla de puntos | toque en la grilla de puntos |
| Volver al inicio | tecla Inicio | — |

En los bordes y esquinas del mapa solo se puede ir hacia donde hay pantallas
(el mapa "resiste" si se intenta salir). Si el texto de una pantalla no entra,
primero se desplaza el texto y recién en el borde se cambia de pantalla.

Cada pantalla tiene su dirección: `index.html#f2-c5` es fila 2, columna 5.

## Editar el contenido

Cada pantalla es un archivo `contenido/fF-cC.md` (F = fila 1–5, C = columna 1–10):

```markdown
---
plantilla: tarjeta
audio: audio/slide-01.mp3
---

# 01 · Primer encuentro

El silencio tiene su propia gramática.
```

Opciones del encabezado:

- `plantilla`: `tarjeta` (texto abajo a la izquierda, por defecto), `columnas`,
  `portada` (centrada) o `libre`.
- `imagen`: fondo de la pantalla. Si no se pone, usa `img/mapa/fF-cC.webp`.
- `audio`: archivo de audio; aparece un reproductor.
- `borrador: si` o `indice: no`: la pantalla no aparece en el índice.

Marcas dentro del texto (son comentarios, no se ven en ningún visor de Markdown):

- `<!-- columna -->` separa las columnas en la plantilla `columnas`.
- `<!-- audio -->` ubica el reproductor (si no está, va al final).
- `<!-- indice -->` inserta la lista de pantallas con título.

Se puede escribir HTML dentro del Markdown (como la ficha catalográfica).
Si falta el archivo de una posición, esa pantalla no existe y no se puede ir ahí.

Para cambiar el tamaño del mapa: `FILAS` y `COLUMNAS` al principio de `construir.mjs`.

## Archivos

```
contenido/        un .md por pantalla              ← se edita
img/mapa/         fragmentos del mapa (fF-cC.webp)
audio/            audios
plantilla.html    estructura de la página          ← se edita
estilos.css       diseño                           ← se edita
libro.js          navegación, audio, pantalla completa
construir.mjs     arma index.html desde contenido/
servir.mjs        servidor local con reconstrucción automática
manifest.webmanifest  datos para instalarlo como app (nombre, ícono, horizontal)
vendor/           marked (Markdown → HTML), solo para construir
index.html        GENERADO: no editar a mano
.github/workflows/deploy.yml  publicación automática en GitHub Pages
AGENTS.md         instrucciones para agentes de código (Antigravity, Claude Code…)
CLAUDE.md         remite a AGENTS.md
```

## Decisiones de diseño

- **Las imágenes son un único mapa continuo** cortado en 50 fragmentos. Por eso se
  muestran siempre en 16:9 y cubriendo la pantalla: en una compu se ve el fragmento
  entero; en un celular vertical se ve su parte central, pero los bordes entre
  fragmentos siguen empalmando al moverse.
- **El texto es HTML real** en una ventana del tamaño de la pantalla del lector:
  se adapta y se lee en el celular (no se achica como una imagen).
- Oscurecido uniforme del 10 % (`--oscurecido` en `estilos.css`), sin degradé.
  Los textos de la plantilla `tarjeta` van sobre un panel translúcido para que se
  lean sobre los papeles blancos; se quita con `--panel: transparent`.
- Las pantallas se ven sin scroll: si un texto no entra (por ejemplo, los créditos
  en un celular apaisado), la tipografía se achica solo lo justo para que entre
  (`ajustarTexto` en `libro.js`, mínimo 60 %). En pantallas grandes no se achica.
- Se cargan solo la imagen actual y sus 4 vecinas; los audios recién al reproducirlos,
  y se pausan al salir de la pantalla.
- En celulares y tablets en vertical aparece un aviso animado para girar el
  dispositivo; vuelve cada vez que se pone en vertical. Está en `plantilla.html` (`#girar`) y `estilos.css`.
- Pantalla completa con el primer gesto. En celulares y tablets se vuelve a activar
  con el próximo toque si se pierde (por ejemplo, al volver de otra app). En la compu
  se pide una sola vez y se respeta si el lector sale con Esc. En iPhone no existe
  esa función para la web: ahí aparece una sugerencia para **agregarlo a la
  pantalla de inicio**, y abierto desde ese ícono ocupa toda la pantalla, como
  una app (`manifest.webmanifest` e `img/iconos/`). En Android también se puede
  instalar así, y queda fijo en horizontal.
- Sin menú contextual.

---

## 👥 Créditos e Institución

### Dirección y Coordinación
- **Directora del proyecto de investigación:** Luciana Estévez
- **Codirector y Diseño Editorial:** Raúl Federico Lacabanne
- **Corrección:** Liliana Belinco

### Autores
Ezequiel Abregú, Pedro Antony, Federico Barabino, Mirna Barreiro, Alan Bray, María Eugenia Cappellari, Luciana Estévez, Laura Figueiras, Ayelén Guarino, Mauricio Gutiérrez, Euge Carla Jerez Ferrante, Julieta Koop, Raúl Federico Lacabanne, María Agustina Mirás, Juan Ramos, Carla Rímola, Natalia Monserrat Rodríguez, Santiago Tula y Sebastián Zavatarelli.

### Autoridades Institucionales

#### Universidad Nacional de las Artes (UNA)
- **Rectora:** Sandra Torlucci
- **Vicerrectora:** Diana Piazza
- **Secretario General:** Alejandro Ades
- **Secretaria de Asuntos Académicos:** Yamila Volnovich
- **Secretaria de Investigación y Posgrado:** Daniela Perrotta
- **Secretaria de Extensión Cultural y Bienestar Estudiantil:** Cecilia Tosoratti

#### Departamento de Artes Dramáticas
- **Decano Director:** Sergio Sabater
- **Secretaria Académica:** Patricia Vignolo
- **Coordinador Académico:** Alejandro Rozenholc
- **Secretaria de Investigación y Posgrado:** Luciana Estévez
- **Prosecretaria de Investigación y Posgrado:** Silvana Franco
- **Secretaria de Extensión Cultural y Bienestar Estudiantil:** Mayra Carlos

---

---

## 🌐 Publicación

- **GitHub Pages:** con cada `push` a `main`, `.github/workflows/deploy.yml` arma
  `index.html` y publica solo lo que necesita el navegador.
- **Netlify** (`netlify.toml`) y **Vercel** (`vercel.json`): mismo procedimiento.

La versión anterior, hecha con Slidev, queda en el historial de git (commit `c2a59c1`).

---

## 📄 Licencia y Derechos

© 2026, Luciana Estévez.  
© 2026, de la presente edición: **Universidad Nacional de las Artes — Departamento de Artes Dramáticas**.

*French 3614. C1425AXD. Ciudad Autónoma de Buenos Aires, Argentina.*  
*Teléfono: (54.11) 4962-6044 — [dramaticas.una.edu.ar](https://dramaticas.una.edu.ar)*

Queda hecho el depósito que marca la Ley 11.723.  
Hecho en Argentina.
