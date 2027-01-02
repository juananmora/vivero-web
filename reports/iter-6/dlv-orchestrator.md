## Skills ejecutadas

- `aidlc--self-review` (autoevaluación antes de entregar).
- Verificación propia en esta stage: `npm test` completo (con cobertura) y `git diff --stat origin/main...HEAD` para confirmar AC-05, AC-08, AC-09 y AC-10.

# Cierre — fix-serve-path-traversal (dlv-orchestrator)

Slug: fix-serve-path-traversal

Iteración: iter-6

## Resumen

Cierro la iteración del cambio que corrige la vulnerabilidad BLOCKER de SonarCloud `jssecurity:S2083` (Path Traversal) en `src/serve.js:31` ([[adlc-prd]]). Por decisión de la gate de criterios, el alcance incluye también la alerta de CodeQL `js/request-forgery` #4 (`src/serve.js:18`).

- **Estáticos (RF-01):** `src/serve.js` construye al arrancar un índice `Map` «/ruta → fichero absoluto» recorriendo `root`. `createReadStream` solo abre valores del índice, nunca la ruta pedida. Desaparecen `existsSync`, el `resolve` por petición y la comprobación de prefijo.
- **API (RF-03):** la URL de reenvío sale de `new URL(apiUpstream)`, y de la petición solo se toman `pathname` y `search`.
- **Tests (RF-02):** los casos existentes de `test/serve.test.js` no se tocan (0 líneas eliminadas). Se añaden 2 casos con cobertura nueva.
- Veredictos previos: [[adlc-review]] OK, [[adlc-seguridad]] OK, [[dlv-informe-tests]] 21/21 en verde.
- No archivo el cambio ni toco `openspec/specs/`: se archiva en la stage «Archivar la spec», tras aprobar la PR.

## Criterios de aceptación — evidencia

| Criterio | Evidencia | Resultado |
| --- | --- | --- |
| AC-01 Traversal → 404 | «does not serve files outside root» ✔ (`npm test` en esta stage) | ✔ |
| AC-02 `GET /` sirve `index.html` | «serves the site and forwards the API» ✔ | ✔ |
| AC-03 La ruta abierta sale del índice | Revisión del diff en [[adlc-review]] y [[adlc-seguridad]]: `createReadStream(file)` con `file = files.get(...)` | ✔ (por revisión) |
| AC-04 Traversal, barra final y `/api` manipuladas | «does not serve a file requested with a trailing slash», «forwards manipulated paths only to the configured API» ✔ | ✔ |
| AC-05 Diff de tests solo `+` | `git diff origin/main...HEAD -- test/serve.test.js \| grep -c '^-[^-]'` → `0` | ✔ |
| AC-06 Reenvío conserva ruta y query | «serves the site and forwards the API» ✔ | ✔ |
| AC-07 Petición manipulada no cambia de host | «forwards manipulated paths only to the configured API» ✔ | ✔ |
| AC-08 Suite completa en verde (404, 405, 502) | `npm test` → 21 pass, 0 fail | ✔ |
| AC-09 Alcance del diff | `git diff --stat origin/main...HEAD`: solo `src/serve.js`, `test/serve.test.js`, `openspec/changes/fix-serve-path-traversal/` y `reports/iter-6/`; `package.json`/`package-lock.json` → 0 líneas de diff | ✔ |
| AC-10 Cobertura de `src/serve.js` ≥ 80 % | `serve.js` 100,00 % líneas / 95,24 % ramas; `reports/iter-6/coverage/lcov.info`: `LF:43 LH:43` | ✔ |
| AC-11 CodeQL y SonarCloud sin las alertas en la PR | Aún no hay PR ni acceso a SonarCloud/CodeQL desde esta stage | **No verificado** |
| AC-12 Sin evidencia no se da por cerrado | Este reporte declara AC-11 no verificado; lo confirma la persona que decide el merge | Pendiente (gate humana) |

Salida relevante ejecutada en esta stage (Node 22, base `origin/main` = `08ffc2f`):

```
$ npm test
✔ serves the site and forwards the API
✔ does not serve files outside root
✔ does not serve a file requested with a trailing slash
✔ forwards manipulated paths only to the configured API
✔ serves files in folders of root, also with repeated slashes
✔ answers 404 when root does not exist
ℹ tests 21
ℹ pass 21
ℹ fail 0
ℹ  catalog.js | 100.00 |   100.00 |  100.00 |
ℹ  serve.js   | 100.00 |    95.24 |  100.00 |
ℹ all files   | 100.00 |    96.97 |  100.00 |

$ git diff --stat origin/main...HEAD   (fuera de openspec/ y reports/)
 src/serve.js       | 33 +++++++++++++++++++++++-----------
 test/serve.test.js | 24 ++++++++++++++++++++++++
 14 files changed, 713 insertions(+), 11 deletions(-)

$ git diff origin/main...HEAD -- test/serve.test.js | grep -c '^-[^-]'
0
$ git diff origin/main...HEAD -- package.json package-lock.json | wc -l
0
```

## Tareas de `tasks.md`

| Tarea | Estado | Evidencia |
| --- | --- | --- |
| 1.1 Índice de `root` | hecha | [[adlc-frontend]], AC-01..AC-04 |
| 1.2 URL del API desde la configuración | hecha | AC-06, AC-07 |
| 2.1 Suite completa, tests intactos | hecha | 21/21, AC-05 |
| 2.2 Cobertura ≥ 80 % | hecha | 100 % líneas |
| 3.1 Revisión de seguridad | hecha | [[adlc-seguridad]] VEREDICTO OK |
| 4.1 `npm test` y alcance del diff | hecha | [[adlc-review]] y reverificado aquí |
| 4.2 Cierre de alertas en la PR | **pendiente** | Requiere la PR abierta y su análisis de SonarCloud/CodeQL |

## Pendiente

- **4.2 / AC-11:** antes del merge, la persona que decide la PR debe comprobar que SonarCloud (`juananmora_vivero-web`, análisis de la PR) no lista `jssecurity:S2083` en `src/serve.js`, y que CodeQL está en verde sin `js/request-forgery` abierta en la rama. Si no se puede consultar, la decisión debe declararlo no verificado (AC-12).
- **Archivo OpenSpec:** `openspec archive fix-serve-path-traversal` en la stage «Archivar la spec», tras aprobar la PR.
- Observaciones no bloqueantes ([[adlc-review]]):
  - Los ficheros añadidos a `root` después de arrancar no se sirven hasta reiniciar.
  - Los symlinks dentro de `root` ya no se sirven.
  - Hoy no tienen impacto, porque `dist/` se construye antes de `npm start`.

## Cómo probarlo

1. En la rama del intent: `npm test` → 21 pass, 0 fail, `serve.js` ≥ 80 % de líneas.
2. Traversal manual, con `npm start` y la API levantada: `curl --path-as-is -i http://localhost:<puerto>/..%2fpackage.json` → `404 not found`. `curl -i http://localhost:<puerto>/` → 200 con «Vivero».
3. En la PR: revisar los checks de CodeQL y el análisis de PR de SonarCloud (AC-11).

## Brain

- `get_related_intents` → vacío.
- `search_space("serve.js")` → el intent previo «Corregir 2 incidencias de SonarCloud en main» (`fix-serve-sonar-vulnerabilities`, iter-5, SUCCEEDED), que trató S5144 y S2083 en el mismo fichero. El [[adlc-criterios]] recoge que la variante anterior con comprobación de prefijo no cerró la alerta, y por eso se eligió el índice estructural. No he necesitado más contexto.
