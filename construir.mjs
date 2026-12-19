// construir.mjs — Arma index.html a partir de los Markdown de contenido/.
//
//   node construir.mjs
//
// Cada archivo contenido/fF-cC.md es una pantalla del mapa (F = fila, C = columna).
// Arriba lleva un encabezado (frontmatter) entre líneas "---" con opciones:
//
//   plantilla: tarjeta | columnas | portada | libre   (por defecto: tarjeta)
//   imagen:    ruta de la imagen de fondo             (por defecto: img/mapa/fF-cC.webp)
//   audio:     ruta de un audio                       (opcional)
//   borrador:  si                                     (no aparece en el índice)
//   indice:    no                                     (no aparece en el índice)
//
// En el texto se pueden usar estas marcas (son comentarios HTML, invisibles en
// cualquier visor de Markdown):
//   <!-- columna -->  separa la columna izquierda de la derecha (plantilla columnas)
//   <!-- audio -->    lugar donde va el reproductor (si no está, va al final)
//   <!-- indice -->   lista automática de las pantallas con título

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { marked } from './vendor/marked.esm.js'   // marked 18.4.2 (MIT), incluido para no necesitar npm install

// ─── Tamaño del mapa ────────────────────────────────────────
const FILAS = 5
const COLUMNAS = 10
const INICIO = 'f1-c1'

const raiz = dirname(fileURLToPath(import.meta.url))
const dirContenido = join(raiz, 'contenido')

const escapar = (s) => String(s)
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;')

// Frontmatter simple: líneas "clave: valor". Ignora comentarios con #.
function leerEncabezado(texto) {
  const m = texto.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!m) return { datos: {}, cuerpo: texto }
  const datos = {}
  for (const linea of m[1].split(/\r?\n/)) {
    const l = linea.replace(/\s+#.*$/, '').trim()
    if (!l || l.startsWith('#')) continue
    const i = l.indexOf(':')
    if (i < 0) continue
    datos[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  }
  return { datos, cuerpo: texto.slice(m[0].length) }
}

const sinEtiquetas = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
  .replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'")
  .replaceAll('&lt;', '<').replaceAll('&gt;', '>')

function reproductor(src) {
  return `<div class="reproductor" data-src="${escapar(src)}">` +
    `<button type="button" class="rep-inicio" aria-label="Volver al principio">⏮</button>` +
    `<button type="button" class="rep-boton" aria-label="Reproducir">▶</button>` +
    `<div class="rep-barra" role="slider" aria-label="Posición del audio" tabindex="-1"><div class="rep-progreso"></div></div>` +
    `<span class="rep-tiempo">0:00</span>` +
    `</div>`
}

// ─── Leer las pantallas ─────────────────────────────────────
const celdas = []
for (const archivo of readdirSync(dirContenido).sort()) {
  const m = archivo.match(/^f(\d+)-c(\d+)\.md$/i)
  if (!m) continue
  const f = +m[1], c = +m[2]
  if (f < 1 || f > FILAS || c < 1 || c > COLUMNAS) {
    console.warn(`⚠ ${archivo}: fuera del mapa de ${FILAS}×${COLUMNAS}, se ignora.`)
    continue
  }
  const { datos, cuerpo } = leerEncabezado(readFileSync(join(dirContenido, archivo), 'utf8'))
  const id = `f${f}-c${c}`
  const imagenPorDefecto = `img/mapa/${id}.webp`
  const imagen = datos.imagen ?? (existsSync(join(raiz, imagenPorDefecto)) ? imagenPorDefecto : '')
  const titulo = (cuerpo.match(/^#\s+(.+)$/m) || [])[1]?.trim() ?? ''
  celdas.push({ f, c, id, datos, cuerpo, imagen, titulo })
}

celdas.sort((a, b) => a.f - b.f || a.c - b.c)

// ─── Índice automático ──────────────────────────────────────
const enIndice = celdas.filter(x => x.titulo && x.datos.borrador !== 'si' && x.datos.indice !== 'no')
const htmlIndice = '<ol class="indice">' + enIndice.map(x =>
  `<li><a href="#${x.id}">${escapar(sinEtiquetas(marked.parseInline(x.titulo)))}</a></li>`
).join('') + '</ol>'

// ─── Convertir cada pantalla a HTML ─────────────────────────
function celdaHTML(x) {
  const plantilla = (x.datos.plantilla || 'tarjeta').toLowerCase()
  let md = x.cuerpo.replace(/<!--\s*indice\s*-->/gi, htmlIndice)
  const tieneMarcaAudio = /<!--\s*audio\s*-->/i.test(md)
  if (x.datos.audio) md = md.replace(/<!--\s*audio\s*-->/gi, reproductor(x.datos.audio))

  let interior
  if (plantilla === 'columnas') {
    const partes = md.split(/<!--\s*columna\s*-->/i)
    interior = partes.map(p => `<div class="columna">${marked.parse(p)}</div>`).join('')
  } else {
    interior = marked.parse(md)
  }
  if (x.datos.audio && !tieneMarcaAudio) interior += reproductor(x.datos.audio)
  if (plantilla === 'tarjeta') interior = `<div class="panel">${interior}</div>`

  const etiqueta = x.titulo ? sinEtiquetas(marked.parseInline(x.titulo)) : `Pantalla ${x.id}`
  return `
<section class="celda" id="celda-${x.id}" data-f="${x.f}" data-c="${x.c}" style="--f:${x.f - 1};--c:${x.c - 1}" aria-label="${escapar(etiqueta)}" inert>
  ${x.imagen ? `<img class="fondo" data-src="${escapar(x.imagen)}" alt="" decoding="async">` : ''}
  <div class="ventana plantilla-${escapar(plantilla)}"><div class="contenido">${interior}</div></div>
</section>`
}

const htmlCeldas = celdas.map(celdaHTML).join('\n')
const plantillaHTML = readFileSync(join(raiz, 'plantilla.html'), 'utf8')
const salida = plantillaHTML
  .replace('{{FILAS}}', FILAS)
  .replace('{{COLUMNAS}}', COLUMNAS)
  .replace('{{INICIO}}', INICIO)
  .replace('<!-- CELDAS -->', () => htmlCeldas)

writeFileSync(join(raiz, 'index.html'), salida)
console.log(`✓ index.html: ${celdas.length} pantallas en un mapa de ${FILAS}×${COLUMNAS}.`)
