# Spec Delta

## ADDED Requirements

### Requirement: RF-01 Reenvío /api/* confinado al upstream configurado (S5144)

El servidor web SHALL reenviar cada petición `GET /api/*` solo al origin (esquema, host y puerto) del upstream configurado, conservando la ruta y la query pedidas. Si la URL de destino resultante no tiene ese origin, SHALL responder 404 sin contactar con ningún otro host.

#### Scenario: AC-01 El reenvío conserva ruta y query

- **WHEN** el cliente pide `GET /api/plants?x=1` con un upstream configurado
- **THEN** el upstream configurado recibe exactamente `/api/plants?x=1` y el cliente obtiene su respuesta
- Validación: `test/serve.test.js` (caso existente «serves the site and forwards the API») con `npm test`

#### Scenario: AC-02 Una ruta manipulada no cambia de host

- **WHEN** el cliente pide una ruta `/api/` manipulada (p. ej. `//evil.example/api/x` o `/api/..%2f..%2fx`)
- **THEN** la petición solo llega al upstream configurado (o se responde 404) y ningún otro origin es contactado
- Validación: `test/serve.test.js` (caso nuevo que registra las URLs recibidas por el upstream de prueba) con `npm test`

### Requirement: RF-02 Ficheros estáticos confinados a root (S2083)

El servidor web SHALL servir solo ficheros cuya ruta resuelta quede dentro del directorio `root` configurado. Cualquier ruta que, una vez resuelta, quede fuera de `root` SHALL responder 404 sin leer el fichero.

#### Scenario: AC-03 Se sirve la página principal

- **WHEN** el cliente pide `GET /` con `root` = `public`
- **THEN** responde 200 con `index.html`, que contiene «Vivero»
- Validación: `test/serve.test.js` (caso existente) con `npm test`

#### Scenario: AC-04 Un intento de traversal responde 404

- **WHEN** el cliente pide una ruta de traversal como `/..%2fpackage.json`, `/../package.json` o `/%2e%2e/package.json`
- **THEN** responde 404 y no devuelve el contenido de ningún fichero fuera de `root`
- Validación: `test/serve.test.js` (caso nuevo con peticiones HTTP crudas, sin normalizar por el cliente) con `npm test`

### Requirement: RF-03 Tests de regresión de seguridad en test/serve.test.js

El proyecto SHALL tener casos de test nuevos en `test/serve.test.js` que verifiquen el confinamiento a `root` de los ficheros estáticos y el destino único del reenvío `/api/*`, y que fallen si el servidor llega a servir un fichero de fuera de `root` o a reenviar a otro origin.

#### Scenario: AC-05 Los tests de regresión pasan

- **WHEN** se ejecuta `npm test` con la corrección aplicada
- **THEN** los casos nuevos de AC-02 y AC-04 pasan y `reports/junit.xml` los registra
- Validación: `npm test` y `reports/junit.xml`

#### Scenario: AC-11 Los tests detectan la pérdida del confinamiento

- **WHEN** los casos nuevos se ejecutan contra una copia temporal de `src/serve.js` que pierde la normalización de la ruta (la decodifica o reenvía `req.url` tal cual) y además la barrera correspondiente
- **THEN** el caso de estáticos o el de reenvío falla
- Validación: ejecución sobre copias temporales, anotada en `reports/iter-5/dlv-qa-engineer.md`

### Requirement: RNF-01 Sin cambio de comportamiento observable

El servidor web MUST mantener su contrato HTTP: mismas rutas, códigos de estado (200, 404, 405, 502) y cabeceras `Content-Type`. Los casos existentes de `test/serve.test.js` MUST seguir pasando sin modificarse.

#### Scenario: AC-06 Los casos existentes siguen en verde sin editarse

- **WHEN** se ejecuta `npm test` tras el cambio
- **THEN** el caso existente de `test/serve.test.js` (servir `/`, reenviar `/api/plants?x=1`, 404 en `/nope`, 405 en `POST`, 502 sin API) pasa, y el diff no modifica sus líneas
- Validación: `npm test` y revisión de `git diff -- test/serve.test.js` (solo añade líneas)

#### Scenario: AC-07 El resto de la suite sigue en verde

- **WHEN** se ejecuta `npm test`
- **THEN** `test/catalog.test.js` y `test/brand-style.test.js` pasan sin cambios
- Validación: `npm test`

### Requirement: RNF-02 Cambio mínimo sin dependencias nuevas

El cambio MUST limitarse a `src/serve.js`, `test/serve.test.js` y `openspec/` (más los informes en `reports/`), MUST NOT añadir dependencias y MUST mantener la cobertura de línea de `src/serve.js` en el 80 % o más.

#### Scenario: AC-08 Alcance del diff

- **WHEN** se revisa el diff del cambio
- **THEN** solo cambian `src/serve.js`, `test/serve.test.js`, `openspec/` y `reports/`; `package.json` y `package-lock.json` no cambian
- Validación: `git diff --stat` de la rama del intent frente a `main`

#### Scenario: AC-09 Cobertura de src/serve.js

- **WHEN** termina `npm test`
- **THEN** `reports/lcov.info` muestra una cobertura de línea de `src/serve.js` del 80 % o más
- Validación: `npm test` y `reports/lcov.info` (registro `SF:src/serve.js`, LH/LF ≥ 0,80)

#### Scenario: AC-10 Cierre de las incidencias en SonarCloud

- **WHEN** CI analiza la rama del intent con SonarCloud
- **THEN** jssecurity:S5144 en `src/serve.js` y jssecurity:S2083 en `src/serve.js` dejan de aparecer como abiertas
- Validación: análisis de SonarCloud en CI (`sonar-project.properties`); la factoría no tiene acceso a SonarCloud, lo confirma una persona
