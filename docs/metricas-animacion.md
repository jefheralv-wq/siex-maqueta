# Métricas de Animación, Fluidez y Sistema Liquid Glass

**SIE-X · Observatorio Astrofísico de Macaravita**  
*Fundación Edbertho Leal Quirós · Departamento de IT*

Documento técnico de la **interfaz de entrada** ([`index.html`](../index.html)) y del sistema reutilizable de recuadros cristalinos institucionales ([`styles/glass-ui.css`](../styles/glass-ui.css)).

---

## 1. Arquitectura de fluidez sin parpadeo (0 titileo)

Para garantizar reproducción absolutamente fluida al mover el cursor sobre la animación en PC, tablet y celular:

- **Estabilidad GPU del video:** se eliminaron por completo los `transform` dinámicos por `pointermove` y las máscaras `mask-image` multicapa sobre `<video>` (causa habitual de parpadeo / re-rasterización en DirectComposition).
- **Integración periférica sin recortes:** una viñeta estática suave (`.entry-edge-blend`) funde únicamente el margen exterior (~7 %) en **Noche Macaravita (`#0A1B3D`)**, manteniendo intacto al 100 % el logotipo metálico oficial, las ondas y `PROYECTO SIE-X`.
- **Doble búfer sincronizado por fotograma:** [`js/hero-animation.js`](../js/hero-animation.js) utiliza dos `<video>` con `requestVideoFrameCallback` y fundido cosenoidal de `1,40 s` (`active = 1`, `incoming = 0 → 1`), logrando bucle infinito sin saltos ni caídas de luminancia sobre el clip de `8,043 s`.
- **Telemetría silenciosa:** disponible en consola del navegador mediante `window.SIEXHeroMetrics` (`fps`, `frameTimeMs`, `activeBuffer`, `isCrossfading`, `loopsCompleted`).

---

## 2. Sistema de recuadros Liquid Glass institucional

Inspirado en la referencia visual [`docs/referencia-recuadros-glass.jpg`](referencia-recuadros-glass.jpg) e implementado exclusivamente con los colores HEX oficiales y `Arial, Helvetica, sans-serif` en [`styles/glass-ui.css`](../styles/glass-ui.css):

- `.siex-glass-shell`: bisel óptico exterior con reflejo superior Bruma (`#EAF1FB`) y dispersión prismática sutil en Azul Frontera (`#0754BC`), Verde Territorio (`#009345`) y Oro Estelar (`#F2B632`).
- `.siex-glass-btn--cta`: botón destacado de entrada en Oro Estelar (`#F2B632`) con texto Noche Macaravita (`#0A1B3D`, contraste `9,3:1`).
- `.siex-glass-btn--primary`: botón principal en Azul Frontera (`#0754BC`) con texto blanco (`7,0:1`).
- `.siex-glass-icon`: botón cuadrado en cristal para control discreto de pausa accesible (video 100 % silencioso).
- `.siex-glass-card` / `.siex-glass-card--light`: recuadros futuristas en cristal preparados para las próximas secciones del sitio.

---

## 3. Adaptabilidad responsiva

- **PC / Escritorio:** escenario 16:9 centrado con `100dvh` y cero desplazamiento innecesario.
- **Tablet (vertical y horizontal):** logotipo a ancho completo con proporción equilibrada y área táctil amplia.
- **Celular (vertical y horizontal):** ajuste por `100dvh`, `env(safe-area-inset-*)` y controles táctiles `>= 44 px`.
