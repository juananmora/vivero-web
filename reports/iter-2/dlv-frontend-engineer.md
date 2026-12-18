## Skills ejecutadas

Ninguna skill específica. Trabajo con las herramientas de edición y `npm test`.

# Informe dlv-frontend-engineer · iter-2 · add-catalog-footer

Slug: add-catalog-footer · Iteración: iter-2

## Alcance

Implementación de `openspec/changes/add-catalog-footer/` (RF-01, RF-02, RNF-01). Solo se han tocado `public/index.html` y `test/brand-style.test.js` (`git status --short` confirma que no cambian `package.json`, `src/` ni `compose.yaml`).

## Cambios de spec

Ninguno. El delta de `openspec/changes/add-catalog-footer/specs/plant-catalog-web/spec.md` se ha ejecutado tal cual; no hace falta ampliarlo. Se han marcado las tareas 1.1–2.1 de `tasks.md` como `- [x]`.

## Implementación

- `public/index.html`: se añade `<p class="brand-footer">Vivero · catálogo de plantas</p>` dentro de `.footer-inner`, antes del aviso de demo (`.demo-notice`) y de `#version`, sin modificar ninguno de los dos.
- `test/brand-style.test.js`: nuevo caso `'footer shows the catalogue brand text'` que reutiliza la constante `footer` ya extraída por el fichero y comprueba `assert.match(footer, /Vivero · catálogo de plantas/)`. Sigue el patrón del caso vecino `'footer states that the demo is fictitious...'`.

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
✔ footer shows the catalogue brand text        (nuevo, RF-01/RF-02)
✔ any logo file in public/ is served with a non-empty alt text
✔ formats the price in euros                    (catalog.test.js, sin cambios)
✔ escapes what comes from the API
✔ reads the plants from the API
✔ serves the site and forwards the API          (serve.test.js, sin cambios)

ℹ tests 13
ℹ pass 13
ℹ fail 0
ℹ all files coverage: 100.00% líneas, 95.45% ramas, 100.00% funciones (src/catalog.js, src/serve.js)
```

`git status --short`: `M public/index.html`, `M test/brand-style.test.js` — sin más ficheros tocados, cumpliendo RNF-01.

## Pendiente

Nada pendiente en esta stage. El archivado del cambio en `openspec/specs/` queda para el workflow follow-up marcado en `tasks.md`.
