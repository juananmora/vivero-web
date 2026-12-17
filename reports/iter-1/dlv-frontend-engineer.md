## Skills ejecutadas

Ninguna skill específica. Trabajo con las herramientas de edición, `npm test`, `npm run build && npm start` y el navegador (Chrome DevTools).

# Informe dlv-frontend-engineer · iter-1 · apply-accenture-look-and-feel

Slug: apply-accenture-look-and-feel · Iteración: iter-1

## Alcance

Implementación de `openspec/changes/apply-accenture-look-and-feel/` (REQ-01 a REQ-09). Solo se han tocado `public/index.html`, `public/styles.css` y `test/brand-style.test.js` (nuevo). `src/`, `package.json` y `package-lock.json` no cambian (`git status` sin cambios en ellos).

## Cambios de spec

Ninguno. El delta y `tasks.md` se han ejecutado tal cual. Solo se han marcado las tareas 1.1–4.4 como `- [x]`.

## Decisiones

- Logotipo: no se incluye. Se usa el marcador neutro «Vivero demo» (RF-05). No hay fichero de logotipo en `public/`.
- Paleta: fondo `#ffffff`, texto `#000000`, gris `#4d4d4d`, superficie `#f4f4f4`, púrpura de acento `#7500c0` (texto y precio), púrpura `#a100ff` para el foco.
- Fuentes: pila de sistema (`-apple-system, …, Arial, sans-serif`) en una sola variable `--font`. Sin ficheros de fuente.
- Cabecera con `.brand-bar` (marcador) y `.header-inner` (h1 y subtítulo). Pie con `.footer-inner`, aviso `.demo-notice` y `#version`.

## Verificación

**npm test** (salida resumida):

```
✔ uses the brand palette and drops the previous one
✔ uses system fonts only, with one family for body and titles
✔ cards, price and status message have the brand style
✔ links and buttons show a visible focus indicator
✔ text and control colours meet WCAG AA
✔ index.html has the brand marker, title, subtitle and version slot
✔ footer states that the demo is fictitious and not an Accenture product
✔ any logo file in public/ is served with a non-empty alt text
✔ formats the price in euros  (catalog.test.js, sin cambios)
✔ escapes what comes from the API
✔ reads the plants from the API
✔ serves the site and forwards the API  (serve.test.js, sin cambios)
ℹ tests 12 · pass 12 · fail 0
ℹ all files | 100.00 line | 95.45 branch | 100.00 funcs
```

Cobertura de línea desde `reports/lcov.info`: 47/47 (100 %), ≥ 80 %.

**Test de contraste (tarea 3.2):** con `--muted: #bbbbbb` el test falla con `--muted sobre --bg da 1.92:1, mínimo 4.5:1`. Tras revertir pasa de nuevo (8 pass, 0 fail en `brand-style.test.js`).

**Navegador (tarea 4.3):** `npm run build && npm start` (con `API_UPSTREAM` apuntando a un stub local de `GET /api/plants`, fuera del repo, ya retirado).
- Cabecera: marcador «Vivero demo», sin `<img>` en la cabecera.
- Tarjetas: 2 renderizadas con nombre, especie, luz, riego y precio (`7,20 €`, `12,50 €`).
- Estado: «2 plantas».
- Pie: `vivero-web local · local` en `#version`, y el aviso de demo.
- Sin API: el mensaje de error se muestra («No se ha podido cargar el catálogo…»).

**No comprobado:** foco por teclado con la vista real. La página no tiene enlaces ni botones interactivos, así que solo se comprueba la regla CSS `:focus-visible`, no su efecto al pulsar Tab. La revisión visual es DOM y estilos computados, no una inspección de capturas.

**Tarea 4.4:** `public/` no contiene ningún fichero de logotipo y `index.html` no tiene `<img>`.

## Artefactos

- `public/index.html`
- `public/styles.css`
- `test/brand-style.test.js`
- `openspec/changes/apply-accenture-look-and-feel/tasks.md`

## Pendiente

- Autorización de marca para el logotipo oficial (RF-05), antes de publicar.
- Para QA: la prueba de foco con teclado en el navegador, y la revisión de las capturas, que no se han versionado.
