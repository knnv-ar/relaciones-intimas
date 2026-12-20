// libro.js — Navegación del libro-mapa. Sin dependencias.
//
// El mapa es una grilla de FILAS × COLUMNAS pantallas. La "cámara" se mueve
// cambiando dos variables CSS (--cam-f y --cam-c) en #mapa; la transición la
// hace el navegador con transform, así que es fluida también en el celular.

(() => {
  'use strict'

  const mapa = document.getElementById('mapa')
  const FILAS = +mapa.dataset.filas
  const COLUMNAS = +mapa.dataset.columnas
  const reducirMovimiento = matchMedia('(prefers-reduced-motion: reduce)')

  // ─── Pantallas existentes ─────────────────────────────────
  const celdas = new Map()                       // "f,c" → <section>
  const clave = (f, c) => f + ',' + c
  for (const el of mapa.querySelectorAll('.celda')) celdas.set(clave(+el.dataset.f, +el.dataset.c), el)
  const existe = (f, c) => celdas.has(clave(f, c))
  const celda = (f, c) => celdas.get(clave(f, c))

  const DIRECCIONES = {
    arriba:    { df: -1, dc: 0 },
    abajo:     { df: 1,  dc: 0 },
    izquierda: { df: 0,  dc: -1 },
    derecha:   { df: 0,  dc: 1 },
  }
  const vecina = (f, c, dir) => {
    const d = DIRECCIONES[dir]
    return existe(f + d.df, c + d.dc) ? { f: f + d.df, c: d.dc + c } : null
  }

  let actual = null                              // { f, c }

  // ─── Imágenes: se cargan la actual y sus 4 vecinas ────────
  const cargarImagen = (f, c) => {
    const img = celda(f, c)?.querySelector('img.fondo[data-src]')
    if (!img) return
    img.src = img.dataset.src
    img.removeAttribute('data-src')
  }
  const cargarAlrededor = (f, c) => {
    cargarImagen(f, c)
    for (const dir in DIRECCIONES) {
      const v = vecina(f, c, dir)
      if (v) cargarImagen(v.f, v.c)
    }
  }

  // ─── Ir a una pantalla ────────────────────────────────────
  function irA(f, c, { animar = true, actualizarURL = true } = {}) {
    if (!existe(f, c)) return false
    const anterior = actual
    if (anterior && anterior.f === f && anterior.c === c) { volverAlCentro(); return false }

    // Duración según la distancia (los saltos largos viajan un poco más lento)
    const distancia = anterior ? Math.hypot(f - anterior.f, c - anterior.c) : 0
    mapa.style.setProperty('--duracion', reducirMovimiento.matches ? '0.2s'
      : Math.min(0.6 + 0.12 * Math.max(0, distancia - 1), 1.3).toFixed(2) + 's')

    if (!animar) mapa.classList.add('sin-transicion')
    mapa.style.setProperty('--cam-f', f - 1)
    mapa.style.setProperty('--cam-c', c - 1)
    mapa.style.setProperty('--dx', '0px')
    mapa.style.setProperty('--dy', '0px')
    if (!animar) { mapa.getBoundingClientRect(); mapa.classList.remove('sin-transicion') }

    if (anterior) {
      const el = celda(anterior.f, anterior.c)
      el.inert = true
      pausarAudios(el)
    }
    const el = celda(f, c)
    el.inert = false
    const ventana = el.querySelector('.ventana')
    ventana.scrollTop = 0
    ajustarAlrededor(f, c)
    actual = { f, c }

    cargarAlrededor(f, c)
    actualizarPosicion()
    actualizarFlechas()
    if (actualizarURL) history.replaceState(null, '', '#f' + f + '-c' + c)
    return true
  }

  function mover(dir) {
    if (!actual) return false
    const v = vecina(actual.f, actual.c, dir)
    if (!v) { volverAlCentro(); return false }
    return irA(v.f, v.c)
  }

  function volverAlCentro() {
    mapa.style.setProperty('--duracion', '0.35s')
    mapa.style.setProperty('--dx', '0px')
    mapa.style.setProperty('--dy', '0px')
  }

  // ─── Posición inicial y URL (#f2-c5) ──────────────────────
  const leerURL = () => {
    const m = location.hash.match(/^#f(\d+)-c(\d+)$/i)
    return m && existe(+m[1], +m[2]) ? { f: +m[1], c: +m[2] } : null
  }
  window.addEventListener('hashchange', () => {
    const p = leerURL()
    if (p) irA(p.f, p.c, { actualizarURL: false })
  })

  // ─── Grilla de posición ───────────────────────────────────
  const posicion = document.getElementById('posicion')
  posicion.style.setProperty('--columnas', COLUMNAS)
  const puntos = new Map()
  for (let f = 1; f <= FILAS; f++) {
    for (let c = 1; c <= COLUMNAS; c++) {
      const b = document.createElement('button')
      b.type = 'button'
      b.title = `Fila ${f}, columna ${c}`
      b.setAttribute('aria-label', b.title)
      b.disabled = !existe(f, c)
      b.addEventListener('click', () => irA(f, c))
      posicion.append(b)
      puntos.set(clave(f, c), b)
    }
  }
  function actualizarPosicion() {
    for (const [k, b] of puntos) b.setAttribute('aria-current', k === clave(actual.f, actual.c) ? 'true' : 'false')
  }

  // ─── Flechas de los bordes ────────────────────────────────
  const flechas = document.querySelectorAll('.flecha')
  for (const b of flechas) b.addEventListener('click', () => mover(b.dataset.dir))
  function actualizarFlechas() {
    for (const b of flechas) b.hidden = !vecina(actual.f, actual.c, b.dataset.dir)
  }

  // ─── Teclado ──────────────────────────────────────────────
  const TECLAS = { ArrowUp: 'arriba', ArrowDown: 'abajo', ArrowLeft: 'izquierda', ArrowRight: 'derecha' }
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const dir = TECLAS[e.key]
    if (dir) {
      // Si el foco está en un control que usa las flechas, no interferir
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return
      e.preventDefault()
      mover(dir)
    } else if (e.key === 'Home') {
      e.preventDefault()
      const p = mapa.dataset.inicio.match(/f(\d+)-c(\d+)/)
      irA(+p[1], +p[2])
    }
  })

  // ─── Rueda del mouse y trackpad ───────────────────────────
  // Un gesto = una pantalla. Si el texto de la pantalla tiene scroll,
  // primero se recorre el texto y recién en el borde se cambia de pantalla.
  let ruedaBloqueadaHasta = 0
  let ruedaAcum = { x: 0, y: 0 }
  let ruedaReinicio = 0
  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return                        // zoom con ctrl+rueda o pellizco
    const dx = e.deltaX, dy = e.deltaY
    const vertical = Math.abs(dy) >= Math.abs(dx)
    const ventana = e.target.closest?.('.ventana')
    if (vertical && ventana && puedeDesplazar(ventana, dy > 0 ? 1 : -1)) {
      ruedaBloqueadaHasta = performance.now() + 400  // que la inercia del scroll no cambie de pantalla
      return
    }
    e.preventDefault()
    const ahora = performance.now()
    clearTimeout(ruedaReinicio)
    ruedaReinicio = setTimeout(() => { ruedaAcum = { x: 0, y: 0 } }, 200)
    if (ahora < ruedaBloqueadaHasta) return
    ruedaAcum.x += dx
    ruedaAcum.y += dy
    const UMBRAL = 40
    let dir = null
    if (Math.abs(ruedaAcum.y) >= Math.abs(ruedaAcum.x) && Math.abs(ruedaAcum.y) > UMBRAL) dir = ruedaAcum.y > 0 ? 'abajo' : 'arriba'
    else if (Math.abs(ruedaAcum.x) > UMBRAL) dir = ruedaAcum.x > 0 ? 'derecha' : 'izquierda'
    if (dir) {
      ruedaAcum = { x: 0, y: 0 }
      ruedaBloqueadaHasta = ahora + 750
      mover(dir)
    }
  }, { passive: false })

  const puedeDesplazar = (el, sentido) => sentido > 0
    ? el.scrollTop + el.clientHeight < el.scrollHeight - 1
    : el.scrollTop > 0

  // ─── Gestos táctiles: el mapa sigue al dedo ───────────────
  let toque = null
  mapa.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || !actual) { cancelarToque(); return }
    const t = e.touches[0]
    const ventana = e.target.closest('.ventana')
    toque = {
      x0: t.clientX, y0: t.clientY, t0: performance.now(),
      dx: 0, dy: 0, eje: null, modo: null,
      ventana,
      arriba: ventana ? !puedeDesplazar(ventana, -1) : true,
      abajo:  ventana ? !puedeDesplazar(ventana, 1)  : true,
    }
  }, { passive: true })

  mapa.addEventListener('touchmove', (e) => {
    if (!toque || toque.modo === 'scroll') return
    if (e.touches.length !== 1) { cancelarToque(); return }
    const t = e.touches[0]
    toque.dx = t.clientX - toque.x0
    toque.dy = t.clientY - toque.y0
    if (!toque.eje) {
      if (Math.max(Math.abs(toque.dx), Math.abs(toque.dy)) < 10) return
      toque.eje = Math.abs(toque.dx) > Math.abs(toque.dy) ? 'x' : 'y'
      // Gesto vertical sobre un texto con scroll que todavía no llegó al borde:
      // es lectura, no navegación.
      if (toque.eje === 'y' && ((toque.dy > 0 && !toque.arriba) || (toque.dy < 0 && !toque.abajo))) {
        toque.modo = 'scroll'
        return
      }
      toque.modo = 'arrastre'
      mapa.classList.add('sin-transicion')
    }
    if (toque.modo !== 'arrastre') return
    // Sigue al dedo; si no hay pantalla en esa dirección, ofrece resistencia
    let d = toque.eje === 'x' ? toque.dx : toque.dy
    const dir = direccionDelGesto(toque.eje, d)
    if (!vecina(actual.f, actual.c, dir)) d = d * 0.25
    mapa.style.setProperty('--dx', (toque.eje === 'x' ? d : 0) + 'px')
    mapa.style.setProperty('--dy', (toque.eje === 'y' ? d : 0) + 'px')
  }, { passive: true })

  mapa.addEventListener('touchend', terminarToque, { passive: true })
  mapa.addEventListener('touchcancel', cancelarToque, { passive: true })

  // Arrastrar el dedo hacia la izquierda lleva a la pantalla de la derecha, etc.
  function direccionDelGesto(eje, d) {
    if (eje === 'x') return d < 0 ? 'derecha' : 'izquierda'
    return d < 0 ? 'abajo' : 'arriba'
  }

  function terminarToque() {
    if (!toque) return
    const { modo, eje, dx, dy, t0 } = toque
    toque = null
    if (modo !== 'arrastre') return
    mapa.classList.remove('sin-transicion')
    const d = eje === 'x' ? dx : dy
    const tam = eje === 'x' ? innerWidth : innerHeight
    const velocidad = Math.abs(d) / Math.max(1, performance.now() - t0)   // px/ms
    if (Math.abs(d) > tam * 0.18 || (velocidad > 0.35 && Math.abs(d) > 30)) {
      mover(direccionDelGesto(eje, d))
    } else {
      volverAlCentro()
    }
  }

  function cancelarToque() {
    if (toque?.modo === 'arrastre') { mapa.classList.remove('sin-transicion'); volverAlCentro() }
    toque = null
  }

  // ─── Textos que no entran: se habilita el scroll táctil ───
  const revisarDesborde = (v) => v.classList.toggle('desborda', v.scrollHeight > v.clientHeight + 1)

  // ─── Que el texto entre sin scroll ────────────────────────
  // Si el contenido de una pantalla no entra, o quedaría debajo de la grilla de
  // posición, se achica la tipografía solo lo justo (variable --escala, entre 1
  // y ESCALA_MINIMA). Si ni así entra, queda el scroll como último recurso.
  const ESCALA_MINIMA = 0.6
  const entra = (v) => v.scrollHeight <= v.clientHeight + 1
  // ¿Algún texto queda debajo de la grilla de posición? Se miden los renglones
  // (no las cajas de los párrafos, que ocupan todo el ancho de la columna).
  const MARGEN_GRILLA = 8
  function tapaLaGrilla(v) {
    const g = posicion.getBoundingClientRect()
    if (!g.width) return false
    const vr = v.getBoundingClientRect()
    const rango = document.createRange()
    for (const el of v.querySelectorAll('.contenido :is(p, li, h1, h2, h3, img, .ficha, .reproductor)')) {
      let rects
      if (el.matches('img, .ficha, .reproductor')) rects = [el.getBoundingClientRect()]
      else { rango.selectNodeContents(el); rects = rango.getClientRects() }
      for (const r of rects) {
        if (!r.width || !r.height) continue
        const x1 = r.left - vr.left, x2 = r.right - vr.left, y1 = r.top - vr.top, y2 = r.bottom - vr.top
        if (x2 > g.left - MARGEN_GRILLA && x1 < g.right + MARGEN_GRILLA &&
            y2 > g.top - MARGEN_GRILLA && y1 < g.bottom + MARGEN_GRILLA) return true
      }
    }
    return false
  }
  const queda = (v) => entra(v) && !tapaLaGrilla(v)
  // Busca la mayor escala (entre ESCALA_MINIMA y 1) con la que el texto queda
  // bien. Devuelve null si ni con la mínima queda.
  function mejorEscala(v, c) {
    c.style.removeProperty('--escala')
    if (queda(v)) return 1
    let lo = ESCALA_MINIMA, hi = 1
    c.style.setProperty('--escala', lo)
    if (!queda(v)) return null
    for (let i = 0; i < 7; i++) {                 // búsqueda binaria: ~1 % de precisión
      const m = (lo + hi) / 2
      c.style.setProperty('--escala', m)
      if (queda(v)) lo = m; else hi = m
    }
    return lo
  }
  function ajustarTexto(v) {
    const c = v.querySelector('.contenido')
    if (!c) return
    c.style.removeProperty('--canal')
    let escala = mejorEscala(v, c)
    // En dos columnas, si hubo que achicar, se prueba también dejar libre a la
    // derecha el ancho de la grilla de posición: a veces así entra más grande.
    if (escala !== 1 && v.classList.contains('plantilla-columnas')) {
      const g = posicion.getBoundingClientRect()
      const canal = Math.round(innerWidth - g.left + MARGEN_GRILLA - parseFloat(getComputedStyle(c).paddingRight))
      if (canal > 0) {
        c.style.setProperty('--canal', canal + 'px')
        const conCanal = mejorEscala(v, c)
        if (conCanal !== null && (escala === null || conCanal > escala + 0.01)) escala = conCanal
        else c.style.removeProperty('--canal')
      }
    }
    if (escala === null) escala = ESCALA_MINIMA
    if (escala === 1) c.style.removeProperty('--escala')
    else c.style.setProperty('--escala', escala.toFixed(3))
    revisarDesborde(v)
  }
  const ajustarAlrededor = (f, c) => {
    for (const [df, dc] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const el = celda(f + df, c + dc)
      if (el) ajustarTexto(el.querySelector('.ventana'))
    }
  }
  const observador = new ResizeObserver((entradas) => {
    for (const { target } of entradas) revisarDesborde(target.closest('.ventana'))
  })
  for (const v of mapa.querySelectorAll('.ventana')) {
    observador.observe(v)
    observador.observe(v.querySelector('.contenido'))
  }

  // ─── Audio ────────────────────────────────────────────────
  const formatear = (s) => {
    if (!isFinite(s)) return '0:00'
    return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')
  }
  for (const rep of mapa.querySelectorAll('.reproductor')) {
    let audio = null
    const boton = rep.querySelector('.rep-boton')
    const barra = rep.querySelector('.rep-barra')
    const progreso = rep.querySelector('.rep-progreso')
    const tiempo = rep.querySelector('.rep-tiempo')
    const crear = () => {
      if (audio) return audio
      audio = new Audio()
      audio.preload = 'metadata'
      audio.src = rep.dataset.src
      rep._audio = audio
      const pintar = () => {
        const dur = audio.duration
        progreso.style.width = (isFinite(dur) && dur > 0 ? (audio.currentTime / dur) * 100 : 0) + '%'
        tiempo.textContent = formatear(audio.currentTime) + (isFinite(dur) ? ' / ' + formatear(dur) : '')
      }
      audio.addEventListener('timeupdate', pintar)
      audio.addEventListener('loadedmetadata', pintar)
      audio.addEventListener('play', () => { boton.textContent = '⏸'; boton.setAttribute('aria-label', 'Pausar') })
      audio.addEventListener('pause', () => { boton.textContent = '▶'; boton.setAttribute('aria-label', 'Reproducir') })
      audio.addEventListener('ended', () => { audio.currentTime = 0; pintar() })
      return audio
    }
    boton.addEventListener('click', () => {
      const a = crear()
      if (a.paused) a.play().catch(() => {})
      else a.pause()
    })
    rep.querySelector('.rep-inicio').addEventListener('click', () => {
      const a = crear()
      a.currentTime = 0
      if (a.paused) a.play().catch(() => {})
    })
    const buscar = (x) => {
      const a = crear()
      const r = barra.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, (x - r.left) / r.width))
      if (isFinite(a.duration)) a.currentTime = p * a.duration
      else a.addEventListener('loadedmetadata', () => { a.currentTime = p * a.duration }, { once: true })
    }
    barra.addEventListener('pointerdown', (e) => {
      e.stopPropagation()
      barra.setPointerCapture(e.pointerId)
      buscar(e.clientX)
      const mover = (ev) => buscar(ev.clientX)
      const soltar = () => { barra.removeEventListener('pointermove', mover); barra.removeEventListener('pointerup', soltar) }
      barra.addEventListener('pointermove', mover)
      barra.addEventListener('pointerup', soltar)
    })
    // Que arrastrar sobre el reproductor no mueva el mapa
    rep.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true })
  }
  function pausarAudios(el) {
    for (const rep of el.querySelectorAll('.reproductor')) rep._audio?.pause()
  }

  // ─── Pantalla completa ────────────────────────────────────
  // Los navegadores solo la permiten tras un gesto del lector.
  // · En la compu: se pide con el primer clic o tecla, una sola vez; si el
  //   lector sale con Esc, se respeta.
  // · En celulares y tablets: se vuelve a pedir con cada toque mientras no
  //   esté en pantalla completa (por ejemplo, al volver de otra app).
  // (En iPhone Safari no existe esta función para páginas web.)
  const tactil = matchMedia('(hover: none) and (pointer: coarse)')
  const EVENTOS_PC = ['pointerup', 'touchend', 'keydown']
  const enPantallaCompleta = () => !!(document.fullscreenElement || document.webkitFullscreenElement)
  let pidiendo = false
  const pantallaCompleta = (e) => {
    if (e.type === 'keydown' && (e.key === 'Escape' || e.key === 'F11')) return
    if (!tactil.matches) EVENTOS_PC.forEach(ev => window.removeEventListener(ev, pantallaCompleta, true))
    const raiz = document.documentElement
    const pedir = raiz.requestFullscreen || raiz.webkitRequestFullscreen
    if (pidiendo || enPantallaCompleta() || !pedir) return
    pidiendo = true
    const listo = () => { pidiendo = false }
    try {
      const p = pedir.call(raiz)
      if (p?.then) p.then(listo, listo); else listo()
    } catch { listo() }
  }
  EVENTOS_PC.forEach(ev => window.addEventListener(ev, pantallaCompleta, { capture: true, passive: true }))

  // ─── Aviso para girar el dispositivo ──────────────────────
  // El aviso se muestra por CSS (táctil + vertical). Mientras está visible,
  // el mapa queda inactivo.
  const verticalTactil = matchMedia('(hover: none) and (pointer: coarse) and (orientation: portrait)')
  const visor = document.getElementById('visor')
  const actualizarAviso = () => { visor.inert = verticalTactil.matches }
  verticalTactil.addEventListener('change', actualizarAviso)
  actualizarAviso()

  // Al girar o cambiar el tamaño, la cámara se reubica sin animación
  // (mantiene la misma pantalla del mapa).
  let finRedimension = 0
  window.addEventListener('resize', () => {
    mapa.classList.add('sin-transicion')
    clearTimeout(finRedimension)
    finRedimension = setTimeout(() => {
      mapa.classList.remove('sin-transicion')
      if (actual) ajustarAlrededor(actual.f, actual.c)
    }, 200)
  })
  document.fonts?.ready.then(() => { if (actual) ajustarAlrededor(actual.f, actual.c) })

  // ─── iPhone y iPad: sugerir "Agregar a inicio" ────────────
  // Safari no permite pantalla completa en páginas web; abierto desde la
  // pantalla de inicio, el libro ocupa toda la pantalla. La sugerencia se
  // muestra una vez por visita (hasta que se cierra con ×), solo en Safari de iPhone/iPad y si no se abrió
  // ya desde la pantalla de inicio.
  const esIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)   // iPad con iPadOS
  const desdeInicio = navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches
  const esSafari = /Safari/.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent)
  const sugerencia = document.getElementById('sugerencia-inicio')
  let yaSugerido = false
  try { yaSugerido = sessionStorage.getItem('sugerencia-inicio') === 'vista' } catch {}
  if (sugerencia && esIOS && esSafari && !desdeInicio && !yaSugerido) {
    sugerencia.hidden = false
    const cerrar = () => {
      sugerencia.hidden = true
      try { sessionStorage.setItem('sugerencia-inicio', 'vista') } catch {}
    }
    document.getElementById('sugerencia-cerrar').addEventListener('click', cerrar)
  }

  // ─── Sin menú contextual ──────────────────────────────────
  window.addEventListener('contextmenu', (e) => e.preventDefault())

  // ─── Arranque ─────────────────────────────────────────────
  const inicio = leerURL() ?? (() => {
    const m = mapa.dataset.inicio.match(/f(\d+)-c(\d+)/)
    if (m && existe(+m[1], +m[2])) return { f: +m[1], c: +m[2] }
    const primera = mapa.querySelector('.celda')
    return primera ? { f: +primera.dataset.f, c: +primera.dataset.c } : null
  })()
  if (inicio) irA(inicio.f, inicio.c, { animar: false, actualizarURL: !!location.hash })

  // API mínima para probar desde la consola: libro.irA(3, 7)
  window.libro = { irA, mover, get actual() { return { ...actual } } }
})()
