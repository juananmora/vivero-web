# Spec Delta

## ADDED Requirements

### Requirement: RF-01 Subtítulo fijo bajo el título del catálogo

El sistema SHALL mostrar el texto literal y fijo «Catálogo actualizado a diario» inmediatamente después de `#catalog-title`, con un estilo visual secundario (tamaño de fuente menor que el del título).

#### Scenario: AC-01 Subtítulo presente tras el título

- **WHEN** se carga `public/index.html`
- **THEN** inmediatamente después de `#catalog-title` aparece el texto «Catálogo actualizado a diario»
- Validación: `test/brand-style.test.js` (nuevo caso que parsea `public/index.html`)

#### Scenario: AC-02 Estilo secundario del subtítulo

- **WHEN** se lee `public/styles.css`
- **THEN** la regla del subtítulo del catálogo define un tamaño de fuente menor que el de `#catalog-title`
- Validación: `test/brand-style.test.js` (compara el tamaño de fuente de la regla del subtítulo con el del título)

### Requirement: RF-02 Test automatizado del subtítulo del catálogo

El sistema SHALL tener un test automatizado que falle si `public/index.html` no contiene el subtítulo fijo «Catálogo actualizado a diario» justo después de `#catalog-title`.

#### Scenario: AC-03 Test cubre presencia y posición del subtítulo

- **WHEN** se ejecuta `npm test`
- **THEN** un caso en `test/brand-style.test.js` falla si el subtítulo falta o no aparece inmediatamente después de `#catalog-title`
- Validación: `npm test`

### Requirement: RNF-01 Texto estático sin dependencias ni cambios de alcance

El sistema MUST mantener el subtítulo como texto fijo (no calculado a partir de una fecha real), MUST NOT afectar a otros canales ni componentes, y MUST NOT añadir dependencias nuevas.

#### Scenario: AC-04 Sin cambios fuera del alcance

- **WHEN** se revisa el diff del cambio
- **THEN** solo se modifican `public/index.html`, `public/styles.css` y `test/brand-style.test.js`, sin tocar `package.json`, `src/` ni `compose.yaml`
- Validación: revisión del diff del cambio

#### Scenario: AC-05 Tests existentes siguen en verde

- **WHEN** se ejecuta `npm test`
- **THEN** `test/catalog.test.js`, `test/brand-style.test.js` y `test/serve.test.js` pasan sin modificar sus casos existentes
- Validación: `npm test`
