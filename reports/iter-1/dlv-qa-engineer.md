## Skills ejecutadas

- Lectura de `CLAUDE.md`, `README`, `package.json` y `openspec/config.yaml` (stack: Node 22, sin dependencias de runtime, `node:test`).
- Ejecución de `npm test` con reporters JUnit y LCOV (`reports/iter-1/junit/unit.xml`, `reports/iter-1/coverage/lcov.info`).
- Mutación controlada sobre una copia en `/tmp` (no en el repo) para comprobar que el test de contraste detecta regresiones.
- Verificación en navegador con el MCP `chrome-devtools` (DOM, consola, red, trazas `performance_*`) contra un stub de API.
- Verificación de que `src/`, `test/catalog.test.js`, `test/serve.test.js`, `package.json` y `package-lock.json` no cambian respecto al commit base `0d9e36d`.

# Informe de pruebas

## Veredicto

VEREDICTO: OK
Recomiendo seguir adelante: los tests pasan, la cobertura cumple el umbral y la página renderiza con la paleta, fuentes, foco y tarjetas de marca. Quedan dos riesgos que no bloquean (ver Fallos y Qué no se ha probado): el logotipo oficial sigue pendiente de autorización de marca y la API real no se ha probado.

## Conclusiones

1. Los tests cumplen. `npm test` da 12/12 en verde con cobertura de línea del 100 % (47/47 líneas). Los tests existentes de catálogo y servidor no se han tocado. Lo demuestra la salida de la sección Evidencia y el diff contra `0d9e36d`.
2. Los tests de marca son estáticos (leen CSS y HTML). Para comprobar que de verdad detectan regresiones, cambié en una copia el color `--muted` a `#bbbbbb`: el test falla con `--muted sobre --bg da 1.92:1, mínimo 4.5:1`. Por tanto el test de contraste sí vigila lo que dice.
3. En el navegador, la página renderiza con la paleta nueva, sin logotipo en cabecera, sin `@font-face`, con variables antiguas eliminadas y con contraste entre 7.69:1 y 21:1 sobre los elementos reales. El aviso de demo y la versión aparecen en el pie. Lo muestran las capturas `reports/iter-1/capturas/recorrido-carga-ok.png` y `recorrido-error-api.png`.
4. El rendimiento no empeora. LCP 33 ms frente a 40 ms del commit base, CLS 0.00 en ambos, y 6 peticiones. El CSS pasa de 778 B a 2014 B, sin ficheros de fuente, que es el coste aceptable del cambio.
5. Queda sin demostrar el foco con teclado real: el indicador se comprobó por código (`.focus()` más `:focus-visible`), porque la página no tiene enlaces ni botones que se puedan recorrer con Tab. Riesgo bajo, pero debe verlo una persona.

## Qué se ha probado

- **Dónde:** rama del intent, build de producción en local (`npm run build`, `npm start`) con `APP_VERSION=1.0.0-iter1` y `APP_ENV=qa`, servido en `http://localhost:8080`. Error de API en `http://localhost:8081` (upstream caído). Base `0d9e36d` servida en `http://localhost:8082` para comparar.
- **Versiones:** Node v22.24.0; `node:test` (sin dependencias nuevas); API simulada con un stub local (fuera del repo, puerto 3001). No se ha usado el `vivero-api` real.
- **Criterios:** los de `adlc-criterios` (AC-01 a AC-14, REQ-01 a REQ-09), en especial AC-12 y AC-13 (sin dependencias ni cambios en `src/`). Las tareas T-1.1 a T-4.4 de `adlc-plan` y lo entregado por `adlc-frontend` (`reports/iter-1/dlv-frontend-engineer.md`).
- **Sin Playwright:** el proyecto no tiene suite e2e ni dependencias, y añadir una iría contra REQ-08/AC-13. Las comprobaciones de navegador se hicieron con el MCP `chrome-devtools`, no con un fichero e2e. Por eso no existe `junit/e2e.xml`.

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| `npm test` (node:test) | 12 tests de catálogo, servidor y marca | PASA (12/12) | Sección Evidencia; `junit/unit.xml` |
| Cobertura de línea | Umbral ≥ 80 % (T-4.1) | PASA (100 %, 47/47) | `coverage/lcov.info` |
| `test/brand-style.test.js` | 8 tests de paleta, fuentes, foco, tarjetas, contraste y marca | PASA (8/8) | Sección Evidencia |
| Mutación del contraste | Que el test de contraste detecta un color débil | DETECTA (falla con 1.92:1) | Sección Evidencia |
| Sin cambios en `src/` ni en tests existentes ni en `package.json` | AC-12 y AC-13 | PASA (diff vacío respecto a `0d9e36d`) | `git diff 0d9e36d HEAD --stat` |
| Carga de la página (8080) | Cabecera sin logotipo, sin `@font-face`, variables antiguas fuera, tarjetas con nombre/especie/luz/riego/precio | PASA | `reports/iter-1/capturas/recorrido-carga-ok.png` |
| Contraste en el DOM | Texto sobre fondo en elementos reales | PASA (7.69:1 a 21:1) | Medición con `evaluate_script` |
| Pie y versión | Aviso de demo y `#version` = "vivero-web 1.0.0-iter1 · qa" | PASA | Captura anterior |
| Foco visible | Enlace y botón de prueba con contorno de 3px `#a100ff` | PASA por código (no con Tab real) | Medición programática |
| Error de API (8081) | Mensaje de error visible con upstream caído (502) | PASA | `reports/iter-1/capturas/recorrido-error-api.png` |

