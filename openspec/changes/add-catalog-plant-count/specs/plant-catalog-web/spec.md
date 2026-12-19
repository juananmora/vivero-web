## ADDED Requirements

### Requirement: RF-01 Contador de plantas junto al título del catálogo

El sistema SHALL mostrar junto al título del catálogo el número de plantas cargadas, con el formato «Catálogo (N plantas)» para N≥2, «Catálogo (1 planta)» para N=1 y «Catálogo (sin plantas)» para N=0.

#### Scenario: AC-01 Varias plantas

- **WHEN** el catálogo carga 2 o más plantas
- **THEN** el título del catálogo muestra «Catálogo (N plantas)» con N el número de plantas
- Validación: `test/catalog.test.js` (nuevo caso)

#### Scenario: AC-02 Una sola planta

- **WHEN** el catálogo carga exactamente 1 planta
- **THEN** el título del catálogo muestra «Catálogo (1 planta)»
- Validación: `test/catalog.test.js` (nuevo caso)

#### Scenario: AC-03 Catálogo vacío

- **WHEN** el catálogo carga 0 plantas
- **THEN** el título del catálogo muestra «Catálogo (sin plantas)»
- Validación: `test/catalog.test.js` (nuevo caso)

### Requirement: RF-02 Test automatizado del contador del catálogo

El sistema SHALL tener un test automatizado que verifique los tres formatos del contador del catálogo (N≥2, N=1, N=0) mediante una función pura, sin depender del DOM real.

#### Scenario: AC-04 Test cubre los tres formatos

- **WHEN** se ejecuta `npm test`
- **THEN** un caso en `test/catalog.test.js` falla si la función de título del catálogo no produce el texto esperado para N≥2, N=1 y N=0
- Validación: `npm test`

### Requirement: RNF-02 Cambio mínimo sin efectos colaterales

El sistema MUST NOT modificar el backend, otras plataformas ni añadir dependencias nuevas al añadir el contador del catálogo, y MUST mantener sin cambios el comportamiento ya probado de carga, error, marca y versión.

#### Scenario: AC-05 Sin cambios fuera del alcance

- **WHEN** se revisa el diff del cambio
- **THEN** solo se modifican `public/index.html`, `src/app.js`, `src/catalog.js` y `test/catalog.test.js`, sin tocar `package.json`, `compose.yaml` ni `vivero-api`
- Validación: revisión del diff del cambio

#### Scenario: AC-06 Tests existentes siguen en verde

- **WHEN** se ejecuta `npm test`
- **THEN** `test/catalog.test.js`, `test/brand-style.test.js` y `test/serve.test.js` pasan sin modificar sus casos existentes
- Validación: `npm test`
