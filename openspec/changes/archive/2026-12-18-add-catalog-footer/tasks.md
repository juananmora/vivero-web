Slug: add-catalog-footer

Iteración: iter-2

# Tasks

## 1. Pie de página del catálogo

- [x] 1.1 Añadir el texto «Vivero · catálogo de plantas» al `footer` de `public/index.html`, junto al aviso de demo y a `#version` ya existentes (RF-01)
  - Verificación: inspección del diff de `public/index.html` + `npm test`
- [x] 1.2 Añadir un caso de test en `test/brand-style.test.js` que lea `public/index.html` y falle si el `footer` no contiene ese texto literal (RF-02)
  - Verificación: `npm test` (el nuevo caso falla si se quita el texto del footer)
- [x] 1.3 Confirmar que no se tocan `package.json`, `src/` ni `compose.yaml`, y que los casos ya existentes de `test/brand-style.test.js` y `test/serve.test.js` siguen en verde (RNF-01)
  - Verificación: revisión del diff del cambio + `npm test`

## 2. Verificación de integración

- [x] 2.1 Ejecutar `npm test` completo y comprobar que todos los casos (existentes y nuevos) pasan, incluida la cobertura mínima del 80 % de línea exigida por `CLAUDE.md` (RF-01, RF-02, RNF-01)
  - Verificación: `npm test` en verde, revisando `reports/lcov.info`

## Workflow follow-up

- Archivar el cambio en `openspec/specs/` antes de la pull request.
