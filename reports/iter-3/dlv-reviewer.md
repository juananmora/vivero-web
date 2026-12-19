# Revisión independiente — add-catalog-plant-count (dlv-reviewer)

Slug: add-catalog-plant-count

Iteración: iter-3

## Skills ejecutadas

- `git status --short` y `git diff --stat HEAD~5` para confirmar el alcance del cambio.
- Lectura completa del delta de spec OpenSpec (`openspec/changes/add-catalog-plant-count/specs/plant-catalog-web/spec.md`), de la `proposal.md` y de `tasks.md`.
- Lectura del código tocado: `public/index.html`, `src/catalog.js`, `src/app.js`, `test/catalog.test.js`.
- `npm test` completo (suite + `--experimental-test-coverage`).
- `openspec validate add-catalog-plant-count --strict`.
- `git diff --stat 50aabbb..HEAD -- package.json package-lock.json compose.yaml scripts .github` (sin salida → confirma que no se toca nada fuera de alcance).

## Veredicto

VEREDICTO: OK

El cambio implementa exactamente lo pedido por el [[adlc-prd]] y los [[adlc-criterios]] (RF-01, RF-02, RNF-02), con los escenarios AC-01 a AC-06 cubiertos por código y por test, sin regresiones y con un diff mínimo. Coincide con lo reportado en [[adlc-frontend]], [[dlv-informe-tests]] y [[adlc-seguridad]], a los que se suma esta revisión sin participación previa en la implementación.

## Qué cubre el diff frente a la spec

- **RF-01 / AC-01, AC-02, AC-03**: `public/index.html` añade `<h2 id="catalog-title">Catálogo</h2>` dentro de `<main>`, antes de `<ul id="plants">`, tal y como pide la tarea T-1.1. `src/catalog.js` añade `catalogTitle(count)`, una función pura que cubre los tres formatos exactos de la spec («Catálogo (N plantas)» N≥2, «Catálogo (1 planta)» N=1, «Catálogo (sin plantas)» N=0). `src/app.js` la invoca con `plants.length` tras cargar el catálogo con éxito y actualiza `#catalog-title` por `textContent` (sin riesgo de XSS, coherente con el patrón de `escapeHtml` ya usado en `plantCard`).
- **AC-05 (fuera de alcance de error)**: el bloque `catch` de `app.js` solo toca `status.textContent`; no referencia `catalogTitle` ni `#catalog-title`, así que el título queda sin tocar en caso de error, tal y como pedía T-1.3.
- **RF-02 / AC-04**: `test/catalog.test.js` añade el caso `shows the plant count next to the catalogue title` con tres aserciones (N=12, N=1, N=0) sobre la función pura `catalogTitle`, sin DOM ni red. Es un test real: cualquier cambio de formato o la eliminación de `catalogTitle` lo rompe.
- **RNF-02 / AC-05, AC-06**: `git diff --stat` confirma que solo se tocan `public/index.html` (+1), `src/app.js` (+2/-1), `src/catalog.js` (+6) y `test/catalog.test.js` (+7/-1) como código de producción/test, más los artefactos de `openspec/` y `reports/`. No se toca `package.json`, `package-lock.json`, `compose.yaml`, `scripts/` ni `.github/`.

## Comprobaciones ejecutadas

```
$ npm test
ℹ tests 14
ℹ pass 14
ℹ fail 0
ℹ file        | line % | branch % | funcs % | uncovered lines
ℹ  catalog.js | 100.00 |   100.00 |  100.00 |
ℹ  serve.js   | 100.00 |    92.86 |  100.00 |
ℹ all files   | 100.00 |    96.15 |  100.00 |
```

14/14 tests en verde, incluidos los ya existentes de `brand-style.test.js` (9) y `serve.test.js` (1): no hay regresión. Cobertura de línea 100 % en `src/catalog.js`, muy por encima del 80 % mínimo exigido por `CLAUDE.md` y por RNF-02.

```
$ openspec validate add-catalog-plant-count --strict
Change 'add-catalog-plant-count' is valid
```

```
$ git diff --stat 50aabbb..HEAD -- package.json package-lock.json compose.yaml scripts .github
(sin salida)
```

## Lo que no se ha encontrado (negativo, también es evidencia)

- No hay código sobrante ni funciones no usadas: `catalogTitle` se invoca desde `app.js` y se prueba desde `test/catalog.test.js`.
- No hay tests vacíos ni que solo comprueben constantes: el nuevo caso verifica el comportamiento real de formateo para los tres límites pedidos por la spec (N≥2, N=1, N=0).
- No se han tocado `test/brand-style.test.js` ni `test/serve.test.js`: sus casos existentes no se han modificado ni se ha cambiado su comportamiento.
- No hay dependencias nuevas ni cambios de infraestructura (`compose.yaml`, `scripts/`, `.github/`).

## Riesgo residual

Bajo. El único camino no verificado en vivo (mensaje de error de carga de la API) está cubierto por revisión de código (el `catch` no referencia el contador) y por el test ya existente de `loadPlants` que cubre el rechazo HTTP, tal y como ya señalaba [[dlv-informe-tests]]. No bloquea el veredicto.

## Brain

`get_related_intents` no devolvió intents relacionados (space sin repositorios cargados ni intents compartiendo componentes/código). No se encontró nada adicional relevante en Brain; esta revisión se apoya en el checkout del repositorio y en los artefactos ya presentes del propio intent ([[adlc-plan]], [[adlc-criterios]], [[adlc-frontend]], [[dlv-informe-tests]], [[adlc-seguridad]]).
