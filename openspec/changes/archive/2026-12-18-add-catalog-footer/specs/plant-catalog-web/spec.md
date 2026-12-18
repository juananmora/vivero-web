## ADDED Requirements

### Requirement: RF-01 Texto de marca en el pie del catálogo

El sistema SHALL mostrar en el pie de `public/index.html` el texto literal «Vivero · catálogo de plantas», además del aviso de demo y del elemento `#version` ya existentes.

#### Scenario: AC-01 Texto de marca presente en el pie

- **WHEN** se carga `public/index.html`
- **THEN** el `footer` contiene el texto literal «Vivero · catálogo de plantas» junto al aviso de demo y a `#version`, sin que estos cambien
- Validación: `test/brand-style.test.js` (nuevo caso que parsea el `footer` de `public/index.html`)

### Requirement: RF-02 Test del texto del pie del catálogo

El sistema SHALL tener un test automatizado que falle si el pie de `public/index.html` no contiene el texto «Vivero · catálogo de plantas».

#### Scenario: AC-02 Test cubre el texto del pie

- **WHEN** se ejecuta `npm test`
- **THEN** un caso en `test/` lee `public/index.html` y falla si el `footer` no contiene «Vivero · catálogo de plantas»
- Validación: `npm test` (nuevo caso en `test/brand-style.test.js`, siguiendo su patrón de lectura de `public/index.html`)

### Requirement: RNF-01 Cambio mínimo sin efectos colaterales

El sistema MUST NOT modificar otros componentes, estilos, rutas ni añadir dependencias nuevas al añadir el texto del pie, y MUST mantener sin cambios el comportamiento ya probado de `#version` y del aviso legal.

#### Scenario: AC-03 Sin cambios fuera del alcance

- **WHEN** se revisa el diff del cambio
- **THEN** solo se modifican `public/index.html` y `test/brand-style.test.js` (nuevo caso), sin tocar `package.json`, `src/` ni `compose.yaml`
- Validación: revisión del diff del cambio

#### Scenario: AC-04 Tests existentes siguen en verde

- **WHEN** se ejecuta `npm test`
- **THEN** `test/brand-style.test.js` y `test/serve.test.js` pasan sin modificar sus casos existentes
- Validación: `npm test`
