# Tasks

Slug: add-catalog-updated-subtitle

Iteración: iter-4

## 1. Implementación del subtítulo

- [x] 1.1 Añadir en `public/index.html`, dentro de `<main>` e inmediatamente después de `<h2 id="catalog-title">`, un elemento con el texto literal y fijo «Catálogo actualizado a diario» (por ejemplo `<p id="catalog-subtitle">`) (RF-01)
  - Verificación: `grep -A1 'id="catalog-title"' public/index.html` muestra el nuevo elemento con el texto exacto
- [x] 1.2 Añadir en `public/styles.css` una regla para el subtítulo del catálogo con un `font-size` explícito menor que el del título (`#catalog-title`, añadiendo también su `font-size` explícito si no lo tiene) (RF-01)
  - Verificación: lectura de `public/styles.css`; el `font-size` de la regla del subtítulo es menor que el de `#catalog-title`

## 2. Tests

- [x] 2.1 Añadir en `test/brand-style.test.js` un caso que parsee `public/index.html` y falle si el subtítulo «Catálogo actualizado a diario» falta o no aparece inmediatamente después de `#catalog-title` (RF-02)
  - Verificación: `npm test` — el nuevo caso falla si se borra o se mueve el subtítulo
- [x] 2.2 Añadir en el mismo fichero un caso que compare el `font-size` de la regla del subtítulo con el de `#catalog-title` en `public/styles.css` y falle si no es menor (RF-01)
  - Verificación: `npm test` — el nuevo caso falla si se iguala o se invierte el tamaño de fuente

## 3. Verificación de integración

- [x] 3.1 Ejecutar `npm test` completo y comprobar que `test/catalog.test.js`, `test/brand-style.test.js` y `test/serve.test.js` pasan, que el diff solo toca `public/index.html`, `public/styles.css` y `test/brand-style.test.js`, y que `package.json` no añade dependencias (RNF-01)
  - Verificación: salida de `npm test` en verde; `git diff --stat` limitado a los tres ficheros

## Workflow follow-up

- Archivar el cambio en `openspec/specs/` antes de la pull request.
