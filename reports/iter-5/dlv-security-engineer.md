## Skills ejecutadas

- `aidlc--self-review` (autoevaluación antes de entregar).

# Seguridad: fix-serve-sonar-vulnerabilities (iter-5)

Slug: fix-serve-sonar-vulnerabilities
Iteración: iter-5

AVISO: no hay acceso a SonarCloud desde el workload; no se ha podido confirmar que el reanálisis cierre jssecurity:S5144 y jssecurity:S2083. La revisión es manual sobre el diff y con pruebas locales.

## Alcance revisado

Diff `git merge-base HEAD origin/main..HEAD` de la rama `aidlc/01074990`:

- `src/serve.js` (+13/−4): las dos barreras.
- `test/serve.test.js` (+58, solo aditivo): 3 tests de regresión.
- `openspec/changes/fix-serve-sonar-vulnerabilities/**`, `reports/iter-5/**`: documentación y evidencias.
- Sin cambios en `package.json`, `package-lock.json` ni `.github/` (sin dependencias nuevas ni cambios de permisos de pipelines).
- Secretos: `grep -iE "api[_-]?key|secret|token|password|BEGIN .*PRIVATE"` sobre el diff → sin coincidencias.

## S5144 SSRF (`src/serve.js:16-18`, antes l.16)

- Antes: `fetch(\`${apiUpstream}${pathname}${search}\`)`, destino construido por concatenación con datos del usuario.
- Ahora: `new URL(pathname + search, apiUpstream)` y se rechaza (404) si `target.origin !== new URL(apiUpstream).origin`. `pathname` siempre empieza por `/api/` (no puede ser protocol-relative), así que el origin queda fijado al de `API_UPSTREAM`.
- Prueba local (upstream `http://127.0.0.1:9`): `//127.0.0.1:1/api/x` → 502 del upstream configurado (no salió al puerto 1); `/api/%2e%2e/%2e%2e/admin` → el parser lo normaliza a `/admin` → 404 estático. El test `forwards manipulated paths only to the configured API` comprueba que un segundo servidor no recibe nada.
- Veredicto: corregido.

## S2083 Path Traversal (`src/serve.js:25-29`, antes l.26)

- Antes: `join(root, normalize(pathname))` + `startsWith(\`${normalize(root)}/\`)`.
- Ahora: `resolve(rootAbs, '.' + path)` + `file.startsWith(rootAbs + sep)` + rechazo de barra final. La comprobación por prefijo con `sep` evita el falso positivo de raíces hermanas (`public2/`).
- Prueba local: `/../../etc/passwd`, `/%2e%2e/%2e%2e/etc/passwd`, `/..\..\etc/passwd`, `/%00`, `/index.html%00.js` → 404; `/./index.html` → 200 (comportamiento legítimo conservado).
- Veredicto: corregido.

## Hallazgos

| # | Severidad | Fichero:línea | Hallazgo | Corrección propuesta | Confianza |
|---|---|---|---|---|---|
| 1 | Baja (funcional, no seguridad) | `src/serve.js:16` | Si `API_UPSTREAM` tuviera ruta base (p. ej. `http://api/v1`), `new URL('/api/x', base)` la descarta; antes se concatenaba (`/v1/api/x`). Hoy `CLAUDE.md` y `src/main.js` lo usan como origin sin ruta y el default es `http://localhost:3000`, así que no cambia el comportamiento actual. | Documentar en `CLAUDE.md` que `API_UPSTREAM` es solo origin, o conservar el prefijo (`new URL(base.pathname.replace(/\/$/, '') + pathname + search, base)`) manteniendo la comprobación de origin. Verificar con un test con base con ruta. | Alta (análisis de la API `URL`); impacto real depende de la configuración de despliegue, no verificada. |
| 2 | Informativa (preexistente, no introducida) | `src/serve.js:27-29` | `resolve` no sigue symlinks: un enlace simbólico dentro de `root` apuntando fuera se serviría. Requiere acceso de escritura a `dist/`, fuera del modelo de amenaza de S2083. | Si se quiere endurecer: `realpathSync(file)` y repetir el `startsWith`. Fuera del alcance del cambio mínimo. | Media (no probado). |

Ningún hallazgo bloqueante.

## Verificación

- `npm test` → `tests 19 · pass 19 · fail 0`; cobertura `serve.js` 100 % líneas, 88,89 % ramas.
- Pruebas manuales de ataque con `http.request` (ruta cruda) contra `createWeb` (script temporal, borrado).

## Limitaciones

- Sin reanálisis de SonarCloud ni SAST/DAST automático; no es una certificación.
- No revisado el despliegue real (valor de `API_UPSTREAM` en producción).

VEREDICTO: OK
