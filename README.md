# Relaciones Íntimas — Libro vivo

[![Node.js](https://img.shields.io/badge/Node.js-v20%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Slidev](https://img.shields.io/badge/Slidev-v52.14-5d55fa?style=for-the-badge&logo=slides&logoColor=white)](https://sli.dev/)
[![Vue.js](https://img.shields.io/badge/Vue.js-v3.5-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![Deploy Status](https://img.shields.io/github/actions/workflow/status/knnv-ar/relaciones-intimas/deploy.yml?branch=main&style=for-the-badge&label=GitHub%20Pages)](https://knnv-ar.github.io/relaciones-intimas/)
[![UNA](https://img.shields.io/badge/UNA-Artes%20Dram%C3%A1ticas-730029?style=for-the-badge)](https://dramaticas.una.edu.ar)

> **Reflexiones artísticas sobre el campo vincular**  
> Publicación digital interactiva, multimedia y libro vivo de los proyectos de investigación del **Departamento de Artes Dramáticas** de la **Universidad Nacional de las Artes (UNA)**.

---

## 📋 Índice

- [Acerca del Proyecto](#-acerca-del-proyecto)
- [Características Principales](#-características-principales)
- [Demostración y Vista Previa](#-demostración-y-vista-previa)
- [Requisitos e Instalación](#-requisitos-e-instalación)
- [Comandos Disponibles](#-comandos-disponibles)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Arquitectura Técnica](#-arquitectura-técnica)
- [Créditos e Institución](#-créditos-e-institución)
- [Despliegue](#-despliegue)
- [Licencia](#-licencia)

---

## 📖 Acerca del Proyecto

**Relaciones íntimas** es un *libro vivo* que reúne ensayos, reflexiones artísticas y exploraciones del campo vincular desarrollados en el ámbito de investigación del Departamento de Artes Dramáticas (UNA). 

A diferencia de una publicación estática tradicional, este libro combina texto, imagen, voz y navegación espacial bidimensional para ofrecer una experiencia estética e inmersiva a través de la web.

---

## ✨ Características Principales

- 🧭 **Navegación Matricial 2D:** Exploración espacial de diapositivas dispuestas en una grilla bidimensional de 10 columnas. Soporta control por teclado (flechas direccionales) y gestos táctiles (*swipe* en dispositivos móviles).
- 🎨 **Transiciones Direccionales:** Efectos visuales de deslizamiento adaptativos (`right`, `left`, `up`, `down`) sincronizados dinámicamente según la dirección del desplazamiento.
- 🎧 **Audio Multimedia Interactivo:** Integración de reproductor de audio flotante (`AudioPlayer.vue`) potenciado por Howler.js con gestión de pausa automática al cambiar de slide.
- 🎴 **Ficha Catalográfica CIP Dinámica:** Réplica fiel de la catalogación en fuente de biblioteca (`CatalogCard.vue`) con tipografía serif *Linux Libertine* y escalado adaptativo mediante `ResizeObserver`.
- 📍 **Indicador Matriz de Puntos (Dot Grid):** Panel flotante en la esquina inferior derecha que muestra el mapa completo de la publicación y permite el salto directo a cualquier slide existente.
- 📱 **Diseño Inmersivo y Responsivo:** Layouts de pantalla completa con gradientes oscuros y soporte para alta resolución.

---

## 🖥️ Demostración y Vista Previa

La versión publicada en línea se despliega automáticamente en GitHub Pages:

👉 **[Ver el Libro Vivo en línea](https://knnv-ar.github.io/relaciones-intimas/)**

---

## 🛠️ Requisitos e Instalación

### Requisitos Previos

- [Node.js](https://nodejs.org/) v20.0.0 o superior.
- `npm` v10.0.0 o superior.

### Pasos de Instalación

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/knnv-ar/relaciones-intimas.git
   cd relaciones-intimas
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   Abre automáticamente tu navegador en `http://localhost:3030`.

---

## 🚀 Comandos Disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo interactivo de Slidev con HMR. |
| `npm run build` | Compila la aplicación SPA para producción en el directorio `dist/`. |
| `npm run preview` | Previsualiza localmente la compilación de producción generada en `dist/`. |
| `npm run export` | Exporta la presentación a formatos estáticos (PDF / PNG). |

---

## 📁 Estructura del Proyecto

```text
relaciones-intimas/
├── .github/workflows/
│   └── deploy.yml        # Workflow de GitHub Actions para despliegue automático
├── components/
│   ├── AudioPlayer.vue   # Reproductor de audio con Howler.js y auto-pause
│   ├── CatalogCard.vue   # Ficha catalográfica CIP con ResizeObserver
│   ├── Counter.vue       # Componente de prueba interactivo
│   └── LogoSvg.vue       # Isologo vectorial de la UNA
├── layouts/
│   ├── fullscreen-card.vue   # Layout de pantalla completa con gradiente
│   └── fullscreen-two-cols.vue # Layout de dos columnas para créditos y texto
├── public/
│   ├── audio/            # Archivos de audio mp3 por slide (slide-01 a 06)
│   └── img/              # Imágenes de fondo e isologotipos
├── global-top.vue        # Sistema global de navegación 2D, gestos y dot-grid
├── slides.md             # Contenido principal y estructura del libro vivo
├── style.css             # Estilos globales y animaciones de transición 2D
├── netlify.toml          # Configuración para despliegues en Netlify
├── vercel.json           # Configuración para despliegues en Vercel
├── GEMINI.md             # Documentación técnica detallada y guía para IA
└── package.json          # Archivo de configuración de scripts y dependencias
```

---

## ⚙️ Arquitectura Técnica

- **Framework de Presentación:** Built on top of [Slidev](https://sli.dev/), [Vue 3](https://vuejs.org/) y [Vite](https://vitejs.dev/).
- **Gestión de Audio:** [Howler.js](https://howlerjs.com/) con soporte de rutas dinámicas mediante `import.meta.env.BASE_URL` para asegurar compatibilidad en entornos locales y subrutas de producción.
- **Tipografía:** *Linux Libertine* (Google Fonts) para la Ficha CIP y tipografías sans-serif modernas para las diapositivas.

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
- **Secretaria de Investigación y Posgrado:** María Valdez
- **Secretaria de Extensión Cultural y Bienestar Estudiantil:** Cecilia Tosoratti

#### Departamento de Artes Dramáticas
- **Decano Director:** Sergio Sabater
- **Secretaria Académica:** Patricia Vignolo
- **Coordinador Académico:** Alejandro Rozenholc
- **Secretaria de Investigación y Posgrado:** Luciana Estévez
- **Prosecretaria de Investigación y Posgrado:** Silvana Franco
- **Secretaria de Extensión Cultural y Bienestar Estudiantil:** Mayra Carlos

---

## 🌐 Despliegue

Este proyecto está preparado para desplegarse en múltiples plataformas:

1. **GitHub Pages:** Despliegue automatizado con cada `push` a la rama `main` mediante GitHub Actions (`.github/workflows/deploy.yml`).
2. **Netlify:** Compatible a través de `netlify.toml` (Publish dir: `dist`, redirecciones SPA integradas).
3. **Vercel:** Compatible a través de `vercel.json` (Output dir: `dist`, reescrituras de rutas a `/index.html`).

---

## 📄 Licencia y Derechos

© 2026, Luciana Estévez.  
© 2026, de la presente edición: **Universidad Nacional de las Artes — Departamento de Artes Dramáticas**.

*French 3614. C1425AXD. Ciudad Autónoma de Buenos Aires, Argentina.*  
*Teléfono: (54.11) 4962-6044 — [dramaticas.una.edu.ar](https://dramaticas.una.edu.ar)*

Queda hecho el depósito que marca la Ley 11.723.  
Hecho en Argentina.
