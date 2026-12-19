# Revisión de seguridad — add-catalog-plant-count (dlv-security-engineer)

Slug: add-catalog-plant-count

Iteración: iter-3

## Skills ejecutadas

- Revisión del diff de la rama del intent contra `50aabbb` (último commit previo a este intent): `git diff 50aabbb..HEAD --stat` y `git diff 50aabbb..HEAD -- public/index.html src/app.js src/catalog.js test/catalog.test.js`.
- Confirmación de que el diff no toca `package.json`, `package-lock.json`, `compose.yaml`, `scripts/` ni `.github/`: `git diff 50aabbb..HEAD --stat -- .github package.json package-lock.json compose.yaml scripts` (sin salida → sin cambios).
- Ejecución de `npm test` completo (suite de 14 tests + cobertura con `--experimental-test-coverage`).

## Alcance revisado

Ficheros tocados por el cambio (según `git diff 50aabbb..HEAD --stat`):
`public/index.html`, `src/app.js`, `src/catalog.js`, `test/catalog.test.js`, más los artefactos OpenSpec (`openspec/changes/add-catalog-plant-count/*`) y los reportes de iteraciones previas (`reports/iter-3/dlv-frontend-engineer.md`, `reports/iter-3/dlv-qa-engineer.md`, `reports/iter-3/coverage/lcov.info`, `reports/iter-3/junit/unit.xml`), que no son código de producción.

## Hallazgos

### Entradas sin validar / inyección

- `catalogTitle(count)` (`src/catalog.js`) recibe `plants.length`, un entero propio del runtime, no un valor externo o de usuario: no hay superficie de inyección. No valida tipo de `count`, pero al venir siempre de `Array.prototype.length` no hay vector de ataque práctico.
- Sin hallazgo.

### XSS

- `src/app.js`: `document.getElementById('catalog-title').textContent = catalogTitle(plants.length)` usa `textContent`, no `innerHTML`: el valor se inserta como texto plano, sin riesgo de inyección de HTML/script aunque `catalogTitle` devolviera contenido controlado por un atacante (no es el caso: es texto fijo + un número).
- Contraste con `plantCard` (código ya existente, no tocado por este cambio): sigue usando `escapeHtml` para los campos de la API antes de insertarlos vía `innerHTML`; el patrón de esta PR es coherente con esa convención del repo (CLAUDE.md: "escape lo que se renderiza").
- Sin hallazgo.

### Autorización

- No aplica: cambio puramente de presentación en el frontend estático, sin nuevas rutas, llamadas a API ni lógica de permisos. `#status` conserva su mensaje de error actual tal y como pedía la tarea 1.3; no se ha tocado el manejo de errores de carga.
- Sin hallazgo.

### Secretos

- Búsqueda manual en el diff: no aparece ninguna cadena de tipo token/clave/contraseña ni URL con credenciales. No hay ficheros `.env` ni configuración añadidos.
- Sin hallazgo.

### Dependencias nuevas

- `git diff 50aabbb..HEAD --stat -- package.json package-lock.json` no devuelve cambios: no se añade ninguna dependencia, consistente con la regla del repo "no runtime dependencies" (CLAUDE.md).
- Sin hallazgo.

### Permisos de las pipelines

- `git diff 50aabbb..HEAD --stat -- .github` no devuelve cambios: no se toca ningún workflow ni sus permisos (el workflow de SonarCloud/Snyk del commit `50aabbb` queda intacto).
- Sin hallazgo.

### Alcance fuera de lo previsto

- `git diff 50aabbb..HEAD --stat -- scripts compose.yaml` sin cambios: confirma la tarea T-3.1 (no se toca `scripts/`, `compose.yaml` ni fuera de alcance).

## Evidencia de tests

```
ℹ tests 14
ℹ suites 0
ℹ pass 14
ℹ fail 0
ℹ cancelled 0
...
ℹ file        | line % | branch % | funcs % | uncovered lines
ℹ  catalog.js | 100.00 |   100.00 |  100.00 |
ℹ  serve.js   | 100.00 |    92.86 |  100.00 |
ℹ all files   | 100.00 |    96.15 |  100.00 |
```

14/14 tests en verde (incluye los 3 casos nuevos de `catalogTitle` y los existentes de `brand-style`, `catalog` y `serve`), cobertura de línea 100% ≥ 80% requerido por RNF-02.

## No comprobado

- No se ha ejecutado SonarCloud ni Snyk (workflow de CI, fuera del alcance de esta revisión local); el diff confirma que el workflow que los dispara no se ha modificado.
- No se ha revisado manualmente en navegador el renderizado visual del `<h2>` (fuera del alcance de seguridad; cubierto por dlv-frontend/dlv-qa).

## Veredicto

VEREDICTO: OK
