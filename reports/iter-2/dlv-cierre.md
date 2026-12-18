## Skills ejecutadas

`openspec-archive`: validado el cambio con `openspec validate add-catalog-footer --strict`, fusionado el delta en `openspec/specs/plant-catalog-web/spec.md` y movido `openspec/changes/add-catalog-footer/` a `openspec/changes/archive/2026-12-18-add-catalog-footer/` con `openspec archive add-catalog-footer -y`.

# Informe de cierre · add-catalog-footer

Slug: add-catalog-footer · Iteración: iter-2

## Resumen

Cierre del cambio OpenSpec `add-catalog-footer` de [[adlc-prd]]: añadir al pie de `public/index.html` el texto «Vivero · catálogo de plantas» con su test, cambio mínimo. Todas las stages previas dieron veredicto OK: [[adlc-frontend]] implementó, [[dlv-informe-tests]] (QA) verificó funcionalmente, [[adlc-seguridad]] no encontró hallazgos y [[adlc-review]] (revisión independiente) confirmó sin reservas. Esta stage ha vuelto a ejecutar `npm test` y `openspec validate` sobre el working tree, ha fusionado el delta de [[adlc-criterios]] en la spec viva `openspec/specs/plant-catalog-web/spec.md` y ha archivado el cambio.

## Tabla de criterios

| Requisito | Criterio | Resultado | Evidencia |
| --- | --- | --- | --- |
| RF-01 Texto de marca en el pie | AC-01: el `footer` de `public/index.html` contiene «Vivero · catálogo de plantas» junto al aviso de demo y a `#version`, sin que estos cambien | ✔ OK | `git diff` (+1 línea en `public/index.html`, sin tocar los elementos vecinos); confirmado por [[adlc-frontend]], [[dlv-informe-tests]] y [[adlc-review]] |
| RF-02 Test del texto del pie | AC-02: `npm test` incluye un caso que falla si el texto no está | ✔ OK | Nuevo caso `footer shows the catalogue brand text` en `test/brand-style.test.js`; 13/13 tests en verde (ejecutado de nuevo en esta stage) |
| RNF-01 Cambio mínimo | AC-03: solo cambian `public/index.html` y `test/brand-style.test.js`, sin tocar `package.json`, `src/` ni `compose.yaml` | ✔ OK | `git diff --stat` 64098ca→HEAD: solo esos dos ficheros de código + `tasks.md` + informes de `reports/` |
| RNF-01 Cambio mínimo | AC-04: `test/brand-style.test.js` y `test/serve.test.js` siguen en verde sin modificar sus casos existentes | ✔ OK | `npm test`: 13 tests, 0 fallos, cobertura 100 % línea / 95.45 % rama (≥ 80 % exigido por `CLAUDE.md`) |

Veredictos previos: QA ([[dlv-informe-tests]]) OK, Seguridad ([[adlc-seguridad]]) OK, Revisión independiente ([[adlc-review]]) OK.

## Archivo OpenSpec

- `openspec validate add-catalog-footer --strict` → `Change 'add-catalog-footer' is valid`.
- `openspec archive add-catalog-footer -y` → delta fusionado en `openspec/specs/plant-catalog-web/spec.md` (+3 requisitos: RF-01, RF-02, RNF-01, con sus escenarios AC-01 a AC-04) y cambio movido a `openspec/changes/archive/2026-12-18-add-catalog-footer/`.
- Spec viva afectada: `plant-catalog-web` — ahora incluye, además de los requisitos ya existentes (paleta, tipografía, cabecera/pie, tarjetas, logotipo, aviso de demo, contraste, sin dependencias nuevas, cobertura de tests), los tres nuevos de este cambio.

## Qué queda pendiente

- Nada pendiente de este cambio: las 4 tareas de `tasks.md` (1.1, 1.2, 1.3, 2.1) están marcadas `- [x]` y verificadas de nuevo en esta stage.
- Riesgo residual ya señalado por QA y Seguridad, sin impacto en este cambio: no hay `vivero-api` desplegada en este entorno de demo, por lo que no se ha visto el catálogo con tarjetas reales; el footer es HTML estático independiente de esa respuesta.
- No se ha verificado en un entorno desplegado real (dev/pre/pro); se recomienda repetir el checklist manual de [[dlv-informe-tests]] («Para que lo verifiques tú») en el entorno de la PR.

## Cómo probarlo

1. `npm install` (si no está hecho) y `npm test` → debe mostrar 13/13 tests en verde, incluido `footer shows the catalogue brand text`.
2. `npm run build && npm start` (o `docker compose up`) y abrir la URL servida.
3. Bajar hasta el pie de página y comprobar, de izquierda a derecha: «Vivero · catálogo de plantas», «Demo con datos ficticios. No es un producto de Accenture.» y la versión desplegada en `#version`.
4. `openspec validate add-catalog-footer --strict` ya no aplica (el cambio está archivado); la spec viva a revisar es `openspec/specs/plant-catalog-web/spec.md`.

## Brain

Se consultó `get_related_intents` (sin intents relacionados en este space) y no hizo falta `search_space`: todo el contexto necesario (PRD, criterios, plan, implementación, QA, seguridad, revisión) ya estaba en el grafo de este mismo intent.
