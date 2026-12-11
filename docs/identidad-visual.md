# Especificaciones de Identidad Visual

**SIE-X · Observatorio Astrofísico de Macaravita**  
*Fundación Edbertho Leal Quirós*

Documento técnico para el Departamento de IT. Reúne los valores exactos de color y tipografía para implementarlos en la página web, las redes sociales, el correo institucional y los documentos de la Fundación Edbertho Leal Quirós.

---

## 1. Paleta de color

| Nombre | HEX | RGB | Uso |
| --- | --- | --- | --- |
| **Azul Frontera** | `#0754BC` | `7, 84, 188` | Color insignia: logo, titulares, botones y enlaces. |
| **Verde Territorio** | `#009345` | `0, 147, 69` | Íconos, gráficos y acentos. Texto blanco encima solo en tamaño grande. |
| **Noche Macaravita** | `#0A1B3D` | `10, 27, 61` | Fondos oscuros, encabezados, pie de página y video. |
| **Oro Estelar** | `#F2B632` | `242, 182, 50` | Acento: cifras clave y llamados a la acción. Máximo 5 %. |
| **Bruma** | `#EAF1FB` | `234, 241, 251` | Fondo claro de páginas y secciones. |
| **Grafito** | `#1E2633` | `30, 38, 51` | Texto de lectura sobre fondos claros. |
| **Verde Bosque** | `#00703A` | `0, 112, 58` | Verde para texto pequeño sobre blanco. |

- **Proporción recomendada:** 60 % neutros (Bruma / Noche), 25 % Azul Frontera, 10 % Verde Territorio, 5 % Oro Estelar.
- **Impresión (CMYK y Pantone):** pendientes de validar con el impresor.

---

## 2. Variables CSS

Definidas en [`styles/tokens.css`](../styles/tokens.css):

```css
:root {
  --siex-azul: #0754BC;    /* Azul Frontera */
  --siex-verde: #009345;   /* Verde Territorio */
  --siex-noche: #0A1B3D;   /* Noche Macaravita */
  --siex-oro: #F2B632;     /* Oro Estelar */
  --siex-bruma: #EAF1FB;   /* Bruma */
  --siex-grafito: #1E2633; /* Grafito */
  --siex-bosque: #00703A;  /* Verde Bosque */
  --siex-fuente: Arial, Helvetica, sans-serif;
}
```

---

## 3. Tipografía

- **Familia única:** `Arial` (alternativa del sistema: `Helvetica, sans-serif`).
- **Regla de carga:** No se usan fuentes adicionales, lo que evita cargas externas y garantiza el mismo aspecto en todos los equipos.

| Elemento | Fuente / peso | Tamaño | Color |
| --- | --- | --- | --- |
| **Títulos** | Arial Bold | 36 a 60 pt (web: `2.25rem` a `3.75rem`) | Azul Frontera (`#0754BC`) o Noche (`#0A1B3D`) |
| **Subtítulos** | Arial Bold | 20 a 28 pt | Verde Bosque (`#00703A`) |
| **Cuerpo de texto** | Arial Regular | 12 a 18 pt (web: mínimo `16px`) | Grafito (`#1E2633`) |
| **Destacados y cifras** | Arial Bold | 24 pt o más | Oro Estelar (`#F2B632`), solo sobre Noche (`#0A1B3D`) |

---

## 4. Combinaciones de color y accesibilidad

**Meta:** contraste mínimo `4,5:1` en texto normal y `3:1` en texto grande (WCAG AA).

| Combinación | Contraste | Resultado |
| --- | --- | --- |
| Blanco sobre Azul Frontera | 7,0:1 | Cumple |
| Blanco sobre Noche | 16,9:1 | Cumple |
| Oro sobre Noche | 9,3:1 | Cumple |
| Noche sobre Bruma | 14,9:1 | Cumple |
| Blanco sobre Verde Bosque | 6,2:1 | Cumple |
| Blanco sobre Verde Territorio | 4,0:1 | Solo texto grande |
| Oro sobre blanco | 1,8:1 | **No usar** |
| Azul sobre Verde Territorio | Bajo | **No usar** |

---

## 5. Notas de implementación

- **Exactitud cromática:** Usar siempre los valores HEX de este documento; no aproximar colores "a ojo" ni usar los filtros automáticos de las plantillas.
- **Botones principales:** Fondo Azul Frontera (`#0754BC`) con texto blanco (`#FFFFFF`).
- **Botón de llamado a la acción destacado (CTA):** Fondo Oro Estelar (`#F2B632`) con texto Noche (`#0A1B3D`).
- **Enlaces en texto corrido:** Azul Frontera (`#0754BC`), subrayados. Evitar el verde `#009345` para texto pequeño.
- **Redes sociales:** Foto de perfil y portada con fondo Noche (`#0A1B3D`) o Azul Frontera (`#0754BC`); textos en Arial Bold.
- **Correo institucional:** Firma en Arial 10 a 11 pt, nombre en Azul Frontera (`#0754BC`), resto en Grafito (`#1E2633`).
- **Contacto del proyecto:** `contacto@proyectosiex.org`
