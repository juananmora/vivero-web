## Skills ejecutadas

Ninguna skill específica. Trabajo con `node --test` (runner nativo del proyecto), `curl`, `chrome-devtools` (snapshot, screenshot, `performance_start_trace`, `list_network_requests`) y `openspec validate`.

# Informe de pruebas

Slug: add-catalog-plant-count · Iteración: iter-3

## Veredicto

VEREDICTO: OK
Recomiendo seguir adelante: el título del catálogo en `public/index.html` muestra el contador de plantas exigido por RF-01 ([[adlc-criterios]], AC-01/AC-02/AC-03), con su test puro (RF-02, AC-04), el cambio es mínimo y sin efectos colaterales (RNF-02, AC-05/AC-06), y los 14 tests —incluidos los existentes— pasan con 100 % de cobertura de línea.

## Conclusiones

1. `catalogTitle(count)` en `src/catalog.js` produce exactamente los tres formatos pedidos: comprobado tanto por el nuevo caso de `test/catalog.test.js` (N=12, N=1, N=0) como viéndolo en el navegador real con una API falsa: «Catálogo (7 plantas)» con 7 plantas cargadas y «Catálogo (sin plantas)» con 0 (snapshots de la sección Resultados).
2. El test de `test/catalog.test.js` es una función pura sin DOM (RF-02/AC-04): falla si se quita `catalogTitle` o se cambia su formato, sin depender de `app.js` ni de un navegador.
3. El cambio es mínimo (RNF-02/AC-05): `git diff --stat` entre el commit previo a la implementación y el commit de `dlv-frontend` muestra solo `public/index.html` (+1), `src/app.js` (+2/-1), `src/catalog.js` (+6) y `test/catalog.test.js` (+7/-1); no toca `package.json`, `compose.yaml`, `scripts/` ni `vivero-api`.
4. Los 14 tests de la suite completa (`brand-style.test.js` 9, `catalog.test.js` 4, `serve.test.js` 1) pasan en verde y la cobertura de línea es del 100 % en `src/catalog.js` y `src/serve.js` (96.15 % de rama en total), muy por encima del 80 % mínimo de `CLAUDE.md` (AC-06).
5. Riesgo residual bajo: no hay `vivero-api` real en este entorno (input `adlc-backend` fuera de alcance por diseño), así que se simuló con una API mínima propia para ver el contador con datos reales; el comportamiento de error (`catch` de `app.js`, que no toca `#catalog-title` ni `#status`) no se ha visto fallar en vivo, pero está cubierto por el test de `loadPlants` existente y por la revisión del código (el `catch` no referencia `catalogTitle`).

## Qué se ha probado

- **Entorno**: checkout local del repositorio en la rama del intent (`/data/tmp/aidlc-mock-workspaces/a10ebb71-79fa-4e2b-805e-9d1f5b338a1b`), `npm run build` + `node src/main.js` en `http://localhost:8099` (API falsa propia con 7 plantas en `:9321`) y en `http://localhost:8100` (API falsa propia con 0 plantas en `:9322`), ya que `adlc-backend` queda fuera de alcance de esta iteración.
- **Versiones**: Node.js del `engines` del proyecto (`>=22`, usado v22.24.0); sin dependencias nuevas (`package-lock.json` sin tocar).
- **Criterios probados**: RF-01 (AC-01, AC-02, AC-03), RF-02 (AC-04) y RNF-02 (AC-05, AC-06) de [[adlc-criterios]], según las tareas del [[adlc-plan]] (1.1–3.2) y lo implementado según [[adlc-frontend]].

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| `shows the plant count next to the catalogue title` (nuevo, `test/catalog.test.js`) | RF-02/AC-04: `catalogTitle` para N=12, N=1, N=0 | ✔ pasa | Salida de `npm test` abajo |
| Resto de `catalog.test.js`, `brand-style.test.js`, `serve.test.js` (11 casos) | No regresión (AC-06) | ✔ pasan | Salida de `npm test` abajo |
| Verificación visual: catálogo con 7 plantas | AC-01: título «Catálogo (7 plantas)» | ✔ visible | Snapshot a11y + captura `/tmp/evidence-7-plants.png` |
| Verificación visual: catálogo vacío | AC-03: título «Catálogo (sin plantas)» | ✔ visible | Snapshot a11y + captura `/tmp/evidence-0-plants.png` |
| `openspec validate add-catalog-plant-count --strict` | El delta de spec es válido | ✔ «Change 'add-catalog-plant-count' is valid» | Salida abajo |
| Revisión del diff (RNF-02) | Solo se tocan los 4 ficheros del alcance | ✔ confirmado | `git diff --stat` abajo |

## Rendimiento

