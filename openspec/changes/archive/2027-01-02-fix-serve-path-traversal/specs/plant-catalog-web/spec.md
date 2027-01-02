# Spec Delta

## ADDED Requirements

### Requirement: RF-01 Estáticos servidos solo desde un índice de root

El servidor web SHALL servir únicamente los ficheros de un índice «ruta pedida → fichero» construido leyendo `root`. El fichero que se abre SHALL salir siempre del índice y nunca de la ruta pedida. Una ruta que no esté en el índice SHALL responder 404 `not found` sin consultar ni leer el sistema de ficheros.

#### Scenario: AC-01 Una ruta de traversal responde 404

- **WHEN** el cliente pide `GET /..%2fpackage.json` (petición HTTP cruda) con `root` = `public`
- **THEN** responde 404 con el cuerpo `not found` y no devuelve el contenido de ningún fichero fuera de `root`
- Validación: `test/serve.test.js` (caso existente «does not serve files outside root») con `npm test`

#### Scenario: AC-02 Se sigue sirviendo la página principal

- **WHEN** el cliente pide `GET /` con `root` = `public`
- **THEN** responde 200 con `index.html`, que contiene «Vivero»
- Validación: `test/serve.test.js` (caso existente «serves the site and forwards the API») con `npm test`

#### Scenario: AC-03 La ruta abierta no procede de la petición

- **WHEN** se revisa la rama de estáticos de `src/serve.js`
- **THEN** la ruta que se pasa a la lectura del fichero es un valor del índice, obtenido por búsqueda con la ruta pedida como clave, y no existe una comprobación de prefijo sobre la ruta pedida como única barrera
- Validación: revisión del diff de `src/serve.js` (stage de revisión) y análisis de SonarCloud de la PR (AC-11)

### Requirement: RF-02 Los tests actuales siguen pasando sin editarse

Los casos actuales de `test/serve.test.js` MUST pasar sin modificar sus líneas. Solo SHALL añadirse casos nuevos si aportan cobertura que los existentes no dan.

#### Scenario: AC-04 Traversal, barra final y rutas /api manipuladas en verde

- **WHEN** se ejecuta `npm test` con el cambio aplicado
- **THEN** `/..%2fpackage.json`, `/../package.json`, `/%2e%2e/package.json`, `/..%5cpackage.json` e `/index.html/` responden 404, las rutas `/api/` manipuladas llegan solo al upstream configurado, y `reports/junit.xml` registra los casos en verde
- Validación: `npm test` y `reports/junit.xml`

#### Scenario: AC-05 El diff de los tests solo añade líneas

- **WHEN** se revisa `git diff main -- test/serve.test.js` en la rama del intent
- **THEN** el diff no contiene líneas eliminadas ni modificadas (solo `+`), o está vacío
- Validación: `git diff main -- test/serve.test.js`

### Requirement: RF-03 URL del API construida desde el upstream configurado

El servidor web SHALL construir la URL de cada reenvío `GET /api/*` a partir del upstream configurado, tomando de la petición solo la ruta y la query. El esquema, el host y el puerto de destino MUST ser siempre los del upstream configurado, cualquiera que sea la petición.

#### Scenario: AC-06 El reenvío conserva ruta y query

- **WHEN** el cliente pide `GET /api/plants?x=1`
- **THEN** el upstream configurado recibe exactamente `/api/plants?x=1` y el cliente obtiene su respuesta
- Validación: `test/serve.test.js` (caso existente «serves the site and forwards the API») con `npm test`

#### Scenario: AC-07 Una petición manipulada no cambia de host

- **WHEN** el cliente pide `//<otro-host>/api/x`, `http://<otro-host>/api/x`, `//evil.example/api/x` o `/api/..%2f..%2fx`
- **THEN** la petición solo llega al upstream configurado, con la ruta que hoy recibe, y ningún otro host es contactado
- Validación: `test/serve.test.js` (caso existente «forwards manipulated paths only to the configured API») con `npm test`

### Requirement: RNF-01 Contrato HTTP sin cambios en el servidor web

El servidor web MUST mantener su contrato HTTP: mismas rutas, códigos de estado (200, 404, 405, 502) y cabeceras `Content-Type` para los ficheros de `root` y para las respuestas del API reenviadas.

#### Scenario: AC-08 Toda la suite sigue en verde

- **WHEN** se ejecuta `npm test` tras el cambio
- **THEN** pasan todos los casos de `test/serve.test.js`, `test/catalog.test.js` y `test/brand-style.test.js`, incluidos 404 en `/nope`, 405 en `POST` y 502 sin API
- Validación: `npm test` y `reports/junit.xml`

### Requirement: RNF-02 Cambio mínimo sin dependencias nuevas en el servidor web

El cambio MUST limitarse a `src/serve.js`, a casos añadidos en `test/serve.test.js`, a `openspec/` y a `reports/`, sin dependencias nuevas. La cobertura de línea de `src/serve.js` MUST ser al menos del 80 %.

#### Scenario: AC-09 Alcance del diff

- **WHEN** se ejecuta `git diff --stat main` en la rama del intent
- **THEN** solo aparecen `src/serve.js`, `test/serve.test.js`, ficheros de `openspec/` y de `reports/`; `package.json` y `package-lock.json` no cambian
- Validación: `git diff --stat main`

#### Scenario: AC-10 Cobertura de src/serve.js

- **WHEN** se ejecuta `npm test` y se lee `reports/lcov.info`
- **THEN** el bloque `SF:src/serve.js` tiene `LH/LF` ≥ 0,80
- Validación: `npm test` y `reports/lcov.info`

### Requirement: RNF-03 Cierre de S2083 y js/request-forgery verificado en la PR antes del merge

Antes del merge, la PR del cambio MUST tener CodeQL en verde sin la alerta `js/request-forgery` abierta en su rama, y SonarCloud MUST no reportar `jssecurity:S2083` en `src/serve.js` para la PR. Si no se puede comprobar, la decisión de la PR MUST decirlo y no darlo por hecho.

#### Scenario: AC-11 Análisis de la PR sin las dos alertas

- **WHEN** terminan los checks de la PR (CodeQL y el análisis de SonarCloud de la PR)
- **THEN** CodeQL está en verde y `js/request-forgery` no figura abierta en la rama de la PR, y SonarCloud no lista `jssecurity:S2083` en `src/serve.js` para la PR
- Validación: checks de la PR en GitHub, alertas de code scanning filtradas por la rama de la PR, y el análisis de PR de SonarCloud (`juananmora_vivero-web`); resultado citado en la decisión de la PR

#### Scenario: AC-12 Sin evidencia no se da por cerrado

- **WHEN** la stage de decisión de la PR no puede consultar CodeQL o SonarCloud
- **THEN** la decisión de la PR declara AC-11 como no verificado, dice qué falta comprobar y quién debe hacerlo, y no recomienda el merge dando el cierre por hecho
- Validación: artefacto y texto de la decisión de la PR
