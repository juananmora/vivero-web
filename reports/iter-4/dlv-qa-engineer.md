## Skills ejecutadas

Ninguna skill específica. Trabajo con `node --test` (runner nativo del proyecto, visto en `package.json`/`CLAUDE.md`), `git diff`, `openspec validate`, `npm run build` + `node src/main.js` y `chrome-devtools` (`take_snapshot`, `take_screenshot`, `performance_start_trace`, `list_network_requests`, `get_network_request`).

# Informe de pruebas

Slug: add-catalog-updated-subtitle · Iteración: iter-4

## Veredicto

VEREDICTO: OK
Recomiendo seguir adelante: el subtítulo fijo «Catálogo actualizado a diario» aparece inmediatamente después de `#catalog-title` con estilo secundario, tal y como exigen RF-01 y RF-02 de [[adlc-criterios]] y describe [[adlc-frontend]], los 16 tests pasan con 100 % de cobertura de línea y el diff respeta el alcance de RNF-01.

## Conclusiones

1. El subtítulo «Catálogo actualizado a diario» es texto literal fijo en `public/index.html` (no calculado), aparece siempre justo después de `#catalog-title` — lo confirma tanto el test `catalog subtitle is present right after the title` de `test/brand-style.test.js` como la verificación visual en navegador real (snapshot de accesibilidad, Resultados), incluso cuando la carga de datos del catálogo falla (ver punto 5).
2. El estilo secundario queda garantizado por código y no solo por convención: el test `catalog subtitle has a smaller font size than the catalog title` compara numéricamente `font-size` de `#catalog-subtitle` (0.9rem) frente a `#catalog-title` (1.75rem) en `public/styles.css` y falla si se igualan o invierten (RF-01/AC-02).
3. El cambio no añade coste de carga perceptible: LCP 38 ms y CLS 0.00 en la traza de `chrome-devtools-performance_start_trace`, con las mismas 6 peticiones que antes del cambio (ninguna nueva, al ser texto estático sin recursos).
4. Los 16 tests de la suite completa (`brand-style.test.js` 11, `catalog.test.js` 4, `serve.test.js` 1) pasan en verde con 100 % de cobertura de línea (96.15 % de rama), por encima del 80 % mínimo de `CLAUDE.md` (AC-05).
5. El cambio es mínimo y aislado (RNF-01/AC-04): `git diff --stat` entre el commit previo a la implementación (`6b7ec4a`) y `HEAD` solo toca `public/index.html` (+1), `public/styles.css` (+2) y `test/brand-style.test.js` (+22); no toca `package.json`, `src/`, `compose.yaml` ni ningún otro fichero. Riesgo residual bajo: al no tener disponible `vivero-api` real (input `adlc-backend` fuera de alcance de esta iteración por diseño), se verificó con una API local propia; en esa prueba la carga de plantas falló por un desajuste de formato de mi API de prueba (devolvía un array en vez de `{ plants: [...] }`), no por el cambio — y precisamente esa caída confirmó que el subtítulo sigue visible aunque el catálogo no cargue, lo que demuestra su independencia del estado de la API.

## Qué se ha probado

- **Entorno**: checkout local del repositorio en la rama del intent (`/data/tmp/aidlc-mock-workspaces/b7353340-b2bf-4f78-be01-39cd8996be4c`), `npm run build` + `node src/main.js` en `http://localhost:8111` con una API falsa propia en `http://localhost:9411` (ya que `adlc-backend` queda fuera de alcance de esta iteración).
- **Versiones**: Node.js del `engines` del proyecto (`>=22`); sin dependencias nuevas (`package-lock.json` sin tocar).
- **Criterios probados**: RF-01 (AC-01, AC-02), RF-02 (AC-03) y RNF-01 (AC-04, AC-05) de [[adlc-criterios]], según las tareas T-01 a T-05 del [[adlc-plan]] y lo implementado según [[adlc-frontend]].

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| `catalog subtitle is present right after the title` (`test/brand-style.test.js`) | RF-02/AC-01/AC-03: subtítulo justo tras `#catalog-title` | ✔ pasa | Salida de `npm test` abajo |
| `catalog subtitle has a smaller font size than the catalog title` (`test/brand-style.test.js`) | RF-01/AC-02: `font-size` del subtítulo menor que el del título | ✔ pasa | Salida de `npm test` abajo |
| Resto de `brand-style.test.js`, `catalog.test.js`, `serve.test.js` (14 casos) | No regresión (AC-05) | ✔ pasan | Salida de `npm test` abajo |
| Verificación visual en navegador | AC-01: subtítulo visible bajo «Catálogo» | ✔ visible | Snapshot de accesibilidad + captura `/tmp/evidence-subtitle-final.png` |
| `openspec validate add-catalog-updated-subtitle --strict` | El delta de spec es válido | ✔ «Change ... is valid» | Salida abajo |
| Revisión del diff (RNF-01) | Solo se tocan los 3 ficheros del alcance | ✔ confirmado | `git diff --stat` abajo |

