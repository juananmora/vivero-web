# Proposal: Contador de plantas en el catálogo

Slug: add-catalog-plant-count

## Why

El catálogo de plantas (`public/index.html`) no indica cuántas plantas hay junto a su título. Se pide mostrarlo con el formato «Catálogo (N plantas)», y «Catálogo (sin plantas)» cuando no hay ninguna, como mejora pequeña y solo de frontend web ([[adlc-solicitud]]).

## What Changes

- **RF-01**: Junto al título del catálogo se muestra el número de plantas cargadas, con el formato «Catálogo (N plantas)» para N≥2, «Catálogo (1 planta)» para N=1 (decidido con la persona de negocio) y «Catálogo (sin plantas)» para N=0.
- **RF-02**: Un test automatizado (`node:test`) cubre los tres casos de formato (N≥2, N=1, N=0) mediante una función pura y verificable, sin depender del DOM real.

## Capabilities

### New Capabilities

(ninguna)

### Modified Capabilities

- `plant-catalog-web`: añade un requisito de formato del título del catálogo con el contador de plantas, sin cambiar los requisitos existentes de carga, error, marca o versión.

## Impact

- Código: `public/index.html` (añade un elemento de título del catálogo, p. ej. `<h2 id="catalog-title">Catálogo</h2>` dentro de `<main>`, antes de la lista de plantas) y `src/app.js` / `src/catalog.js` (función pura que calcula el texto del título a partir del número de plantas, y actualización del DOM tras cargar el catálogo).
- Tests: nuevo caso en `test/catalog.test.js` (o fichero equivalente) que cubra N≥2, N=1 y N=0.
- Fuera de alcance: el caso de error de carga de la API no cambia su mensaje actual de `#status`; el título del catálogo puede quedar sin contador mientras no haya datos cargados. Sin cambios en backend/API, en otras plataformas ni en dependencias (consume [[adlc-solicitud]]).

```yaml
requirements:
  - id: RF-01
    title: Contador de plantas junto al título del catálogo
    category: functional
    priority: must-have
    description: 'El catálogo muestra junto a su título el número de plantas cargadas, con el formato «Catálogo (N plantas)», «Catálogo (1 planta)» para N=1 y «Catálogo (sin plantas)» para N=0.'
    acceptance_criteria:
      - 'Con N≥2 plantas cargadas, el título del catálogo muestra «Catálogo (N plantas)»'
      - 'Con exactamente 1 planta cargada, el título del catálogo muestra «Catálogo (1 planta)»'
      - 'Con 0 plantas cargadas, el título del catálogo muestra «Catálogo (sin plantas)»'
  - id: RF-02
    title: Test automatizado del contador del catálogo
    category: functional
    priority: must-have
    description: Un test unitario cubre los tres formatos del contador (N≥2, N=1, N=0) mediante una función pura testeable sin depender del DOM real.
    acceptance_criteria:
      - 'npm test incluye un caso que verifica «Catálogo (N plantas)» para N≥2'
      - 'npm test incluye un caso que verifica «Catálogo (1 planta)» para N=1'
      - 'npm test incluye un caso que verifica «Catálogo (sin plantas)» para N=0'
  - id: RNF-02
    title: Cambio mínimo sin efectos colaterales
    category: constraint
    priority: must-have
    description: El cambio solo toca la web (vivero-web), no añade dependencias de runtime ni modifica el contrato con la API, y mantiene sin cambios el comportamiento ya probado de carga, error, marca y versión.
    acceptance_criteria:
      - 'El diff no toca package.json, compose.yaml, scripts/ ni vivero-api'
      - 'npm test sigue en verde para los casos existentes de test/catalog.test.js, test/brand-style.test.js y test/serve.test.js'
      - 'reports/lcov.info mantiene al menos 80% de cobertura de línea tras el cambio'
```
