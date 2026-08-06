# GEMINI.md - Contexto y Guía del Proyecto "Relaciones Íntimas"

Este archivo contiene la especificación técnica, arquitectura, convenciones y contexto del proyecto **Relaciones Íntimas**, diseñado para guiar a asistentes de Inteligencia Artificial (Gemini / Antigravity) en el mantenimiento, análisis y desarrollo continuo de la codebase.

---

## 1. Descripción General del Proyecto

- **Título:** Relaciones Íntimas - Libro vivo
- **Subtítulo:** _Reflexiones artísticas sobre el campo vincular_
- **Institución:** Departamento de Artes Dramáticas, Universidad Nacional de las Artes (UNA), Buenos Aires, Argentina.
- **Directora de Investigación:** Luciana Estévez
- **Codirector & Diseño Editorial:** Raúl Federico Lacabanne
- **Naturaleza del Proyecto:** Publicación digital interactiva, multimedia y artística ("Libro vivo") desarrollada sobre la plataforma de presentaciones **Slidev**. Integra componentes interactivos de audio, navegación bidimensional (matriz 2D), fichas catalográficas dinámicas y un diseño visual inmersivo para proyectos de investigación artística.

---

## 2. Stack Tecnológico

| Tecnología / Librería | Versión / Tipo | Función Principal |
| :--- | :--- | :--- |
| **[Slidev](https://sli.dev/)** | `@slidev/cli` `^52.14.1` | Motor de presentación basado en Markdown y Vite |
| **[Vue.js](https://vuejs.org/)** | `^3.5.29` (Vue 3 SFCs) | Componentes reactivos UI, layouts y lógica de navegación |
| **[Vite](https://vitejs.dev/)** | Bundler integrado | Compilación rápida y HMR en desarrollo |
| **[Howler.js](https://howlerjs.com/)** | `^2.2.4` (`@types/howler` `^2.2.12`) | Control de audio en alta fidelidad y streaming HTML5 |
| **CSS Nativo / Custom** | Vanilla CSS (`style.css`) | Transiciones direccionales 2D, tipografía y diseño responsivo |
| **TypeScript** | Parcial / Compatible | Tipado en componentes Vue y scripts auxiliares (`snippets/`) |

---

## 3. Arquitectura y Estructura de Directorios

```
relaciones-intimas/
├── .github/
│   └── workflows/
│       └── deploy.yml        # CI/CD: Deploy automático a GitHub Pages
├── components/
│   ├── AudioPlayer.vue       # Reproductor de audio con Howler.js y control de eventos
│   ├── CatalogCard.vue       # Ficha de catalogación en fuente (CIP) escalable con ResizeObserver
│   ├── Counter.vue           # Componente interactivo de ejemplo (contador)
│   └── LogoSvg.vue           # Isologo vectorial institucional de la UNA
├── layouts/
│   ├── fullscreen-card.vue   # Layout de pantalla completa con imagen de fondo y gradiente
│   └── fullscreen-two-cols.vue # Layout de 2 columnas con soporte de posición e imagen de fondo
├── pages/
│   └── imported-slides.md    # Ejemplo de importación modular de diapositivas
├── public/
│   ├── audio/                # Archivos de audio mp3 para cada diapositiva (slide-01.mp3 a slide-06.mp3)
│   └── img/                  # Imágenes de fondo (slide-01.jpg a slide-06.jpg) e isologo (logo.svg)
├── snippets/
│   └── external.ts           # Fragmentos de código TypeScript reutilizables
├── .gitignore                # Archivos omitidos en Git
├── .npmrc                    # Configuración de registro npm
├── global-top.vue            # Capa global: Sistema de navegación matricial 2D, gestos y dot-grid
├── netlify.toml              # Configuración de despliegue para Netlify
├── package.json              # Dependencias y scripts de proyecto
├── slides.md                 # Archivo fuente principal del contenido del libro vivo
├── style.css                 # Estilos globales y reglas de transición de la grilla 2D
├── vercel.json               # Configuración de reescrituras para Vercel
└── README.md                 # Documentación pública para usuarios y desarrolladores
```

---

## 4. Componentes y Funcionalidades Clave

### 4.1 Navegación Matricial 2D (`global-top.vue` & `style.css`)
- **Matriz Bidimensional:** La presentación organiza las diapositivas en una grilla fija de **10 columnas por N filas** (calculado dinámicamente según el total de slides).
- **Controles de Navegación:**
  - **Teclado:** Intercepta `ArrowRight` (derecha), `ArrowLeft` (izquierda), `ArrowUp` (arriba) y `ArrowDown` (abajo).
  - **Gestos Táctiles (Swipe):** Detección de dirección en evento `touchmove` y ejecución en `touchend` con umbral de 50px.
  - **Indicador Matriz de Puntos (Dot Grid):** Renderizado flotante en la esquina inferior derecha con retroalimentación visual (`active`, `exists`) y navegación mediante click directo.
- **Transiciones Direccionales CSS:**
  - El script asigna temporalmente `data-nav-dir="right|left|up|down"` al elemento `<body>`.
  - `style.css` aplica animaciones de desplazamiento (`translateX` / `translateY`) combinadas con opacidad a través de `.grid-nav-enter-active` y `.grid-nav-leave-active`.

### 4.2 Reproductor Multimedia (`components/AudioPlayer.vue`)
- **Motor:** Integración con Howler.js en modo `html5: true`.
- **Rutas Dinámicas:** Resuelve la ubicación del recurso utilizando `import.meta.env.BASE_URL` para garantizar el funcionamiento correcto tanto en subrutas de GitHub Pages (`/relaciones-intimas/`) como en el servidor local (`/`).
- **Detención Automática:** Escucha el evento global `grid:stop-audio` emitido por `global-top.vue` al cambiar de slide para pausar de inmediato la reproducción.

### 4.3 Ficha Catalográfica CIP (`components/CatalogCard.vue`)
- **Tipografía Institucional / Editorial:** Utiliza la fuente serif `Linux Libertine` vía Google Fonts.
- **Escalado Confiable:** Emplea un `ResizeObserver` sobre el contenedor interno para medir las dimensiones reales (`naturalHeight`, `naturalWidth`) y aplicar `transform: scale(...)` de manera precisa, previniendo desencuadres o problemas de reflow al cargar la fuente asíncronamente.

### 4.4 Layouts Personalizados (`layouts/`)
- **`fullscreen-card.vue`:** Diseñado para diapositivas conceptuales. Muestra una imagen de fondo full-bleed con una capa de gradiente oscuro (`linear-gradient`) y tipografía contrastante.
- **`fullscreen-two-cols.vue`:** Disposición en 2 columnas equilibradas (`1fr 1fr`), ideal para créditos, portadas e índices. Permite definir la alineación vertical (`top` o `center`).

---

## 5. Flujo de Trabajo y Comandos

### Scripts de NPM
- **Desarrollo Local:**
  ```bash
  npm run dev
  ```
  Inicia el servidor de desarrollo de Slidev y abre el navegador por defecto en `http://localhost:3030`.

- **Compilación de Producción:**
  ```bash
  npm run build
  ```
  Genera la aplicación SPA estática en el directorio `dist/` con la ruta base `/relaciones-intimas/`.

- **Previsualización de Build:**
  ```bash
  npm run preview
  ```
  Servidor local para probar los archivos en `dist/`.

- **Exportación a PDF / PNG:**
  ```bash
  npm run export
  ```
  Exporta la presentación a formato de documento estático.

---

## 6. Despliegue Multiplataforma

1. **GitHub Pages (Automatizado):**
   - Workflow en `.github/workflows/deploy.yml`.
   - Se ejecuta ante cada `push` a la rama `main`.
   - Utiliza la acción `peaceiris/actions-gh-pages@v4` para publicar el directorio `./dist`.
2. **Netlify:**
   - Configurado vía `netlify.toml`.
   - Publish directory: `dist`. Node version: `20`. Redirección SPA fallback a `/index.html`.
3. **Vercel:**
   - Configurado vía `vercel.json`.
   - Output directory: `dist`. Reescritura de rutas a `/index.html`.

---

## 7. Directivas y Reglas para Asistentes de IA

Cuando trabajes en este código, respeta estrictamente las siguientes convenciones:

1. **Resolución de Recursos Multimedia:**
   - Todo componente o layout que reciba props de rutas a imágenes o audios debe resolver el path prefijando `import.meta.env.BASE_URL`.
   - Los archivos de audio de las slides se almacenan en `public/audio/` (`slide-XX.mp3`) y las imágenes en `public/img/` (`slide-XX.jpg`).
2. **Navegación y Eventos:**
   - No elimines ni alteres el evento personalizado `window.dispatchEvent(new CustomEvent('grid:stop-audio'))` al implementar nuevos mecanismos de cambio de slide, ya que garantiza que el audio no se solape entre diapositivas.
3. **Contenido en `slides.md`:**
   - Cada diapositiva nueva debe separarse con `---`.
   - Mantener el frontmatter de Slidev al inicio de `slides.md` (theme: default, colorSchema: dark, transition: grid-nav).
4. **Preservación Tipográfica y Estilos:**
   - Respetar la tipografía `Linux Libertine` para la Ficha Catalográfica.
   - Mantener las clases `.credits`, `.authors` y las configuraciones de contraste de texto en los layouts oscuros.
