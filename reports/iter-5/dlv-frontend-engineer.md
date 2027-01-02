## Skills ejecutadas

- `aidlc--self-review` (autoevaluación antes de entregar).

Slug: `fix-serve-sonar-vulnerabilities` · Iteración: `iter-5` · Entradas: [[adlc-plan]], [[adlc-criterios]].

## Contexto consultado en Brain

- `get_related_intents`: sin resultados.
- `search_space("serve.js")`: `src/serve.js`, `test/serve.test.js` e informes de intents anteriores (cobertura). Se trabajó sobre el checkout.

## Qué se implementó (`src/serve.js`)

- **1.1 (S5144):** destino construido con `new URL(pathname + search, apiUpstream)`; si su origin no es el del upstream, 404. Va dentro del `try`, así que un upstream inválido sigue dando 502.
- **1.2 (S2083):** `resolve(root)` + `resolve(rootAbs, '.' + path)` y prefijo `rootAbs + sep` antes de tocar el disco.
- Añadido sobre la tarea: `path.endsWith('/')` → 404. `resolve` quita la barra final y `/index.html/` habría pasado de 404 a 200 (RNF-01).

Sin interfaz visible, sin dependencias nuevas y sin cambios en el delta de spec.

## Verificación

`npm test`:

```
✔ serves the site and forwards the API (14.717738ms)
ℹ tests 16
ℹ pass 16
ℹ fail 0
ℹ  serve.js   | 100.00 |    87.50 |  100.00 |
```

`reports/lcov.info` de `src/serve.js`: LH 32 / LF 32.

- `openspec validate fix-serve-sonar-vulnerabilities --strict` → `Change 'fix-serve-sonar-vulnerabilities' is valid`.
- `npm run build` → código 0.
- `git diff --stat` de `src/`: `src/serve.js | 13 +++++++++----` (9 inserciones, 4 borrados); `package.json` y `package-lock.json` sin cambios.
- Comparación antes/después con HTTP crudo: mismo estado, `Content-Type`, longitud del cuerpo y URL recibida por el upstream en 16 rutas: `/`, `/index.html`, `//index.html`, `/index.html/`, `/nope`, `/.`, `/..%2fpackage.json`, `/../package.json`, `/%2e%2e/package.json`, `/..%5cpackage.json`, `/..\package.json`, `/api/plants?x=1`, `//evil.example/api/x`, `/api/..%2f..%2fx`, `/api/%2e%2e/%2e%2e/package.json`, `http://evil.example/api/y`.

No comprobado: el cierre de las incidencias en SonarCloud (AC-10, lo confirma una persona en CI).

## Avisos para las siguientes stages

1. **RF-03 / tareas 2.1 y 2.2:** sobre una copia temporal sin las dos barreras, `/..%2fpackage.json`, `/../package.json`, `/%2e%2e/package.json`, `//evil.example/api/x` y `/api/..%2f..%2fx` respondieron igual. El parseo de URL ya normaliza antes. Con estas peticiones, los tests no pueden «fallar si se quita la protección»; QA y la gate deben ajustar ese criterio.
2. **Fallo previo, fuera de alcance:** `GET //` lanza `TypeError: Invalid URL` fuera del `try` (línea del `new URL(req.url, …)`) y termina el proceso de Node. Ocurre antes y después del cambio. Conviene un intent aparte.
3. Si `API_UPSTREAM` llevara ruta base (`http://api/v1`), ahora se descartaría (riesgo ya aceptado en `design.md`; `compose.yaml` y `deploy/kubernetes.yaml` usan solo origin).
