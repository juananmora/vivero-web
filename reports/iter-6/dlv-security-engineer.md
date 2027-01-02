## Skills ejecutadas

- `aidlc--self-review`: autoevaluación antes de entregar (resultado en el resumen de la stage).

# Seguridad: fix-serve-path-traversal (iter-6)

Slug: fix-serve-path-traversal (de `adlc-prd`) · Iteración: iter-6 (de `adlc-plan`) · Entradas: [[adlc-plan]], [[adlc-frontend]], [[dlv-informe-tests]]. `adlc-backend` no existe en este alcance (por diseño).

AVISO: sin acceso a SonarCloud ni a CodeQL desde el workload; el cierre real de `jssecurity:S2083` y de `js/request-forgery` se confirma en la PR (tarea 4.2).

## Alcance revisado

`git diff origin/main...HEAD` en la rama `aidlc/764fae39` (HEAD `2c77a4a`): código solo en `src/serve.js` (+22/-11) y `test/serve.test.js` (+24). Sin cambios en `package.json`, `package-lock.json`, `Jenkinsfile`, `Dockerfile`, `deploy/` ni `.github/`. El resto del diff son documentos de `openspec/` y `reports/`.

## Flujo de taint revisado (tarea 3.1)

| Sumidero | Antes (`main`) | Ahora | Resultado |
| --- | --- | --- | --- |
| `createReadStream(file)` (`src/serve.js:41`) | `file = resolve(rootAbs, '.' + pathname)`: la ruta abierta se construía con la entrada del usuario (S2083), con barrera `startsWith`. | `file = files.get(posix.normalize(pathname))` (`:38`); `files` es un `Map` construido al arrancar con `readdirSync(root, { recursive: true })` (`:10-17`). La entrada solo es la clave de búsqueda; el valor abierto sale siempre del listado de `root`. | Sin taint de usuario en la ruta. S2083 cerrado en el código. |
| `fetch(target)` (`src/serve.js:30`) | `new URL(pathname + search, apiUpstream)` + comprobación de origin. | `target = new URL(apiUpstream)` y solo se asignan `pathname` y `search` (`:27-29`). Los setters de `URL` no pueden cambiar esquema, host ni puerto. | El host llamado sale solo de configuración. `js/request-forgery` resuelto en el código. |

## Evidencia ejecutada

- `npm test`: `tests 21 · pass 21 · fail 0`; cobertura de `src/serve.js` 100 % líneas, 95,24 % ramas.
- Sondas contra el servidor (root temporal con `index.html` y un enlace simbólico `link.txt → /etc/passwd`, API ficticia local):

```
/                            => 200 OK
/../../etc/passwd            => 404
/%2e%2e/%2e%2e/etc/passwd    => 404
/..%2f..%2fetc%2fpasswd      => 404
/link.txt (symlink)          => 404
/index.html/                 => 404
//etc/passwd                 => 404
/api/x, /api/..%2f..%2f@evil.com/, /api/%2F%2Fevil.com => 200, todas recibidas por la API configurada
```

- Búsqueda de secretos en el diff de `src/` y `test/` (`password|secret|token|api_key`): sin coincidencias.

## Hallazgos

Ninguno introducido por el cambio.

| # | Severidad | Fichero:línea | Descripción | Cómo corregir | Introducido |
| --- | --- | --- | --- | --- | --- |
| P-1 | Alta (DoS) | `src/serve.js:23` | `GET //` hace que `new URL(req.url, 'http://localhost')` lance fuera del `try`; el rechazo no capturado tumba el proceso (reproducido: traza en `node:internal/url`). Misma línea idéntica en `main`. | Mover el parseo dentro de un `try` y responder 400 (o usar `new URL(req.url, …)` con `URL.canParse`), con un test de `GET //`. | No (previo; ya señalado en el intent «Corregir 2 incidencias de SonarCloud en main», `dlv-decision-pr`). Propuesta: intent aparte. |
| I-1 | Info | `src/serve.js:10-17` | Los ficheros ocultos de `root` (p. ej. `.env` si alguien lo copiara a `dist/`) se sirven igual que antes; los enlaces simbólicos ya no se sirven. | Nada en este cambio; si preocupa, filtrar nombres que empiecen por `.` en `indexFiles`. | No (mismo comportamiento que `main`). |
| I-2 | Info | `src/serve.js:21` | El índice se construye al crear el servidor: los ficheros añadidos a `root` después no se sirven hasta reiniciar. No es un riesgo de seguridad (reduce superficie); se documenta en `design.md`. | — | Sí (decisión de diseño). |

## Límites de esta revisión

- No he visto el análisis de SonarCloud ni de CodeQL sobre esta rama; el cierre real de las alertas queda para 4.2.
- Sin Snyk: no hay dependencias nuevas, así que el riesgo de cadena de suministro no cambia.
- Probado solo en Linux con Node v22.24.0; no en Windows ni en el contenedor desplegado.
- Esta revisión no es una certificación independiente.

VEREDICTO: OK
