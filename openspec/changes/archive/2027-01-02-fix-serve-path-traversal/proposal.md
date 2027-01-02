# Proposal: Cerrar jssecurity:S2083 (Path Traversal) y CodeQL js/request-forgery (SSRF) en src/serve.js

Slug: fix-serve-path-traversal

## Why

En `main` siguen abiertas dos vulnerabilidades en `src/serve.js`:

- SonarCloud (proyecto `juananmora_vivero-web`): BLOCKER `jssecurity:S2083` en `src/serve.js:31` (`createReadStream(file)`).
- GitHub code scanning (CodeQL): alerta crítica `js/request-forgery` (#4) en `src/serve.js:18` (`fetch(target)`), introducida por la PR #50.

La PR #50 (cambio archivado `fix-serve-sonar-vulnerabilities`) solo añadió comprobaciones sobre valores derivados de la entrada (prefijo con `startsWith`, comparación de `origin`). Los analizadores de taint no las reconocen como barrera y nadie verificó el resultado en la PR. Un intento posterior de este intent solo reorganizó la comprobación del prefijo y tampoco cerró S2083. Este cambio usa barreras estructurales, en las que la entrada del usuario nunca forma parte de la ruta que se abre ni del host al que se llama, y exige verificar el cierre **antes del merge**.

## What Changes

- **RF-01 Estáticos servidos desde un índice de root (S2083)**: `src/serve.js` SHALL construir, leyendo `root`, un mapa «ruta pedida → fichero» y servir solo los ficheros de ese mapa. La ruta que se abre sale siempre del mapa, nunca de la petición. Una ruta que no esté en el mapa responde 404 `not found` sin tocar el sistema de ficheros. Queda descartado otra variante de `startsWith`/`relative` sobre la ruta pedida.
- **RF-02 Los tests actuales siguen pasando sin editarse**: todos los casos de `test/serve.test.js` (traversal, barra final y reenvío de rutas manipuladas) SHALL pasar sin modificar sus líneas. Solo se añaden casos si aportan cobertura nueva.
- **RF-03 URL del API construida desde apiUpstream (js/request-forgery)**: `src/serve.js` SHALL construir la URL de destino con `new URL(apiUpstream)` y asignarle solo `pathname` y `search` de la petición. Esquema, host y puerto salen siempre de la configuración, de modo que la entrada del usuario no puede cambiar el host.
- **RNF-01 Sin cambio de comportamiento**: el contrato HTTP no cambia: 200 con el mismo `Content-Type` para los ficheros de `root`, 404 `not found` para el resto, 405 y 502 como hoy, y el upstream recibe la misma ruta y query que hoy.
- **RNF-02 Cambio mínimo**: solo cambian `src/serve.js`, si acaso `test/serve.test.js` (solo líneas añadidas), `openspec/` y `reports/`. Sin dependencias nuevas (regla de `CLAUDE.md`) y con una cobertura de línea de `src/serve.js` ≥ 80 %.
- **RNF-03 Cierre verificado en la PR antes del merge**: en la PR, CodeQL SHALL terminar en verde y `js/request-forgery` no debe figurar abierta en la rama de la PR. SonarCloud no debe reportar `jssecurity:S2083` en `src/serve.js` para la PR. Si no se puede comprobar, la decisión de la PR lo dice en lugar de darlo por hecho.

No hay cambios **BREAKING**.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `plant-catalog-web`: los requisitos vivos `RF-01 Reenvío /api/* confinado al upstream configurado (S5144)` y `RF-02 Ficheros estáticos confinados a root (S2083)` no cambian de comportamiento. El delta añade los requisitos de este cambio (barreras estructurales, tests intactos, contrato HTTP, alcance y cierre verificado en la PR).

## Impact

- Código: `src/serve.js` (`createWeb`: rama `/api/*` y rama de estáticos). Posibles casos aditivos en `test/serve.test.js`.
- APIs: ninguna. Mismas rutas, códigos y cabeceras.
- Dependencias y datos: ninguno. El índice de `root` se construye al crear el servidor; `root` es el `dist/` ya construido (ver `design.md`).
- Operación: la PR debe ejecutar CodeQL y el análisis de SonarCloud de PR. Su resultado es criterio de merge.
- Fuera de alcance: el crash con `GET //`, los symlinks y `API_UPSTREAM` con ruta base (hoy ya se ignora; se mantiene así).
