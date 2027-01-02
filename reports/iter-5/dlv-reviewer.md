## Skills ejecutadas

- `self-review`: autoevaluación antes de entregar (resultado en el resumen de la stage).

# Revisión independiente: fix-serve-sonar-vulnerabilities (iter-5)

Slug: fix-serve-sonar-vulnerabilities · Iteración: iter-5 (del plan `adlc-plan`)

Entradas revisadas: `adlc-criterios` (delta de spec), `adlc-frontend`, `dlv-informe-tests`, `adlc-seguridad`. `adlc-backend` no existe en este alcance (sin backend). Base del diff: `15b9954` (main).

## Veredicto

VEREDICTO: OK

## Diff revisado

- `src/serve.js` (+9/−4): reenvío `/api/*` con `new URL(pathname + search, apiUpstream)` y corte 404 si el origin difiere (S5144, línea 16); estáticos con `resolve(rootAbs, '.' + path)`, prefijo `rootAbs + sep` y 404 para rutas con `/` final (S2083, línea 26).
- `test/serve.test.js` (+58/−0): 3 casos nuevos con HTTP crudo (`http.request`): traversal (4 rutas), `/` final, y reenvío manipulado con un segundo servidor «extraviado» que no debe recibir nada.

## Requisitos y escenarios

| Req / AC | Resultado | Evidencia |
| --- | --- | --- |
| RF-01 / AC-01 | Cumple | caso existente «serves the site and forwards the API» pasa sin editarse |
| RF-01 / AC-02 | Cumple | «forwards manipulated paths only to the configured API»: `strayed` vacío, upstream recibe `/api/x` |
| RF-02 / AC-03 | Cumple | caso existente (`/` → «Vivero») |
| RF-02 / AC-04 | Cumple | «does not serve files outside root»: 404 en `/..%2fpackage.json`, `/../package.json`, `/%2e%2e/package.json`, `/..%5cpackage.json` |
| RF-03 / AC-05 | Cumple | 3 casos nuevos en `reports/junit.xml` |
| RF-03 / AC-11 | Cumple (según QA) | mutaciones en copias temporales en `reports/iter-5/dlv-qa-engineer.md`; no las repetí |
| RNF-01 / AC-06 | Cumple | `git diff 15b9954 -- test/serve.test.js` → 0 líneas eliminadas |
| RNF-01 / AC-07 | Cumple | `catalog` y `brand-style` en verde |
| RNF-02 / AC-08 | Cumple | fuera de `openspec/` y `reports/` solo cambian `src/serve.js` y `test/serve.test.js`; `package*.json` sin diff |
| RNF-02 / AC-09 | Cumple | `SF:src/serve.js LH:32 LF:32` (100 %) |
| AC-10 | No verificable aquí | cierre en SonarCloud lo confirma una persona en CI |

## Evidencia (ejecutada en esta stage)

```
$ npm test
✔ serves the site and forwards the API
✔ does not serve files outside root
✔ does not serve a file requested with a trailing slash
✔ forwards manipulated paths only to the configured API
ℹ tests 19
ℹ pass 19
ℹ fail 0
ℹ  serve.js   | 100.00 |    88.89 |  100.00 |
$ git diff 15b9954 --name-only | grep -v '^openspec/\|^reports/'
src/serve.js
test/serve.test.js
$ git diff 15b9954 --stat -- package.json package-lock.json
(vacío)
$ openspec validate fix-serve-sonar-vulnerabilities --strict
Change 'fix-serve-sonar-vulnerabilities' is valid
```

## Observaciones (no bloqueantes)

1. **Semántica de `apiUpstream` con ruta:** `new URL('/api/x', 'http://h/base')` descarta `/base`; antes se concatenaba. Hoy no afecta: `compose.yaml` y `deploy/kubernetes.yaml` usan `http://vivero-api:3000` sin ruta. Si algún día se usa un upstream con prefijo, habrá que documentarlo.
2. **Las barreras son defensa en profundidad:** `new URL(req.url, 'http://localhost')` ya normaliza `..` y separa el host en `//evil/...`, así que los tests no distinguen código con o sin barrera (lo reconocen frontend y QA; RF-03/AC-11 se reformuló en consecuencia). La persona de la gate debe aceptar ese ajuste de RF-03.
3. **Cambio de comportamiento menor:** rutas con `/` final (p. ej. `/css/`) ahora dan 404; antes un directorio existente pasaba `existsSync` y `createReadStream` fallaba con EISDIR. Es una mejora, no una regresión del contrato.
4. **Preexistente, fuera de alcance:** una ruta a un directorio sin `/` final (p. ej. `/css`) sigue llegando a `createReadStream` sobre un directorio. No lo introduce este cambio.
5. Estilo: `import { request } from 'node:http'` duplica el import de `node:http` de la línea 2; cosmético.

## Tareas

- 4.1 hecha: `npm test` 19/19, casos nuevos en `reports/junit.xml`.
- 4.2 hecha: alcance limitado, sin dependencias nuevas.
