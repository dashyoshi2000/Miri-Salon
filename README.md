# ✨ “Miri” Salón ✨

Sitio web oficial de **“Miri” Salón** (Santa Ana Nextlalpan, Estado de México), actualizado con la **Edición Navideña y Gala de Año Nuevo con Fuegos Artificiales**, manteniendo intactas todas las secciones, controles y detalles existentes del salón.

---

## 📍 Información del Salón

- **Dirección:** Av. 2 de Marzo Manzana 024, Colonia Central, C.P. 55790, Santa Ana Nextlalpan, Estado de México.
- **Plus Code:** `PWQF+JV Santa Ana Nextlalpan`
- **Horario de atención:** Lunes a Sábado de 9:00 a.m. a 5:00 p.m. (Domingo cerrado).
- **Calificación en Google Maps:** ⭐ **4.9 / 5.0** (basado en 21 opiniones).
- **Atención personalizada:** Srita. Miriam.

---

## 🎆 Características Principales

- **Fuegos Artificiales en Canvas (`#fireworks-canvas`):**
  - Motor animado en HTML5 Canvas con múltiples estilos de explosión (crisantemo, sauce dorado y multicolor, doble anillo, caleidoscopio, estrella y destellos).
  - Amplia paleta multicolor festiva (oro champagne, rubí, turquesa, magenta, amatista, esmeralda, zafiro, coral, naranja fuego y arcoíris) adaptable tanto al tema claro (**Invernal**) como al tema oscuro (**Nochebuena / Noche de Fuegos**).
  - Botón de activar/pausar en la barra superior (`Fuegos` / `Sin fuegos`), botones de salva celebratoria (`Lanzar Fuegos` / `Lanzar Gran Salva`) y lanzamiento interactivo al hacer clic o tocar cualquier área libre de la página.
- **Sección Gala de Año Nuevo (`#anio-nuevo`):**
  - Cuenta regresiva en tiempo real (días, horas, minutos y segundos) rumbo al Año Nuevo, con celebración automática al llegar a medianoche y durante la primera semana de enero.
  - Tarjetas temáticas de estilos y rituales capilares para Nochevieja y Año Nuevo.
  - Acceso directo al modo **Noche de Fuegos** (tema oscuro) para resaltar la pirotecnia.
- **Nieve Navideña en Canvas (`#snow-canvas`):**
  - Copos cristalinos y destellos dorados suaves con botón independiente de encendido/pausa (`Nieve` / `Sin nieve`) y persistencia en `localStorage`.
- **Guirnalda de Luces Festivas (`#christmas-lights` y `#footer-lights`):**
  - 4 modos seleccionables con persistencia en `localStorage`: **Gala 2027**, **Luces** (clásicas multicolor), **Doradas** y **Apagadas**.
- **Tema Dual (`Invernal` / `Nochebuena`):**
  - Cambio fluido entre paleta clara invernal y paleta oscura nocturna guardado en `localStorage`.
- **Música Ambiental (`jingle-bell-rock.mp3`):**
  - Reproductor integrado en la barra de navegación y botón flotante con controles **Play / Stop** y ecualizador visual.
- **Estado de Horario en Vivo:**
  - Indicador dinámico de **Abierto / Cerrado** según el día y hora local, además de resaltar el día actual en la tabla de horarios.

---

## 🗂️ Estructura del Proyecto

| Archivo | Descripción |
| :--- | :--- |
| `index.html` | Estructura semántica del sitio, secciones temáticas, controles y mapa embebido de Google Maps. |
| `styles.css` | Hojas de estilo responsivas, variables CSS para temas claro/oscuro, luces festivas y diseño Gala de Año Nuevo. |
| `script.js` | Lógica de fuegos artificiales, nieve en canvas, cuentas regresivas, cambio de tema, modos de luces, música y horario en vivo. |
| `logo-miri.jpg` | Logotipo oficial de “Miri” Salón. |
| `favicon.png` / `favicon.svg` | Íconos oficiales del sitio web. |
| `jingle-bell-rock.mp3` | Pista de audio navideña para el reproductor del sitio. |
| `README.md` | Documentación general del proyecto. |

---

## 📑 Secciones del Sitio

1. **Inicio (`#inicio`):** Presentación principal, insignias de temporada, cuentas regresivas de Navidad y Año Nuevo, botones de acción y medalla conmemorativa.
2. **Servicios (`#servicios`):** Extensiones de cabello, cortes y crecimiento sano, estilismo/alaciado/peinados y tratamientos capilares.
3. **Navidad (`#temporada`):** Looks recomendados para posadas, Nochebuena y Año Nuevo.
4. **Año Nuevo (`#anio-nuevo`):** Panel interactivo de cuenta regresiva y fuegos artificiales, más rituales de fin de año.
5. **La Experiencia (`#experiencia`):** Pilares de atención personalizada por Miriam.
6. **Galería (`#galeria`):** Mosaico visual de inspiración y estilismo.
7. **Reseñas (`#resenas`):** Opiniones reales de clientes en Google Maps.
8. **Ubicación (`#ubicacion`):** Dirección, Plus Code, horarios detallados y mapa interactivo de Google Maps.

---

## 🚀 Visualización Local

Este proyecto es un sitio estático puro (HTML, CSS y JavaScript sin dependencias de compilación).

1. Clona o descarga el repositorio en tu equipo.
2. Abre `index.html` directamente en tu navegador, o bien inicia un servidor estático local (por ejemplo, con la extensión **Live Server** de VS Code) para disfrutar de todas las funciones multimedia sin restricciones locales del navegador.

---

## 🛠️ Tecnologías Utilizadas

- **HTML5**, **CSS3** (CSS Grid, Flexbox, Custom Properties) y **JavaScript (ES6+)**
- **HTML5 Canvas API** (efectos independientes de nieve y fuegos artificiales)
- **Google Fonts** (`Cormorant Garamond` y `Plus Jakarta Sans`)
- **Lucide Icons** (`lucide@latest`)
