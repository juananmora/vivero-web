## Skills ejecutadas

Ninguna skill específica. Trabajo con las herramientas de edición y `npm test`.

# Informe dlv-frontend-engineer · iter-3 · add-catalog-plant-count

Slug: add-catalog-plant-count · Iteración: iter-3

## Alcance

Implementación de `openspec/changes/add-catalog-plant-count/` (RF-01, RF-02, RNF-02), construida a partir del adlc-plan y del adlc-criterios de este intent. Solo se han tocado `public/index.html`, `src/app.js`, `src/catalog.js` y `test/catalog.test.js` (`git status --short` confirma que no cambian `package.json`, `compose.yaml`, `scripts/` ni ningún fichero de `vivero-api`).

## Cambios de spec

Ninguno. El delta `openspec/changes/add-catalog-plant-count/specs/plant-catalog-web/spec.md` (RF-01, RF-02, RNF-02) se ejecuta tal cual, sin ampliar ni recortar requisitos ni escenarios AC-01…AC-06.

## Implementación

- `public/index.html`: se añade `<h2 id="catalog-title">Catálogo</h2>` dentro de `<main>`, antes de `<ul id="plants">`, sin tocar `#status` ni el resto de la página (tarea 1.1).
- `src/catalog.js`: se añade la función pura exportada `catalogTitle(count)` — «Catálogo (N plantas)» para N≥2, «Catálogo (1 planta)» para N=1, «Catálogo (sin plantas)» para N=0 — sin dependencias del DOM (tarea 1.2).
- `src/app.js`: tras cargar el catálogo con éxito, se actualiza `#catalog-title` con `catalogTitle(plants.length)`. En el `catch` del error de carga no se toca `#catalog-title` ni el mensaje de `#status`, que conserva su texto actual (tarea 1.3, fuera de alcance confirmado).
- `test/catalog.test.js`: nuevo caso `'shows the plant count next to the catalogue title'` con los tres formatos (N=12, N=1, N=0) (tarea 2.1, RF-02).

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
✔ footer shows the catalogue brand text
✔ any logo file in public/ is served with a non-empty alt text
✔ formats the price in euros                              (catalog.test.js, sin cambios)
✔ escapes what comes from the API                          (catalog.test.js, sin cambios)
✔ reads the plants from the API                            (catalog.test.js, sin cambios)
✔ shows the plant count next to the catalogue title        (nuevo, RF-01/RF-02)
✔ serves the site and forwards the API                     (serve.test.js, sin cambios)

ℹ tests 14
ℹ pass 14
ℹ fail 0
ℹ all files   | 100.00 | 96.15 | 100.00 |   (src/catalog.js: 100% líneas; src/serve.js: 100% líneas)
```

`git status --short`: `M public/index.html`, `M src/app.js`, `M src/catalog.js`, `M test/catalog.test.js` — ningún otro fichero tocado, cumpliendo RNF-02 (AC-05) y confirmando la tarea 3.1. `reports/lcov.info` mantiene 100 % de cobertura de línea en `src/catalog.js`, muy por encima del 80 % mínimo (tarea 3.2).

## Pendiente

Nada pendiente en esta stage. El archivado del cambio en `openspec/specs/` queda para el workflow follow-up marcado en `tasks.md`.