| Medida | Valor | Antes | Lectura |
| --- | --- | --- | --- |
| LCP | 34 ms | n/a (sin medición previa para este cambio) | Muy por debajo de 2.5 s; el nuevo `<h2 id="catalog-title">` no es el elemento LCP y no añade retraso |
| CLS | 0.03 | n/a | Prácticamente nulo; pequeño desplazamiento al pintar el texto del título tras cargar el catálogo, imperceptible |
| TTFB | 2 ms | n/a | Servidor local; esperable en este entorno |
| Peticiones | 6 (`/`, `styles.css`, `config.js`, `app.js`, `catalog.js`, `api/plants`) | — | Ninguna nueva petición: el contador es texto calculado en cliente, no añade recursos |
| Petición más lenta | `api/plants` (API falsa local) | — | Resuelta en el mismo orden de magnitud que el resto; no es un cuello de botella |

Medido con `chrome-devtools-performance_start_trace` (modo navigation, reload) y `chrome-devtools-list_network_requests` contra `http://localhost:8099/` con 7 plantas, build local sin throttling de CPU ni de red. Al ser un cambio de una línea de texto calculado en cliente, el coste esperado es nulo; esta medición lo confirma.

## Fallos y análisis

Sin fallos en la suite de tests (14/14 en verde) ni en la spec (`openspec validate` en verde). Incidencia menor, no imputable al cambio: la consola del navegador registra un `404` de `favicon.ico`, recurso no crítico que no existe en `public/` y no afecta al contador ni al resto de la página.

## Qué no se ha probado

- No se ha visto fallar en vivo el camino de error de carga (`catch` de `app.js`) para confirmar que `#catalog-title` queda sin tocar; el riesgo es bajo porque el `catch` no referencia `catalogTitle` ni `#catalog-title` (revisión de código) y el test existente de `loadPlants` ya cubre el rechazo por HTTP no-ok.
- No se ha probado contra la `vivero-api` real de la factoría ni en un entorno efímero de release (solo local con `npm run build` + `node src/main.js` y una API falsa propia), al no haber un "deploy" de release para esta iteración de cambio puntual.

## Para que lo verifiques tú

- [ ] Abre la URL pública del entorno de `vivero-web` que te dé la factoría (o, en local, `http://localhost:8080` tras `docker compose up`).
- [ ] Mira el título del catálogo, justo encima de las tarjetas de plantas.
- [ ] Si hay varias plantas cargadas, comprueba que ves «Catálogo (N plantas)» con N el número real de tarjetas.
- [ ] Si solo hay una, comprueba que ves «Catálogo (1 planta)» (singular).
- [ ] Si el catálogo no tiene plantas (o la API no responde con ninguna), comprueba que ves «Catálogo (sin plantas)».
- [ ] Confirma que el resto de la página (cabecera, tarjetas, pie) no ha cambiado de aspecto.

## Evidencia

```
$ npm test
...
ℹ tests 14
ℹ suites 0
ℹ pass 14
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ start of coverage report
ℹ ------------------------------------------------------------
ℹ file        | line % | branch % | funcs % | uncovered lines
ℹ ------------------------------------------------------------
ℹ src         |        |          |         |
ℹ  catalog.js | 100.00 |   100.00 |  100.00 |
ℹ  serve.js   | 100.00 |    92.86 |  100.00 |
ℹ ------------------------------------------------------------
ℹ all files   | 100.00 |    96.15 |  100.00 |
ℹ ------------------------------------------------------------
ℹ end of coverage report
```

```
$ openspec validate add-catalog-plant-count --strict
Change 'add-catalog-plant-count' is valid
```

```
$ git diff --stat a949c32 4491662 -- . ':(exclude)reports' ':(exclude)openspec/changes/add-catalog-plant-count/tasks.md'
 public/index.html    | 1 +
 src/app.js           | 3 ++-
 src/catalog.js       | 6 ++++++
 test/catalog.test.js | 8 +++++++-
 4 files changed, 16 insertions(+), 2 deletions(-)
```

Snapshot de accesibilidad con 7 plantas (`chrome-devtools-take_snapshot`, `http://localhost:8099/`):
```
uid=1_6 heading "Catálogo (7 plantas)" level="2"
uid=1_7 status atomic live="polite" relevant="additions text"
  uid=1_8 "7 plantas"
```

Snapshot de accesibilidad con 0 plantas (`http://localhost:8100/`):
```
uid=2_6 heading "Catálogo (sin plantas)" level="2"
uid=2_7 status atomic live="polite" relevant="additions text"
  uid=2_8 "0 plantas"
```

Red de la verificación en navegador con 7 plantas (`chrome-devtools-list_network_requests`):
```
reqid=8  GET http://localhost:8099/            [200]
reqid=9  GET http://localhost:8099/styles.css  [200]
reqid=10 GET http://localhost:8099/config.js   [200]
reqid=11 GET http://localhost:8099/app.js      [200]
reqid=12 GET http://localhost:8099/catalog.js  [200]
reqid=13 GET http://localhost:8099/api/plants  [200]
```

Reportes de la factoría generados en esta stage: `reports/iter-3/junit/unit.xml` (JUnit, 14 tests, 0 fallos) y `reports/iter-3/coverage/lcov.info` (LCOV, 100 % líneas en `src/catalog.js` y `src/serve.js`).
