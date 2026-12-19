// servir.mjs — Servidor local para probar el libro en la compu y en el celular.
//
//   node servir.mjs            (puerto 8080)
//   node servir.mjs 3000       (otro puerto)
//
// Arma index.html al arrancar y lo vuelve a armar cada vez que cambia algo en
// contenido/ o en plantilla.html. Escucha en toda la red local, así que el
// celular (conectado al mismo wifi) puede abrir la dirección que se muestra.

import { createServer } from 'node:http'
import { createReadStream, statSync, watch } from 'node:fs'
import { join, extname, normalize, dirname, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { networkInterfaces } from 'node:os'
import { spawnSync } from 'node:child_process'

const raiz = dirname(fileURLToPath(import.meta.url))
const PUERTO = +process.argv[2] || 8080

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
}

function construir() {
  const r = spawnSync(process.execPath, [join(raiz, 'construir.mjs')], { stdio: 'inherit' })
  if (r.status !== 0) console.error('✗ Error al construir (revisá el mensaje de arriba).')
}
construir()

let espera = null
const reconstruir = () => { clearTimeout(espera); espera = setTimeout(construir, 150) }
watch(join(raiz, 'contenido'), { recursive: true }, reconstruir)
watch(join(raiz, 'plantilla.html'), reconstruir)

createServer((req, res) => {
  let ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (ruta.endsWith('/')) ruta += 'index.html'
  const archivo = normalize(join(raiz, ruta))
  if (!archivo.startsWith(raiz + sep) || /[\\/](node_modules|\.git)([\\/]|$)/.test(archivo)) {
    res.writeHead(403).end('Prohibido'); return
  }
  let info
  try { info = statSync(archivo) } catch { res.writeHead(404).end('No encontrado'); return }
  if (!info.isFile()) { res.writeHead(404).end('No encontrado'); return }

  const tipo = TIPOS[extname(archivo).toLowerCase()] || 'application/octet-stream'
  const cabeceras = { 'Content-Type': tipo, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' }

  // Pedidos parciales (Range): Safari los necesita para reproducir y adelantar audio
  const rango = req.headers.range?.match(/bytes=(\d*)-(\d*)/)
  if (rango) {
    let inicio = rango[1] === '' ? info.size - +rango[2] : +rango[1]
    let fin = rango[1] !== '' && rango[2] !== '' ? +rango[2] : info.size - 1
    fin = Math.min(fin, info.size - 1)
    if (isNaN(inicio) || inicio < 0 || inicio > fin) {
      res.writeHead(416, { 'Content-Range': `bytes */${info.size}` }).end(); return
    }
    res.writeHead(206, { ...cabeceras, 'Content-Range': `bytes ${inicio}-${fin}/${info.size}`, 'Content-Length': fin - inicio + 1 })
    if (req.method === 'HEAD') { res.end(); return }
    createReadStream(archivo, { start: inicio, end: fin }).pipe(res)
    return
  }
  res.writeHead(200, { ...cabeceras, 'Content-Length': info.size })
  if (req.method === 'HEAD') { res.end(); return }
  createReadStream(archivo).pipe(res)
}).listen(PUERTO, '0.0.0.0', () => {
  console.log(`\n📖 Libro-mapa servido.`)
  console.log(`   En esta compu:   http://localhost:${PUERTO}/`)
  for (const lista of Object.values(networkInterfaces())) {
    for (const i of lista ?? []) {
      if (i.family === 'IPv4' && !i.internal) console.log(`   En el celular:   http://${i.address}:${PUERTO}/   (mismo wifi)`)
    }
  }
  console.log(`\n   Se reconstruye solo al guardar cambios en contenido/. Ctrl+C para cortar.\n`)
})
