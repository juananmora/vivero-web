## Skills ejecutadas

- `aidlc--self-review`.

AVISO: no hay entorno desplegado, Docker ni PR. Las pruebas son locales y el cierre de las alertas en SonarCloud y CodeQL no está comprobado.

Slug: `fix-serve-path-traversal` · Iteración: `iter-6` · Según [[adlc-plan]], [[adlc-criterios]] y [[adlc-frontend]].

# Informe de pruebas

## Veredicto

VEREDICTO: OK

Recomiendo seguir a la revisión de seguridad: la suite está en verde y no vi diferencias de comportamiento con `main`; el merge sigue condicionado a AC-11.

## Conclusiones

1. Los 21 tests pasan, 0 fallan y 0 se omiten. `test/serve.test.js` solo añade líneas (24 / 0).
2. `src/serve.js` tiene 100 % de líneas (43/43) y 95,24 % de ramas (20/21).
3. En 20 rutas por HTTP crudo, el cambio y `main` dan el mismo estado, `Content-Type` y cuerpo. Las de traversal probadas responden 404.
4. La página carga y pinta el catálogo desde el API, sin regresión apreciable de rendimiento.
5. Los tests no demuestran que SonarCloud o CodeQL cierren las alertas (AC-11).

## Qué se ha probado

Checkout local de la rama del intent, Node 22.24.0. Cambio en `http://localhost:8199` y `src/serve.js` de `origin/main` en `http://localhost:8198`, ambos sobre el mismo `dist/` y una API simulada con datos sintéticos (`:8197`). Alcance: AC-01 a AC-10, recorrido del catálogo y `scripts/smoke-test.sh local`.

No he añadido tests: los casos existentes y los 2 que añadió frontend cubren los criterios ejecutables.

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| `does not serve files outside root` | AC-01, AC-04: traversal 404 | Pasa | `junit/unit.xml` |
| `serves the site and forwards the API` | AC-02, AC-06, AC-08: página, query, 404, 405, 502 | Pasa | `junit/unit.xml` |
| `does not serve a file requested with a trailing slash` | AC-04 | Pasa | `junit/unit.xml` |
| `forwards manipulated paths only to the configured API` | AC-07 | Pasa | `junit/unit.xml` |
| Subcarpetas, barras repetidas y `root` inexistente | Paridad del índice | Pasa | `junit/unit.xml` |
| Lectura del diff | AC-03: `createReadStream` abre un valor de `files.get` | Cumple | `git diff origin/main -- src/serve.js` |
| Diff de tests y alcance | AC-05, AC-09 | Cumple | Solo `src/serve.js`, `test/serve.test.js`, `openspec/`, `reports/` |
| Cobertura | AC-10 (≥ 80 %) | Cumple | `coverage/lcov.info` |
| 20 rutas contra `main` | RNF-01 | Iguales | Salida abajo |
| Smoke test del repositorio | Build, arranque, `/` y `/config.js` | Pasa | Salida abajo |
| Recorrido en Chrome | «Catálogo (2 plantas)», versión, `<b>` escapado | Pasa | ![catálogo](catalogo.png) |
| AC-11, AC-12 | Cierre en la PR | No disponible | Aún no hay PR |

No hay `junit/e2e.xml`: el repositorio no tiene arnés de navegador y no he añadido dependencias. El recorrido en Chrome fue una comprobación dirigida, no un test automatizado.

## Rendimiento

Medianas de 20 cargas alternas por versión, Chromium local sin limitación de CPU ni red.

| Medida | Valor | Antes (`main`) | Lectura |
| --- | --- | --- | --- |
| LCP | 28 ms | 32 ms | Sin diferencia apreciable |
| TTFB | 3,4 ms | 3,0 ms | Sin diferencia apreciable |
| Carga completa | 25,1 ms | 24,8 ms | Sin diferencia apreciable |
| CLS (1 traza) | 0,01 | 0,01 | Igual |
| Peticiones | 6 | 6 | Igual |
| Peso transferido | 7 073 B | 7 073 B | Igual |
| Petición más lenta (1 carga) | `app.js`, 3,7 ms | `config.js`, 3,4 ms | Ruido |

Son cifras de localhost: sirven para comparar, no para estimar producción. No he medido el tiempo de arranque del índice (`public/` tiene 3 ficheros).

## Fallos y análisis

Ningún test falló. Incidencias menores:

| Incidencia | Esperado / ocurrido | Causa | Gravedad |
| --- | --- | --- | --- |
| `createWeb({ root: 'package.json' })` lanza `ENOTDIR` | En `main`, por lectura del código, arrancaba y respondía 404; ahora no arranca | `readdirSync` sobre un fichero | Baja: `main.js` usa siempre `dist` |
| `GET /favicon.ico` 404 (error en consola) | Igual en `main` | No hay favicon | Baja, previa |

## Qué no se ha probado

- SonarCloud y CodeQL (AC-11): el cierre puede no producirse. Debe comprobarse en la PR.
- La imagen Docker (`node:24-alpine`): Docker no está disponible y probé con Node 22. Riesgo bajo.
- La API real `vivero-api`: solo una simulada.
- Ficheros creados en `root` tras arrancar y symlinks: ya no se sirven, aceptado en `design.md`.
- `GET //`: fallo previo, fuera de alcance.

## Para que lo verifiques tú

No hay entorno desplegado; se comprueba desde GitHub.

- [ ] En la issue [#51](https://github.com/juananmora/vivero-web/issues/51), abre la rama del intent y mira `reports/iter-6/junit/unit.xml`: 21 casos y ningún `<failure>`.
- [ ] Mira `reports/iter-6/catalogo.png`: 2 plantas y `<b>B</b>` como texto.
- [ ] Cuando exista la PR: CodeQL en verde sin `js/request-forgery`.
- [ ] En el análisis de la PR en SonarCloud: sin `jssecurity:S2083` en `src/serve.js`.

## Evidencia

```text
$ npm test
ℹ tests 21  pass 21  fail 0  skipped 0

$ node --test --test-reporter=spec ... --test-reporter=junit --test-reporter-destination=reports/iter-6/junit/unit.xml \
    --experimental-test-coverage --test-coverage-exclude='test/**' --test-reporter=lcov \
    --test-reporter-destination=reports/iter-6/coverage/lcov.info
ℹ  catalog.js | 100.00 |   100.00 |  100.00
ℹ  serve.js   | 100.00 |    95.24 |  100.00
SF:src/serve.js  LF:43 LH:43 BRF:21 BRH:20

$ git diff origin/main --numstat -- test/
24  0  test/serve.test.js

$ openspec validate fix-serve-path-traversal --strict
Change 'fix-serve-path-traversal' is valid

$ APP_VERSION=qa-iter6 bash scripts/smoke-test.sh local
Smoke test of vivero-web qa-iter6 in local: OK

$ curl --path-as-is   (cambio | main)
/ /index.html /./index.html            200 text/html        igual
/config.js /config.js?a=/../..         200 text/javascript  igual
/app.js /catalog.js                    200 text/javascript  igual
/styles.css                            200 text/css         igual
/api/plants?x=1                        200 application/json igual
/nope /index.html/ /index.html%00 //etc/passwd
/..%2fpackage.json /../package.json /%2e%2e/package.json
/..%5cpackage.json /%252e%252e%252fpackage.json
/..;/package.json /....//package.json  404 text/plain       igual
POST /                                 405
```
