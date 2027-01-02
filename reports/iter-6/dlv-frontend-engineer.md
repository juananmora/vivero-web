## Skills ejecutadas

- `aidlc--self-review`.

Slug: `fix-serve-path-traversal` · Iteración: `iter-6` · Según [[adlc-plan]] y [[adlc-criterios]].

## Implementación (`src/serve.js`)

- **1.1 (S2083):** índice `ruta → fichero` de `root`, construido al crear el servidor. `createReadStream` (l.41) abre un valor de `files.get(...)` (l.38).
- **1.2 (js/request-forgery):** `new URL(apiUpstream)` y solo `pathname`/`search` de la petición; se elimina la comparación de `origin`.
- Dos precisiones de paridad, anotadas en `design.md`: `posix.normalize` (las barras repetidas siguen sirviendo) e índice vacío si `root` no existe (el servidor no cae al arrancar).
- `test/serve.test.js`: 24 líneas añadidas, 0 modificadas (subcarpeta, barras repetidas, directorio, `root` inexistente).
- Delta de spec sin cambios. No hay cambios en la interfaz (`public/`, `src/app.js`).

## Verificación

```text
ℹ tests 21
ℹ pass 21
ℹ fail 0
ℹ  serve.js   | 100.00 |    95.24 |  100.00 |
LF:43  LH:43  BRF:21  BRH:20
git diff origin/main --numstat -- test/serve.test.js → 24  0
npm run build → Built vivero-web local (local)
openspec validate fix-serve-path-traversal --strict → valid
```

Comparación por HTTP crudo, `origin/main` contra el cambio: 27 rutas en 4 configuraciones (normal, upstream con ruta base, sin `root`, upstream inválido), 0 diferencias en estado, `Content-Type` y cuerpo.

## Diferencias conocidas y pendiente

- Los ficheros creados en `root` tras arrancar ya no se sirven (aceptado en `design.md`).
- Los symlinks dentro de `root` ya no se sirven (Non-goal; `public/` no tiene subcarpetas ni se ha visto ninguno).
- Pedir un directorio responde 404. Antes, por lectura del código, provocaba un error de lectura no controlado (no ejecutado).
- Fallo previo fuera de alcance: `GET //` no se ha tocado.
- **No verificado:** cierre de S2083 y `js/request-forgery` en SonarCloud y CodeQL (tarea 4.2, en la PR).
