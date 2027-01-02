# Proposal: Corregir las vulnerabilidades SSRF y Path Traversal de src/serve.js

Slug: fix-serve-sonar-vulnerabilities

## Why

SonarCloud (proyecto `juananmora_vivero-web`, rama `main`) reporta dos vulnerabilidades nuevas en `src/serve.js`: SSRF en el reenvío de `/api/*` (jssecurity:S5144, MAJOR, línea 16) y Path Traversal al servir ficheros estáticos (jssecurity:S2083, BLOCKER, línea 26). La BLOCKER impide pasar la quality gate; hay que corregirlas ya, con el cambio mínimo y sin cambiar el comportamiento.

## What Changes

- **RF-01 Reenvío `/api/*` confinado al upstream (S5144)**: el servidor SHALL construir la URL del upstream a partir de `apiUpstream` (p. ej. `new URL(pathname + search, apiUpstream)`) y solo hacer `fetch` si su `origin` coincide con el de `apiUpstream`; si no, responde sin contactar con otro host (404, respuesta ya existente).
- **RF-02 Ficheros estáticos confinados a `root` (S2083)**: el servidor SHALL resolver la ruta pedida contra la ruta absoluta de `root` (`resolve`) y comprobar que queda dentro de ella (prefijo con `sep`) antes de `existsSync`/`createReadStream`; si no, responde 404.
- **RF-03 Tests de regresión de seguridad**: `test/serve.test.js` SHALL añadir casos nuevos que prueben que un intento de traversal (p. ej. `/..%2fpackage.json`) responde 404 y que el reenvío llega siempre al upstream configurado. Fallan si se pierde ese confinamiento observable; no al quitar solo una barrera, porque `new URL` normaliza antes y ninguna petición probada llega a ella (ajustado en dlv-qa).
- **RNF-01 Sin cambio de comportamiento**: los casos existentes de `test/serve.test.js` (servir `/`, reenviar `/api/plants?x=1` con la misma ruta y query, 404, 405, 502) SHALL seguir pasando sin modificarse; el contrato HTTP no cambia.
- **RNF-02 Cambio mínimo**: solo cambian `src/serve.js` y `test/serve.test.js`; sin dependencias nuevas (regla de `CLAUDE.md`) y con cobertura de línea ≥ 80 % en `src/serve.js`.

No hay cambios **BREAKING**.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `plant-catalog-web`: se añaden los requisitos RF-01, RF-02, RF-03, RNF-01 y RNF-02 sobre cómo el servidor web reenvía `/api/*` y sirve ficheros estáticos de forma segura. Ningún requisito existente cambia.

## Impact

- Código: `src/serve.js` (función `createWeb`); tests en `test/serve.test.js`.
- APIs: ninguna; mismas rutas, códigos y cabeceras.
- Dependencias y datos: ninguno.
- Operación: el cierre de las incidencias en SonarCloud se confirma en el siguiente análisis de CI (la factoría no tiene acceso a SonarCloud).
