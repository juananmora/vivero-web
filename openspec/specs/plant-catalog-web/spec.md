# plant-catalog-web

## Purpose
The web page that shows the plant catalogue.

## Requirements

### Requirement: Show the catalogue
The web SHALL show every plant of the API as a card with its name, species, light, watering and price.

#### Scenario: Catalogue loaded
- **WHEN** the API answers with the plants
- **THEN** the page shows one card per plant and how many there are

### Requirement: Tell when it cannot load
The web SHALL show a message when the API does not answer.

#### Scenario: API down
- **WHEN** the API does not answer
- **THEN** the page says the catalogue could not be loaded

### Requirement: REQ-01 Paleta de marca Accenture

El sistema SHALL usar la paleta de la web pública de Accenture (fondo blanco, texto negro o gris oscuro y púrpura de acento) y MUST NOT conservar las variables de la paleta anterior (--leaf, --soil, --paper, --card).

#### Scenario: AC-01 Paleta aplicada y sin variables anteriores

- **WHEN** el navegador carga `styles.css`
- **THEN** no queda ninguna de las variables `--leaf`, `--soil`, `--paper` o `--card`, y los enlaces, botones y estados de foco usan el color de acento púrpura
- Validación: `test/brand-style.test.js` (comprueba que `public/styles.css` no contiene las variables anteriores y que define el color de acento) y revisión visual de `public/index.html` en el navegador

### Requirement: REQ-02 Tipografía de sistema

El sistema SHALL usar una pila de fuentes sans-serif del sistema para el cuerpo y los títulos, y MUST NOT referenciar ficheros de fuente propietarios.

#### Scenario: AC-02 Sin ficheros de fuente

- **WHEN** se lee `public/styles.css`
- **THEN** no contiene `@font-face` ni `url()` que apunte a ficheros de fuente, y los títulos y el cuerpo comparten la misma familia sans-serif
- Validación: `test/brand-style.test.js` (busca `@font-face` y `url(` en `public/styles.css`)

### Requirement: REQ-03 Cabecera y pie al estilo de marca

El sistema SHALL mostrar en la cabecera un área de marca, el título `h1` «Vivero» y el subtítulo existente, y MUST conservar en el pie el elemento `#version` con la versión y el entorno.

#### Scenario: AC-03 Cabecera con área de marca y título

- **WHEN** se carga `public/index.html`
- **THEN** la cabecera contiene el área de marca, el `h1` «Vivero» y el subtítulo «Plantas para cada rincón de casa»
- Validación: `test/brand-style.test.js` (parsea `public/index.html`)

#### Scenario: AC-04 Pie con versión y entorno

- **WHEN** la aplicación carga la versión desde `config.js`
- **THEN** el elemento `#version` del pie muestra la versión y el entorno como antes
- Validación: `test/catalog.test.js` y `test/serve.test.js` (sin cambios de comportamiento) y comprobación manual en `npm run build && npm start`

### Requirement: REQ-04 Tarjetas y estados con el lenguaje visual de marca

El sistema SHALL mostrar cada tarjeta de planta con nombre, especie, luz, riego y precio, y los mensajes de carga y error con el nuevo estilo, MUST seguir siendo visibles y legibles.

#### Scenario: AC-05 Tarjeta completa con estilo nuevo

- **WHEN** la API responde con plantas
- **THEN** cada tarjeta muestra nombre, especie, luz, riego y precio, con bordes, radios y espaciado del nuevo estilo
- Validación: `test/catalog.test.js` (campos renderizados) y `test/brand-style.test.js` (reglas `.card` y `.price` en `public/styles.css`)

#### Scenario: AC-06 Mensajes de carga y error legibles

- **WHEN** el catálogo está cargando o la API no responde
- **THEN** el mensaje de estado es visible y su contraste cumple AA con el nuevo estilo
- Validación: `test/brand-style.test.js` (contraste del texto de estado sobre su fondo) y `test/catalog.test.js` (mensaje de error sin cambios)

