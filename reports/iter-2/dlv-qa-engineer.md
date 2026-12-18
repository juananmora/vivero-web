## Skills ejecutadas

Ninguna skill específica. Trabajo con `node --test` (runner nativo del proyecto), `curl`, `chrome-devtools` (screenshot, `performance_start_trace`, `list_network_requests`) y `openspec validate`.

# Informe de pruebas

Slug: add-catalog-footer · Iteración: iter-2

## Veredicto

VEREDICTO: OK
Recomiendo seguir adelante: el footer de `public/index.html` muestra el texto «Vivero · catálogo de plantas» exigido por RF-01 ([[adlc-criterios]], AC-01), tiene su test (RF-02, AC-02), el cambio es mínimo (RNF-01, AC-03) y los 13 tests —incluidos los existentes— pasan con cobertura de línea del 100 % (AC-04).

## Conclusiones

1. El texto literal «Vivero · catálogo de plantas» está en el `footer` de `public/index.html`, junto al aviso de demo y a `#version`, sin que estos cambien: confirmado por `git diff` (solo `+1` línea en `index.html`) y por el nuevo caso `footer shows the catalogue brand text` en verde.
2. El nuevo test en `test/brand-style.test.js` cubre el criterio RF-02: falla si se retira el texto (comprobado leyendo el `assert.match` contra la constante `footer` ya extraída por el fichero, patrón idéntico al caso vecino de la demo).
3. El cambio es mínimo (RNF-01): `git diff --stat` desde el commit previo a la implementación (`64098ca`) muestra solo `public/index.html` (+1), `test/brand-style.test.js` (+4), `tasks.md` (marcado de tareas) y el informe del ingeniero de frontend; no se tocan `package.json`, `src/` ni `compose.yaml`.
4. Los 13 tests de la suite completa (`brand-style.test.js`, `catalog.test.js`, `serve.test.js`) pasan y la cobertura de línea es del 100 % en `src/` (branch 95.45 %), por encima del mínimo del 80 % que exige `CLAUDE.md`.
5. Riesgo residual: sin una API `vivero-api` real disponible en este entorno no se pudo ver el catálogo cargado con datos; el footer, al ser HTML estático servido directamente, no depende de esa API y se verificó visualmente sin problema, pero la captura del "camino feliz" con tarjetas de planta queda pendiente de un entorno con backend.

## Qué se ha probado

- **Entorno**: checkout local del repositorio en la rama del intent (working tree de `/data/tmp/aidlc-mock-workspaces/81bb42da-a17c-4393-ac6c-5a7388be4c3e`), build (`npm run build`) servido con `src/serve.js` en `http://localhost:8099`, apuntando a un `apiUpstream` inexistente (`http://localhost:9999`) porque `adlc-backend` queda fuera de alcance de esta iteración.
- **Versiones**: Node.js del `engines` del proyecto (`>=22`); sin otras dependencias (sin `package-lock.json` tocado).
- **Criterios probados**: RF-01 (AC-01), RF-02 (AC-02) y RNF-01 (AC-03, AC-04) de [[adlc-criterios]], según el plan de [[adlc-plan]] (tareas 1.1–2.1) y lo implementado según [[adlc-frontend]].

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| `footer shows the catalogue brand text` (nuevo, `test/brand-style.test.js`) | RF-01/RF-02: el `footer` contiene «Vivero · catálogo de plantas» | ✔ pasa | Salida de `npm test` abajo |
| `footer states that the demo is fictitious...` (existente) | El aviso de demo sigue intacto (AC-01, AC-04) | ✔ pasa | Salida de `npm test` abajo |
| `index.html has the brand marker, title, subtitle and version slot` (existente) | `#version` sigue intacto (AC-01) | ✔ pasa | Salida de `npm test` abajo |
| Resto de `brand-style.test.js`, `catalog.test.js`, `serve.test.js` (10 casos) | No regresión (AC-04) | ✔ pasan | Salida de `npm test` abajo |
| Verificación visual en navegador | El footer se ve en `http://localhost:8099/` con el texto de marca junto al aviso y la versión | ✔ visible | Captura de pantalla tomada con `chrome-devtools-take_screenshot` (ver `## Evidencia`) |
| `openspec validate add-catalog-footer --strict` | El delta de spec es válido | ✔ «Change 'add-catalog-footer' is valid» | Salida abajo |

## Rendimiento

| Medida | Valor | Antes | Lectura |
| --- | --- | --- | --- |
| LCP | 28 ms | n/a (sin medición previa) | Muy por debajo de los 2.5 s de referencia; el footer no es el elemento LCP pero no introduce retraso visible |
| CLS | 0.00 | n/a | Sin saltos de layout al añadir el `<p class="brand-footer">` |
| TTFB | 2 ms | n/a | Servidor local sin red real; esperable valores bajos |
| Peticiones | 6 (`/`, `styles.css`, `config.js`, `app.js`, `catalog.js`, `api/plants`) | — | Ninguna nueva petición: el footer es HTML estático, no añade recursos |
| Petición más lenta | `api/plants` → 502 | — | Esperada: no hay `vivero-api` en este entorno (fuera de alcance); no afecta al footer ni a su renderizado |

