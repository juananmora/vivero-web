# Spec Delta

## ADDED Requirements

### Requirement: RF-01 Saneo reconocible por SonarCloud antes de abrir el fichero

El servidor web SHALL comprobar, justo antes de consultar o leer un fichero estático, que su ruta resuelta queda dentro de la ruta absoluta de `root` con un saneo que el análisis de SonarCloud reconozca. Si la ruta queda fuera de `root`, SHALL responder 404 `not found` sin leer el fichero.

#### Scenario: AC-01 Una ruta de traversal responde 404 sin leer el fichero

- **WHEN** el cliente pide `GET /..%2fpackage.json` (petición HTTP cruda) con `root` = `public`
- **THEN** responde 404 con el cuerpo `not found` y no devuelve el contenido de ningún fichero fuera de `root`
- Validación: `test/serve.test.js` (caso existente «does not serve files outside root») con `npm test`

#### Scenario: AC-02 Se sigue sirviendo la página principal

- **WHEN** el cliente pide `GET /` con `root` = `public`
- **THEN** responde 200 con `index.html`, que contiene «Vivero»
- Validación: `test/serve.test.js` (caso existente «serves the site and forwards the API») con `npm test`

### Requirement: RF-02 Los tests de traversal existentes siguen pasando sin editarse

Los casos de traversal y de barra final de `test/serve.test.js` MUST pasar sin modificar sus líneas; solo SHALL añadirse casos nuevos si aportan cobertura que los existentes no dan.

#### Scenario: AC-03 Los casos de traversal y barra final responden 404

- **WHEN** se ejecuta `npm test` con el cambio aplicado
- **THEN** `/..%2fpackage.json`, `/../package.json`, `/%2e%2e/package.json`, `/..%5cpackage.json` e `/index.html/` responden 404 y `reports/junit.xml` registra los casos en verde
- Validación: `npm test` y `reports/junit.xml`

#### Scenario: AC-04 El diff de los tests solo añade líneas

- **WHEN** se revisa `git diff main -- test/serve.test.js` en la rama del intent
- **THEN** el diff no contiene líneas eliminadas ni modificadas (solo `+`), o está vacío
- Validación: `git diff main -- test/serve.test.js`

### Requirement: RNF-01 Sin cambio de comportamiento HTTP en el saneo de estáticos

El servidor web MUST mantener su contrato HTTP: mismas rutas, códigos de estado (200, 404, 405, 502) y cabeceras `Content-Type` para los ficheros válidos de `root`; el reenvío `/api/*` MUST comportarse igual que antes del cambio.

#### Scenario: AC-05 Toda la suite sigue en verde

- **WHEN** se ejecuta `npm test` tras el cambio
- **THEN** pasan todos los casos de `test/serve.test.js`, `test/catalog.test.js` y `test/brand-style.test.js`, incluidos 404 en `/nope`, 405 en `POST`, 502 sin API y el reenvío de rutas `/api/` manipuladas
- Validación: `npm test` y `reports/junit.xml`

### Requirement: RNF-02 Cambio mínimo sin dependencias nuevas en el saneo de estáticos

El cambio MUST limitarse a `src/serve.js` (rama de ficheros estáticos), a casos añadidos en `test/serve.test.js`, a `openspec/` y a `reports/`, sin dependencias nuevas, y la cobertura de línea de `src/serve.js` MUST ser al menos del 80 %.

#### Scenario: AC-06 Alcance del diff

- **WHEN** se ejecuta `git diff --stat main` en la rama del intent
- **THEN** solo aparecen `src/serve.js`, `test/serve.test.js`, ficheros de `openspec/` y de `reports/`; `package.json` y `package-lock.json` no cambian
- Validación: `git diff --stat main`

#### Scenario: AC-07 Cobertura de src/serve.js

- **WHEN** se ejecuta `npm test` y se lee `reports/lcov.info`
- **THEN** el bloque `SF:src/serve.js` tiene `LH/LF` ≥ 0,80
- Validación: `npm test` y `reports/lcov.info`

### Requirement: RNF-03 Cierre de jssecurity:S2083 en SonarCloud

Tras el análisis de SonarCloud de la rama del cambio, la incidencia `jssecurity:S2083` en `src/serve.js` MUST dejar de figurar como abierta en el proyecto `juananmora_vivero-web`; lo confirma una persona, porque la factoría no accede a SonarCloud.

#### Scenario: AC-08 La incidencia deja de estar abierta

- **WHEN** una persona consulta las incidencias abiertas del análisis de SonarCloud de la rama (o de `main` tras el merge)
- **THEN** no aparece `jssecurity:S2083` en `src/serve.js`
- Validación: consulta manual en SonarCloud (`https://sonarcloud.io/project/issues?id=juananmora_vivero-web&resolved=false`), anotada en el informe de cierre
