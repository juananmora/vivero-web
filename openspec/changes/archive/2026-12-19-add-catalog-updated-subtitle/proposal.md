# Proposal: Subtítulo fijo bajo el título del catálogo

Slug: add-catalog-updated-subtitle

## Why

El catálogo de plantas (`public/index.html`) no da ninguna pista sobre la frescura de sus datos. Se pide mostrar, justo debajo del título del catálogo, un texto pequeño y fijo «Catálogo actualizado a diario», solo en la web, como mejora decorativa/informativa sin lógica dinámica ([[adlc-solicitud]]).

## What Changes

- **RF-01**: Debajo del título del catálogo (`#catalog-title`) se muestra un texto literal y fijo: «Catálogo actualizado a diario», con un estilo visual secundario (tamaño de fuente menor que el título).
- **RF-02**: Un test automatizado (`node:test`) verifica que `public/index.html` contiene ese subtítulo inmediatamente después del título del catálogo.
- **RNF-01**: El texto es estático (no se calcula a partir de una fecha real) y el cambio no afecta a otros canales ni añade dependencias.

## Capabilities

### New Capabilities

(ninguna)

### Modified Capabilities

- `plant-catalog-web`: añade un requisito de subtítulo fijo bajo el título del catálogo, sin cambiar los requisitos existentes de carga, error, marca, versión o contador de plantas.

## Impact

- Código: `public/index.html` (nuevo elemento, p. ej. `<p id="catalog-subtitle">Catálogo actualizado a diario</p>` dentro de `<main>`, justo después de `<h2 id="catalog-title">`) y `public/styles.css` (estilo secundario pequeño, coherente con el resto del catálogo).
- Tests: nuevo caso en `test/brand-style.test.js` (sigue el patrón de parseo de `public/index.html` ya usado para marca y pie) que falla si falta el subtítulo o si no aparece justo tras el título.
- Fuera de alcance: no hay cambio de backend/API, no hay cálculo dinámico de fecha, no afecta a app móvil ni otros canales, sin dependencias nuevas (consume [[adlc-solicitud]]).

```yaml
requirements:
  - id: RF-01
    title: Subtítulo fijo bajo el título del catálogo
    category: functional
    priority: must-have
    description: 'Debajo del título del catálogo se muestra el texto literal y fijo «Catálogo actualizado a diario», con estilo visual secundario.'
    acceptance_criteria:
      - 'public/index.html muestra el texto «Catálogo actualizado a diario» inmediatamente después de #catalog-title'
      - 'El texto usa un tamaño de fuente menor que el del título del catálogo'
  - id: RF-02
    title: Test automatizado del subtítulo del catálogo
    category: functional
    priority: must-have
    description: Un test automatizado falla si public/index.html no contiene el subtítulo fijo justo después del título del catálogo.
    acceptance_criteria:
      - 'npm test incluye un caso en test/brand-style.test.js que verifica la presencia y posición del subtítulo'
      - 'El test falla si se elimina o se cambia el texto del subtítulo'
  - id: RNF-01
    title: Texto estático sin dependencias ni cambios de alcance
    category: constraint
    priority: must-have
    description: El subtítulo es un texto fijo (no calculado a partir de una fecha real), solo aplica a la web y no añade dependencias ni toca otros componentes.
    acceptance_criteria:
      - 'El diff solo modifica public/index.html, public/styles.css y test/brand-style.test.js'
      - 'package.json no añade dependencias nuevas'
      - 'npm test sigue en verde para los casos existentes de test/catalog.test.js, test/brand-style.test.js y test/serve.test.js'
```
