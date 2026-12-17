## Skills ejecutadas

- `openspec-archive`: comprobación de tareas (todas marcadas), `openspec validate apply-accenture-look-and-feel --strict` (válido) y `openspec archive apply-accenture-look-and-feel -y`.

# Informe dlv-orchestrator · iter-1 · apply-accenture-look-and-feel (cierre)

Slug: apply-accenture-look-and-feel · Iteración: iter-1

## Resumen

- Cambio de look and feel de vivero-web: paleta, tipografía de sistema, cabecera y pie de marca, tarjetas y estados, marcador «Vivero demo» sin logotipo y aviso de demo no oficial (según [[adlc-prd]]).
- Revisión independiente (`adlc-review`): VEREDICTO OK, con 6 hallazgos no bloqueantes.
- Tests (`dlv-informe-tests`): `npm test` 12/12, cobertura de línea 100 %, VEREDICTO OK.
- Seguridad (`adlc-seguridad`): VEREDICTO OK, sin hallazgos de severidad alta, media ni baja.
- Archivo del cambio: spec viva `openspec/specs/plant-catalog-web/spec.md` con 9 requisitos añadidos; cambio movido a `openspec/changes/archive/2026-12-17-apply-accenture-look-and-feel/`.
- Decisión humana: al detectarse que la tarea 4.3 estaba marcada sin la comprobación de foco por teclado real, una persona eligió «Archivar ahora» y dejar esa comprobación pendiente para la PR.

## Tabla de criterios

| Criterio | Estado | Evidencia |
| --- | --- | --- |
| AC-01 Paleta sin variables anteriores | Cumple | `styles.css` sin `--leaf`, `--soil`, `--paper`, `--card` (`adlc-review`) |
| AC-02 Sin ficheros de fuente | Cumple | Sin `@font-face` ni `url()` (`test/brand-style.test.js`, `adlc-seguridad`) |
| AC-03 Cabecera con marca, h1 y subtítulo | Cumple | `index.html` (`adlc-review`) |
| AC-04 Pie con `#version` | Cumple | `app.js` rellena con `textContent`; `npm test` en verde |
| AC-05 Tarjeta completa | Cumple | `test/catalog.test.js` y reglas `.card`, `.price` |
| AC-06 Mensajes de carga y error legibles | Cumple | Contraste por test; capturas `recorrido-error-api.png` (`dlv-informe-tests`) |
| AC-07 Sin logotipo sin autorización | Cumple | Sin `<img>` de logotipo; `public/` sin imágenes nuevas (`adlc-seguridad`) |
| AC-08 Logotipo con alternativa | No aplica | Pendiente de autorización de marca (RF-05) |
| AC-09 Aviso de demo en el pie | Cumple | Texto en `footer` (`adlc-review`) |
| AC-10 Contraste mínimo | Cumple | Test de contraste; mutación detectada (1.92:1) (`dlv-informe-tests`) |
| AC-11 Foco visible | Cumple por código | Regla `:focus-visible`; Tab real NO probado |
| AC-12 Tests existentes sin cambios | Cumple | `git diff 0d9e36d HEAD` vacío en `test/catalog.test.js` y `test/serve.test.js` |
| AC-13 Sin dependencias nuevas | Cumple | `package.json` y `package-lock.json` sin cambios |
| AC-14 Cobertura ≥ 80 % | Cumple | 100 % de línea (47/47), `reports/iter-1/coverage/lcov.info` |

## Qué queda pendiente

1. Tarea 4.3: el foco por teclado con Tab real no se ha comprobado; sigue marcada [x] en `tasks.md`. Una persona debe verificarlo antes o durante la PR.
2. Logotipo oficial (RF-05, AC-08): no publicado; requiere autorización de la persona responsable de marca.
3. Hallazgos de la revisión no corregidos en esta stage: numeración de ids mezclada (RF/RNF de la proposal frente a REQ-01…09 del delta); la proposal indica `plant-catalog-web` como capability modificada, pero el delta usa `ADDED` (el archivo lo ha fusionado como 9 requisitos añadidos, sin tocar los dos existentes); y la versión mostrada en el pie varía entre informes.
4. API real no probada; otros navegadores y móviles no probados.

## Cómo probarlo

1. `npm test` → `pass 12`, `fail 0`, y `reports/lcov.info` ≥ 80 %.
2. `npm run build && npm start` (con `API_UPSTREAM` apuntando a la API) y abrir `http://localhost:8080`: marcador «Vivero demo», tarjetas, aviso de demo en el pie.
3. Pulsar Tab: el foco debe verse con contorno morado (pendiente de comprobación humana).
4. Parar la API y recargar: debe verse el mensaje de error.

## Brain

El space de este intent no tiene repositorios cargados ni otros intents relacionados; no se usó contexto de Brain.

ESTADO: ok
