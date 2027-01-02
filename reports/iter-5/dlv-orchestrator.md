## Skills ejecutadas

- `aidlc--self-review`: autoevaluación antes de entregar (resultado en el resumen de la stage).

AVISO: sin acceso a SonarCloud desde el workload; el cierre de jssecurity:S5144 y jssecurity:S2083 en el análisis de CI (AC-10) queda por confirmar por una persona.

# Cierre: fix-serve-sonar-vulnerabilities (iter-5)

Slug: fix-serve-sonar-vulnerabilities (de `adlc-prd`) · Iteración: iter-5 (de `adlc-plan` / `tasks.md`)

Entradas: [[adlc-prd]], [[adlc-review]], [[dlv-informe-tests]], [[adlc-seguridad]].

El cambio OpenSpec **no se archiva** en esta stage ni se toca `openspec/specs/`: se archiva en «Archivar la spec», tras la aprobación humana de la PR.

## Resumen

Se corrigen las dos vulnerabilidades de SonarCloud en `src/serve.js` con el cambio mínimo y sin alterar el contrato HTTP probado:

- **S5144 (SSRF, l.16):** el reenvío `/api/*` se construye con `new URL(pathname + search, apiUpstream)` y responde 404 si el origin no coincide con el de `apiUpstream`.
- **S2083 (Path Traversal, l.26):** los estáticos se resuelven con `resolve(rootAbs, '.' + path)` y exigen el prefijo `rootAbs + sep`; las rutas con `/` final dan 404.
- **Tests:** 3 casos nuevos en `test/serve.test.js` con HTTP crudo (traversal, barra final, reenvío manipulado con servidor señuelo); diff de tests solo aditivo.

Veredictos de las stages: revisión independiente (`adlc-review`) OK, pruebas (`dlv-informe-tests`) OK, seguridad (`adlc-seguridad`) OK. Tareas 1.1–4.2 de `tasks.md` marcadas `[x]`.

## Criterios y evidencia

| Req / AC | Resultado | Evidencia |
| --- | --- | --- |
| RF-01 / AC-01 | Cumple | Caso existente «serves the site and forwards the API» pasa sin editarse (`reports/iter-5/junit/unit.xml`) |
| RF-01 / AC-02 | Cumple | «forwards manipulated paths only to the configured API»: el servidor señuelo no recibe peticiones |
| RF-02 / AC-03 | Cumple | `GET /` devuelve `index.html` con «Vivero» |
| RF-02 / AC-04 | Cumple | «does not serve files outside root»: 404 en `/..%2fpackage.json`, `/../package.json`, `/%2e%2e/package.json`, `/..%5cpackage.json` |
| RF-03 / AC-05 | Cumple | Casos nuevos registrados en `reports/iter-5/junit/unit.xml` |
| RF-03 / AC-11 | Cumple (spec ajustada) | Mutaciones B–F en copias temporales (`reports/iter-5/dlv-qa-engineer.md`); ver pendiente 1 |
| RNF-01 / AC-06 | Cumple | `git diff 15b9954 --numstat -- test/serve.test.js` → `58 0` |
| RNF-01 / AC-07 | Cumple | `npm test` → tests 19 · pass 19 · fail 0 (`reports/iter-5/dlv-reviewer.md`) |
| RNF-02 / AC-08 | Cumple | Fuera de `openspec/` y `reports/` solo cambian `src/serve.js` (+9/−4) y `test/serve.test.js` (+58/−0); `package*.json` sin diff |
| RNF-02 / AC-09 | Cumple | `reports/iter-5/coverage/lcov.info`: `src/serve.js` 32/32 líneas (100 %), ramas 88,89 % |
| AC-10 | No verificable aquí | Cierre de S5144/S2083 en SonarCloud: lo confirma una persona en el análisis de CI |

Comprobado en esta stage:

```
$ git diff 15b9954 --stat -- . ':!reports' ':!openspec'
 src/serve.js       | 13 ++++++++----
 test/serve.test.js | 58 ++++++++++++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 67 insertions(+), 4 deletions(-)
$ openspec validate fix-serve-sonar-vulnerabilities --strict
Change 'fix-serve-sonar-vulnerabilities' is valid
```

`npm test` no se ha repetido en esta stage; la salida citada es la de revisión y QA.

## Pendiente (decisión humana o intent aparte)

1. **Aceptar el ajuste de RF-03/AC-11** (gate): los tests no distinguen el código con o sin barreras porque `new URL(req.url, …)` ya normaliza `..` y `//host`; las barreras son defensa en profundidad. QA reformuló RF-03 para exigir que fallen si se pierde el confinamiento observable.
2. **AC-10:** confirmar en SonarCloud (CI) que S5144 y S2083 quedan cerradas.
3. **`API_UPSTREAM` con ruta base** (baja): `new URL('/api/x', 'http://h/v1')` descarta `/v1`. Hoy no afecta (`compose.yaml`, `deploy/kubernetes.yaml` y el default usan solo origin). Documentarlo o conservar el prefijo si se necesita.
4. **Riesgo alto previo, fuera de alcance:** `GET //` tumba el proceso (`TypeError: Invalid URL`, el `new URL` está fuera del `try`). Abrir un intent aparte.
5. Informativos previos: symlinks dentro de `root` no se comprueban (`realpathSync`); `/css` (directorio sin barra) llega a `createReadStream`; `/favicon.ico` da 404.
6. Archivar el cambio en `openspec/specs/` en la stage «Archivar la spec», tras aprobar la PR.

## Cómo probarlo

```bash
npm ci
npm test                      # 19/19; casos nuevos en test/serve.test.js
npm run build && API_UPSTREAM=http://localhost:3000 npm start   # :8080
curl --path-as-is -i http://localhost:8080/../package.json     # 404 not found
curl -i 'http://localhost:8080/..%2fpackage.json'              # 404 not found
curl -i http://localhost:8080/                                 # 200, index.html
curl -i http://localhost:8080/api/plants                       # reenviado a API_UPSTREAM
```

Después, revisar en SonarCloud (`juananmora_vivero-web`, rama del PR / `main` tras merge) que ya no aparecen S5144 ni S2083.

## Siguiente responsable

Persona de la gate: aprobar la PR (y el ajuste de RF-03), confirmar AC-10 en CI; después, stage «Archivar la spec».
