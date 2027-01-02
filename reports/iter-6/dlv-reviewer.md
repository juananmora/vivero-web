## Skills ejecutadas

- `aidlc--self-review` (autoevaluación antes de entregar).

# Revisión independiente: fix-serve-path-traversal (iter-6)

Slug: `fix-serve-path-traversal` (de `adlc-prd`) · Iteración: `iter-6` (de `adlc-plan`) · Entradas: [[adlc-criterios]], [[dlv-informe-tests]], [[adlc-seguridad]], [[adlc-frontend]]. `adlc-backend` no se produce en este alcance (por diseño). Base del diff: `origin/main` = `08ffc2f`.

## Veredicto

VEREDICTO: OK

## Diff revisado (fuera de `openspec/` y `reports/`)

```
 src/serve.js       | 33 ++++++++++++++++++++++-----------
 test/serve.test.js | 24 ++++++++++++++++++++++++
 2 files changed, 46 insertions(+), 11 deletions(-)
```

- **Estáticos (S2083, RF-01):** `indexFiles(root)` recorre `resolve(root)` una vez al crear el servidor (`readdirSync` recursivo, solo `isFile()`) y crea un `Map` de `/ruta` a fichero absoluto. Por cada petición se hace `files.get(posix.normalize(path))`: `createReadStream` solo recibe un valor del mapa, nunca la ruta pedida. Ya no queda `existsSync` por petición ni la comprobación de prefijo (AC-03 cumplido por revisión).
- **API (js/request-forgery, RF-03):** `new URL(apiUpstream)` y se asignan solo `pathname` y `search`. El esquema, el host y el puerto salen siempre de la configuración. Se elimina la comparación de `origin`, que era redundante (AC-07 en verde).
- **Tests:** solo se añaden dos casos: subcarpeta con barras repetidas y `root` inexistente. Cubren ramas nuevas (`normalize` y el `Map` vacío). El diff de `test/serve.test.js` frente a `main` tiene 0 líneas eliminadas (AC-05).

## Trazabilidad contra la spec

| Criterio | Resultado | Evidencia |
| --- | --- | --- |
| AC-01, AC-02, AC-04 | cumple | `npm test`: «does not serve files outside root», «serves the site…», «trailing slash» ✔ |
| AC-03 | cumple | revisión del diff: `createReadStream(file)` con `file = files.get(...)` |
| AC-05 | cumple | `git diff 08ffc2f -- test/serve.test.js \| grep -c '^-[^-]'` → `0` |
| AC-06, AC-07 | cumple | «serves the site and forwards the API», «forwards manipulated paths only to the configured API» ✔ |
| AC-08 | cumple | 21/21 en verde (ver salida) |
| AC-09 | cumple | solo `src/serve.js` y `test/serve.test.js` fuera de `openspec/` y `reports/`; `package.json` y `package-lock.json` sin cambios |
| AC-10 | cumple | `serve.js` 100 % de líneas, 95,24 % de ramas |
| AC-11, AC-12 | no verificable aquí | no hay PR ni acceso a SonarCloud o CodeQL; es la tarea 4.2, que corresponde a la decisión de la PR |

## Salida de `npm test` (Node v22.24.0)

```
✔ serves the site and forwards the API
✔ does not serve files outside root
✔ does not serve a file requested with a trailing slash
✔ forwards manipulated paths only to the configured API
✔ serves files in folders of root, also with repeated slashes
✔ answers 404 when root does not exist
ℹ tests 21  ℹ pass 21  ℹ fail 0
ℹ  catalog.js | 100.00 | 100.00 | 100.00 |
ℹ  serve.js   | 100.00 |  95.24 | 100.00 |
```

## Regresiones y consumidores

- El único consumidor es `src/main.js` (`createWeb({ apiUpstream })`), y la firma no cambia. El `Dockerfile` (`node scripts/build.mjs && exec node src/main.js`), el README y CLAUDE.md construyen `dist/` antes de arrancar, así que el índice que se crea al arrancar ve el sitio completo.
- `readdirSync` con `recursive` y `Dirent.parentPath` necesitan Node ≥ 20.12. `package.json` declara `engines.node >=22`: es compatible.

## Observaciones (no bloqueantes)

1. **Fichero añadido a `root` tras el arranque:** ya no se sirve hasta reiniciar, y antes sí se servía. La spec lo exige (RF-01, índice) y el despliegue actual construye antes de arrancar, así que hoy no tiene impacto. Si en el futuro se regenera `dist/` en caliente, habrá que reiniciar el servidor.
2. **Enlaces simbólicos dentro de `root`:** ya no se sirven (`isFile()` es falso para un symlink). El build actual no los genera, así que no tiene impacto observable.

No hay hallazgos que bloqueen el cambio.

## Pendiente

- 4.2 (AC-11 y AC-12): confirmar en la PR que SonarCloud ya no reporta `jssecurity:S2083` en `src/serve.js` y que CodeQL no tiene `js/request-forgery` abierta. Corresponde a la persona que decide el merge.