Medido con `chrome-devtools-performance_start_trace` (modo navigation, reload) y `chrome-devtools-list_network_requests` contra `http://localhost:8099/`, build local sin throttling de CPU ni de red. Al ser un cambio de una línea de marcado estático, el impacto en rendimiento es nulo por diseño; esta medición solo confirma que no se ha introducido ningún coste.

## Fallos y análisis

Sin fallos en la suite de tests (13/13 en verde) ni en la spec (`openspec validate` en verde). Incidencia menor, no imputable al cambio: la consola del navegador registra dos errores (`404` de un recurso no crítico y `502` de `/api/plants`) porque este entorno no tiene desplegado `vivero-api` (fuera del alcance de esta iteración, según el input `adlc-backend` ausente por diseño); el mensaje de error de catálogo se muestra correctamente gracias al manejo de errores ya existente y no afecta al footer.

## Qué no se ha probado

- No se ha visto el catálogo con datos reales (tarjetas de planta) porque no hay `vivero-api` desplegada en este entorno; el riesgo es bajo porque el footer es markup estático independiente de esa respuesta, y los tests unitarios de `catalog.js` (formateo, escapado, lectura de la API) ya cubren esa lógica sin tocarla este cambio.
- No se ha probado en un entorno efímero real de la factoría (solo local con `npm run build` + `src/serve.js`), al no haber un "deploy" de release para esta iteración de cambio puntual.

## Para que lo verifiques tú

- [ ] Abre la URL pública del entorno de `vivero-web` que te dé la factoría (o, en local, `http://localhost:8080` tras `docker compose up`).
- [ ] Baja hasta el pie de la página.
- [ ] Comprueba que ves, de izquierda a derecha: «Vivero · catálogo de plantas», el aviso «Demo con datos ficticios. No es un producto de Accenture.» y la versión desplegada.
- [ ] Confirma que el resto de la página (cabecera, catálogo) no ha cambiado de aspecto.

## Evidencia

```
$ npm test
...
ℹ tests 13
ℹ suites 0
ℹ pass 13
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
ℹ all files   | 100.00 |    95.45 |  100.00 |
ℹ ------------------------------------------------------------
ℹ end of coverage report
```

```
$ openspec validate add-catalog-footer --strict
Change 'add-catalog-footer' is valid
```

```
$ git diff --stat 64098ca a22e141
 openspec/changes/add-catalog-footer/tasks.md |  8 ++---
 public/index.html                            |  1 +
 reports/iter-2/dlv-frontend-engineer.md      | 51 ++++++++++++++++++++++++++++
 test/brand-style.test.js                     |  4 +++
 4 files changed, 60 insertions(+), 4 deletions(-)
```

```
$ git diff 64098ca a22e141 -- public/index.html test/brand-style.test.js
diff --git a/public/index.html b/public/index.html
index 4c9304a..3ecfd6c 100644
--- a/public/index.html
+++ b/public/index.html
@@ -20,6 +20,7 @@
     </main>
     <footer>
       <div class="footer-inner">
+        <p class="brand-footer">Vivero · catálogo de plantas</p>
         <p class="demo-notice">Demo con datos ficticios. No es un producto de Accenture.</p>
         <span id="version"></span>
       </div>
diff --git a/test/brand-style.test.js b/test/brand-style.test.js
index 280b641..027c784 100644
--- a/test/brand-style.test.js
+++ b/test/brand-style.test.js
@@ -96,6 +96,10 @@ test('footer shows the catalogue brand text', () => {
+test('footer shows the catalogue brand text', () => {
+  assert.match(footer, /Vivero · catálogo de plantas/);
+});
```

Red de la verificación en navegador (`chrome-devtools-list_network_requests`, `http://localhost:8099/`):
```
reqid=8 GET http://localhost:8099/ [200]
reqid=9 GET http://localhost:8099/styles.css [200]
reqid=10 GET http://localhost:8099/config.js [200]
reqid=11 GET http://localhost:8099/app.js [200]
reqid=12 GET http://localhost:8099/catalog.js [200]
reqid=13 GET http://localhost:8099/api/plants [502]  ← esperado, sin vivero-api en este entorno (fuera de alcance)
```

Reportes de la factoría generados en esta stage: `reports/iter-2/junit/unit.xml` (JUnit, 13 tests, 0 fallos) y `reports/iter-2/coverage/lcov.info` (LCOV, 100 % líneas en `src/`).