### Requirement: REQ-05 Logotipo oficial solo con autorización de marca

El sistema SHALL mostrar el marcador neutro «Vivero demo» en la cabecera mientras no exista autorización de la persona responsable de marca, y MUST NOT mostrar el logotipo oficial de Accenture sin esa autorización. Con autorización, el logotipo SHALL servirse desde `public/` con texto alternativo.

#### Scenario: AC-07 Sin autorización, marcador neutro

- **WHEN** no hay autorización de marca confirmada
- **THEN** la cabecera muestra el texto «Vivero demo» y no contiene ninguna imagen del logotipo de Accenture
- Validación: `test/brand-style.test.js` (en `public/index.html` no hay `<img>` de logotipo y aparece «Vivero demo»)

#### Scenario: AC-08 Con autorización, logotipo local con alternativa

- **WHEN** la autorización de marca está confirmada y el logotipo está en `public/`
- **THEN** la cabecera sirve el logotipo desde `public/` con un atributo `alt` no vacío
- Validación: `test/brand-style.test.js` (si existe el fichero de logotipo, su `<img>` tiene `alt` no vacío)

### Requirement: REQ-06 Aviso de demo no oficial

El sistema SHALL indicar en el pie que es una demo con datos ficticios y que no es un producto de Accenture, en todas las vistas.

#### Scenario: AC-09 Aviso presente en el pie

- **WHEN** se carga cualquier vista de la aplicación
- **THEN** el pie muestra el texto que indica demo con datos ficticios y que no es un producto de Accenture
- Validación: `test/brand-style.test.js` (busca el aviso en el `footer` de `public/index.html`)

### Requirement: REQ-07 Contraste y foco accesibles

El sistema SHALL cumplir contraste WCAG AA (4.5:1 para texto normal, 3:1 para texto grande y componentes) y MUST mostrar un indicador de foco visible en enlaces y controles enfocables.

#### Scenario: AC-10 Contraste mínimo

- **WHEN** se calcula el contraste de los pares texto/fondo usados en la hoja de estilos
- **THEN** el texto normal alcanza 4.5:1 y el texto grande y los componentes alcanzan 3:1
- Validación: `test/brand-style.test.js` (calcula la razón de contraste de los pares de color definidos)

#### Scenario: AC-11 Foco visible

- **WHEN** un usuario navega con teclado a un enlace o control
- **THEN** el elemento muestra un indicador de foco visible
- Validación: `test/brand-style.test.js` (existe regla `:focus-visible` para `a` y `button`)

### Requirement: REQ-08 Sin cambios funcionales ni dependencias nuevas

El sistema MUST mantener el contrato con `GET /api/plants`, los mensajes de estado y las rutas, y MUST NOT añadir dependencias de runtime ni frameworks de CSS.

#### Scenario: AC-12 Tests existentes sin cambios

- **WHEN** se ejecutan los tests existentes de catálogo y servidor
- **THEN** pasan sin modificar sus casos
- Validación: `npm test` (`test/catalog.test.js` y `test/serve.test.js` en verde)

#### Scenario: AC-13 Sin dependencias nuevas

- **WHEN** se revisa `package.json` tras el cambio
- **THEN** no aparece ningún campo `dependencies` ni `devDependencies` nuevo
- Validación: revisión de `package.json` (sin cambios en dependencias respecto a la versión actual)

### Requirement: REQ-09 Cobertura de tests en cambios de src/

El sistema MUST acompañar cualquier cambio de comportamiento en `src/` con tests unitarios y MUST alcanzar al menos 80 % de cobertura de línea.

#### Scenario: AC-14 Cobertura de línea ≥ 80 %

- **WHEN** se ejecuta `npm test`
- **THEN** se genera `reports/lcov.info` con cobertura de línea igual o superior al 80 %
- Validación: `npm test` y revisión de `reports/lcov.info`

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