## Rendimiento

| Medida | Valor (nuevo) | Antes (base `0d9e36d`) | Lectura |
| --- | --- | --- | --- |
| LCP | 33 ms (TTFB 2 ms, retraso de render 32 ms) | 40 ms | Mejor o igual. Carga muy rápida en local; no es una medida de red real. |
| CLS | 0.00 | 0.00 | Sin desplazamientos de diseño. |
| Peticiones | 6 (index, styles.css, config.js, app.js, catalog.js, /api/plants) | Igual número | Sin peticiones nuevas de fuentes ni de imágenes. |
| Peso de `index.html` | 922 B | 640 B | Sube por el marcador de marca y el aviso de demo. |
| Peso de `styles.css` | 2014 B | 778 B | Sube por la paleta, foco y estilos de tarjeta. Sin fuentes descargadas. |
| Petición más lenta | `/api/plants`, 208 B (stub local) | Igual | El tiempo depende del API real, que no se ha medido. |

Medido con `performance_start_trace` (recarga en frío) sobre `http://localhost:8080` y `http://localhost:8082`. Trazas en `/tmp` (no se guardan en el repo).

## Fallos y análisis

No hay fallos en las pruebas ejecutadas: 12/12 y 8/8 en verde. La consola y la red en la carga normal no se han revisado de forma sistemática en este informe; queda como comprobación pendiente para una persona.

Incidencias menores:
- **Foco con teclado no probado de forma real.** Gravedad baja. Causa: la página no tiene elementos enfocables salvo los de prueba. Se comprobó por código, no con Tab.
- **Test de marca estático.** Gravedad baja. Los tests leen CSS y HTML; no renderizan. Lo cubre la comprobación en navegador, pero una regresión de estilo que solo se vea en el DOM no la detectaría el test.
- **Logotipo oficial.** No se ha publicado (T-4.4 y REQ-05). Pendiente de autorización de marca. Gravedad: bloqueante para publicar el logotipo, no para este cambio.

## Qué no se ha probado

- La API real (`vivero-api`): solo se usó un stub con dos plantas fijas. El contrato real no está validado.
- Navegación con teclado real (Tab) sobre la página.
- Otros navegadores y dispositivos móviles: solo Chrome de escritorio.
- Accesibilidad completa con lectores de pantalla.
- Rendimiento en red real (todas las medidas son locales).
- Un entorno desplegado: no hay entorno efímero de release en este paso. Riesgo: el comportamiento detrás de un proxy o CDN puede variar.

Riesgo que queda al darlo por bueno: si la API real devuelve datos distintos (por ejemplo, nombres o precios más largos), las tarjetas podrían necesitar ajuste de maquetación.

## Para que lo verifiques tú

- [ ] En la raíz del repo, ejecuta `npm test`. Debe mostrar `pass 12` y `fail 0`.
- [ ] Ejecuta `npm run build` y luego `npm start` con `API_UPSTREAM` apuntando a tu API. Abre `http://localhost:8080`. Debes ver el marcador "Vivero demo" en la cabecera, sin logotipo, las tarjetas con paleta verde y crema, y el aviso de demo en el pie.
- [ ] Pulsa Tab sobre la página. Si hay enlaces o botones, el foco debe verse con un contorno morado de 3px.
- [ ] Revisa en el pie que aparece `vivero-web 1.0.0-iter1 · qa` (o la versión que hayas construido).
- [ ] Para el caso de error, para la API y recarga. Debes ver el mensaje de error y no una página en blanco.
- [ ] Confirma que no hay logotipo oficial de Accenture publicado en el repo.

## Evidencia

Comando: `node --test --experimental-test-coverage --test-coverage-exclude='test/**' --test-reporter=spec ... --test-reporter=junit ... --test-reporter=lcov ...` (equivalente a `npm test` con las rutas de iter-1). Código de salida 0.

```
ℹ tests 12
ℹ pass 12
ℹ fail 0
ℹ  catalog.js | 100.00 |   100.00 |  100.00 |
ℹ  serve.js   | 100.00 |    92.86 |  100.00 |
ℹ all files   | 100.00 |    95.45 |  100.00 |
LH=47 LF=47 line=100.00%
```

Tests de marca: `node --test test/brand-style.test.js` → `# tests 8`, `# pass 8`, `# fail 0`.

Mutación (copia en `/tmp`, no el repo): `--muted: #4d4d4d` → `#bbbbbb` → `error: '--muted sobre --bg da 1.92:1, mínimo 4.5:1'`.

Capturas: `reports/iter-1/capturas/recorrido-carga-ok.png` y `reports/iter-1/capturas/recorrido-error-api.png`.

Informes: `reports/iter-1/junit/unit.xml`, `reports/iter-1/coverage/lcov.info`. No existe `junit/e2e.xml` porque no hay suite e2e (ver Qué se ha probado).
