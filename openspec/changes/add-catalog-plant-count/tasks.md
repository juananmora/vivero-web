Slug: add-catalog-plant-count

Iteración: iter-3

# Tasks

## 1. Contador de plantas en el título del catálogo

- [ ] 1.1 Añadir en `public/index.html` un elemento de título del catálogo (`<h2 id="catalog-title">Catálogo</h2>`) dentro de `<main>`, antes de `<ul id="plants">` (RF-01)
  - Verificación: inspección del diff de `public/index.html` + `npm test`
- [ ] 1.2 Añadir en `src/catalog.js` una función pura exportada (p. ej. `catalogTitle(count)`) que devuelva «Catálogo (N plantas)» para N≥2, «Catálogo (1 planta)» para N=1 y «Catálogo (sin plantas)» para N=0 (RF-01)
  - Verificación: `npm test` (nuevos casos de `test/catalog.test.js`)
- [ ] 1.3 En `src/app.js`, tras cargar el catálogo con éxito, usar `catalogTitle(plants.length)` para actualizar el texto de `#catalog-title`; en el caso de error de carga, dejar el título sin tocar (RF-01, fuera de alcance el mensaje de `#status`)
  - Verificación: `npm test` + revisión manual de que `#status` conserva su mensaje de error actual

## 2. Test del contador

- [ ] 2.1 Añadir en `test/catalog.test.js` tres casos que verifiquen `catalogTitle` para N≥2 (p. ej. 12), N=1 y N=0 (RF-02)
  - Verificación: `npm test` (los tres casos fallan si se quita o se cambia el formato)

## 3. Verificación de integración

- [ ] 3.1 Confirmar que no se tocan `package.json`, `compose.yaml`, `scripts/` ni `vivero-api`, y que los casos ya existentes de `test/catalog.test.js`, `test/brand-style.test.js` y `test/serve.test.js` siguen en verde (RNF-02)
  - Verificación: revisión del diff del cambio + `npm test`
- [ ] 3.2 Ejecutar `npm test` completo y comprobar que todos los casos (existentes y nuevos) pasan, con al menos 80% de cobertura de línea en `reports/lcov.info` (RF-01, RF-02, RNF-02)
  - Verificación: `npm test` en verde, revisando `reports/lcov.info`

## Workflow follow-up

- Archivar el cambio en `openspec/specs/` antes de la pull request.