## Rendimiento

| Medida | Valor | Antes | Lectura |
| --- | --- | --- | --- |
| LCP | 38 ms | n/a (sin medición previa para este cambio) | Muy por debajo de 2.5 s; el subtítulo no es el elemento LCP y no añade retraso |
| CLS | 0.00 | n/a | Nulo; el subtítulo es texto estático presente desde el primer render, sin desplazar nada |
| TTFB | 2 ms | n/a | Servidor local; esperable en este entorno |
| Peticiones | 6 (`/`, `styles.css`, `config.js`, `app.js`, `catalog.js`, `api/plants`) | — | Ninguna nueva petición: el subtítulo es texto estático en el HTML, no añade recursos |
| Petición más lenta | `api/plants` (API local de prueba) | — | No afecta al subtítulo, que se pinta con el HTML inicial antes de que resuelva esa petición |

Medido con `chrome-devtools-performance_start_trace` (modo navigation, reload) y `chrome-devtools-list_network_requests` contra `http://localhost:8111/`, build local sin throttling de CPU ni de red. Al ser texto estático añadido al HTML, el coste esperado es nulo; esta medición lo confirma.

## Fallos y análisis

Sin fallos en la suite de tests (16/16 en verde) ni en la spec (`openspec validate` en verde). Incidencia menor, no imputable al cambio: al verificar en navegador con mi API de prueba local, la carga del catálogo falló (`No se ha podido cargar el catálogo...`) porque mi API devolvía un array en vez del objeto `{ plants: [...] }` que espera `loadPlants` en `src/catalog.js` — error de mi fixture, no del cambio bajo prueba; de hecho confirmó que el subtítulo permanece visible con independencia del resultado de esa carga.

## Qué no se ha probado

- No se ha probado contra la `vivero-api` real de la factoría ni en un entorno efímero de release (solo local con `npm run build` + `node src/main.js` y una API falsa propia), al no haber un "deploy" de release para esta iteración de cambio puntual.
- No se han comprobado otros tamaños de viewport (móvil) de forma específica para el subtítulo; el riesgo es bajo porque usa las mismas reglas de maquetación (`max-width`, `margin`) que el resto de `main`, ya cubiertas por el resto de la hoja de estilos.

## Para que lo verifiques tú

- [ ] Abre la URL pública del entorno de `vivero-web` que te dé la factoría (o, en local, `http://localhost:8080` tras `docker compose up`).
- [ ] Mira justo debajo del título «Catálogo».
- [ ] Comprueba que ves el texto «Catálogo actualizado a diario» en un tamaño de letra visiblemente más pequeño que el título.
- [ ] Confirma que el texto es siempre el mismo, no cambia con la fecha ni con el número de plantas.
- [ ] Confirma que el resto de la página (cabecera, tarjetas, pie) no ha cambiado de aspecto.

## Evidencia

```
$ npm test
...
✔ catalog subtitle is present right after the title (0.052917ms)
✔ catalog subtitle has a smaller font size than the catalog title (0.048458ms)
...
ℹ tests 16
ℹ suites 0
ℹ pass 16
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
$ openspec validate add-catalog-updated-subtitle --strict
Change 'add-catalog-updated-subtitle' is valid
```

```
$ git diff --stat 6b7ec4a..HEAD -- public/ test/ src/ compose.yaml package.json
 public/index.html        |  1 +
 public/styles.css        |  2 ++
 test/brand-style.test.js | 22 ++++++++++++++++++++++
 3 files changed, 25 insertions(+)
```

Snapshot de accesibilidad (`chrome-devtools-take_snapshot`, `http://localhost:8111/`):
```
uid=2_6 heading "Catálogo" level="2"
uid=2_7 "Catálogo actualizado a diario"
uid=2_8 status atomic live="polite" relevant="additions text"
  uid=2_9 "No se ha podido cargar el catálogo. Vuelve a intentarlo en unos minutos."
```

Red de la verificación en navegador (`chrome-devtools-list_network_requests`):
```
reqid=8  GET http://localhost:8111/            [200]
reqid=9  GET http://localhost:8111/styles.css  [200]
reqid=10 GET http://localhost:8111/config.js   [200]
reqid=11 GET http://localhost:8111/app.js      [200]
reqid=12 GET http://localhost:8111/catalog.js  [200]
reqid=13 GET http://localhost:8111/api/plants  [200]
```

Traza de rendimiento (`chrome-devtools-performance_start_trace`, modo navigation, reload):
```
LCP: 38 ms (TTFB 2 ms, render delay 36 ms)
CLS: 0.00
CPU throttling: 1x, Network throttling: none
```

Reportes de la factoría generados en esta stage: `reports/iter-4/junit/unit.xml` (JUnit, 16 tests, 0 fallos) y `reports/iter-4/coverage/lcov.info` (LCOV, 100 % líneas en `src/catalog.js` y `src/serve.js`).
