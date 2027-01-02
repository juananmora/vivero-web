## Skills ejecutadas

- `aidlc--self-review`.

AVISO: sin entorno desplegado, Docker, `vivero-api` real ni acceso a SonarCloud; las pruebas son locales con una API ficticia.

# Informe de pruebas

## Veredicto

VEREDICTO: OK

Recomiendo seguir a seguridad: los 19 tests pasan y no he visto cambios de comportamiento, pero el cierre en SonarCloud queda por confirmar y hay una caída previa (`GET //`) que debe corregirse aparte y pronto.

Slug: `fix-serve-sonar-vulnerabilities` · Iteración: `iter-5` · Entradas: [[adlc-plan]], [[adlc-criterios]], [[adlc-frontend]].

## Conclusiones

1. El contrato HTTP probado se mantiene: 19/19 tests, con el caso anterior sin editar (diff de tests: +58 / −0).
2. Ninguna ruta de traversal probada sale de `public`, y las rutas `/api/` manipuladas solo llegan a la API configurada.
3. **Los tests no demuestran la corrección.** Pasan 4/4 también con el `serve.js` de `main` y sin las dos barreras, porque `new URL` normaliza antes. Sí fallan si se pierde el confinamiento observable.
4. El cierre de S5144 y S2083 **no está comprobado**: solo lo puede dar SonarCloud.
5. **Riesgo alto, previo a este cambio:** `GET //` termina el proceso del servidor (`TypeError: Invalid URL`).

## Qué se ha probado

Rama `aidlc/01074990` (base `15b9954`), Node 22.24.0, en local. Web de `main` en `:8111` y corregida en `:8112`, ambas con el mismo `dist/` y una API ficticia. `vivero-web` versión `local`.

Brain: `get_related_intents` no devolvió intents; `search_space("serve.js")` dio `juananmora/vivero-web` (`src/serve.js`) e informes anteriores. Usé el checkout.

### Cambio de la spec

RF-03 exigía que los tests fallaran al eliminar una protección. Ninguna petición probada llega a las barreras, así que era incumplible. Ahora exige que fallen si se sirve algo fuera de `root` o se reenvía a otro origin, con el escenario nuevo AC-11. Actualicé el delta, `design.md`, `tasks.md` y `proposal.md`. `openspec validate --strict`: válido. **La persona de la gate debe aceptar este ajuste.**

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| `serves the site and forwards the API` (existente) | AC-01, AC-03, AC-06 | Pasa | `junit/unit.xml` |
| `does not serve files outside root` | AC-04: 4 rutas de traversal, 404 `not found` | Pasa | `junit/unit.xml` |
| `forwards manipulated paths only to the configured API` | AC-02: 4 rutas y un servidor señuelo sin peticiones | Pasa | `junit/unit.xml` |
| `does not serve a file requested with a trailing slash` | RNF-01: `/index.html/` sigue en 404 | Pasa | `junit/unit.xml` |
| `catalog` y `brand-style` | AC-07 | Pasa | `junit/unit.xml` |
| Cobertura de `src/serve.js` | AC-09 | 32/32 líneas, 16/18 ramas | `coverage/lcov.info` |
| Alcance | AC-08: sin cambios en `package*.json` | Pasa | `git status` |
| Mutaciones en copias temporales | AC-11 | Pasa | tabla siguiente |
| Carga del catálogo en Chromium | La página muestra 2 plantas | Pasa | ![catálogo](catalogo-corregido.png) |
| SonarCloud | AC-10 | No disponible | — |

AC-05: los casos nuevos pasan y quedan en JUnit.

| Mutación de `serve.js` | Fallan |
| --- | --- |
| A: sin las dos barreras | ninguno (limitación) |
| B: decodifica la ruta, con barreras | reenvío (estáticos aguanta: la barrera protege) |
| C: decodifica y sin barrera de `root` | estáticos y reenvío |
| D: reenvía `req.url`, con barrera de origin | reenvío |
| E: reenvía `req.url`, sin barrera de origin | reenvío |
| F: sin la regla de barra final | barra final |
| `serve.js` de `main` | ninguno |

## Rendimiento

| Medida | Valor | Antes | Lectura |
| --- | --- | --- | --- |
| LCP | 27 ms | 23 ms | Una muestra; diferencia atribuible a ruido |
| CLS | 0,01 | 0,01 | Igual |
| TTFB | 1,4 ms | 1,4 ms | Igual |
| Carga completa | 13,8 ms | 9,7 ms | Una muestra; no concluyente |
| Peticiones / peso del cuerpo | 6 / 5288 B | 6 / 5288 B | Igual (sin contar favicon) |
| Petición más lenta | `app.js`, 3,8 ms | `/api/plants`, 5,2 ms | Sin cuellos de botella |

Medido con `chrome-devtools` en local, sin limitar CPU ni red. No predice tiempos en producción.

## Fallos y análisis

Ningún test falla.

- **Alta, previa:** `GET //` → se esperaba una respuesta HTTP; el proceso muere y deja de atender. Causa: `new URL(req.url, 'http://localhost')` está fuera del `try`. Reproducido con la versión corregida; frontend indica que `main` hace lo mismo. Fuera de alcance: abrir un intent.
- Menor: `/favicon.ico` responde 404 (error de consola).
- Aceptado en `design.md`: una ruta base en `API_UPSTREAM` se descartaría.

## Qué no se ha probado

- SonarCloud: la incidencia podría seguir abierta aunque todo esté en verde.
- Docker, Kubernetes y `vivero-api` real.
- Windows, enlaces simbólicos dentro de `root` y carga.
- No se genera `junit/e2e.xml`: el proyecto no tiene Playwright y no añado dependencias.

## Para que lo verifiques tú

- [ ] En la PR de GitHub, los checks «Unit tests» y «Quality (SonarCloud)» están en verde.
- [ ] En el análisis de SonarCloud de la PR no aparecen S5144 ni S2083 en `src/serve.js`.
- [ ] En «Files changed», `test/serve.test.js` solo tiene líneas añadidas.
- [ ] Aceptas el nuevo texto de RF-03 y AC-11 en el delta de spec.
- [ ] Decides quién abre el intent para `GET //`.

## Evidencia

```
$ node --test --experimental-test-coverage --test-coverage-exclude='test/**' (reporters spec, junit, lcov en reports/iter-5/)
✔ serves the site and forwards the API
✔ does not serve files outside root
✔ does not serve a file requested with a trailing slash
✔ forwards manipulated paths only to the configured API
ℹ tests 19
ℹ pass 19
ℹ fail 0
ℹ skipped 0
ℹ  catalog.js | 100.00 |   100.00 |  100.00 |
ℹ  serve.js   | 100.00 |    88.89 |  100.00 |

$ node --test test/serve.test.js   (copias mutadas)
A: pass 4 fail 0 · B: pass 3 fail 1 · C: pass 2 fail 2 · D: pass 3 fail 1 · E: pass 3 fail 1 · F: pass 3 fail 1 · main: pass 4 fail 0

$ curl --path-as-is http://localhost:8112//   → 000; la petición siguiente a / → 000
TypeError: Invalid URL
```
