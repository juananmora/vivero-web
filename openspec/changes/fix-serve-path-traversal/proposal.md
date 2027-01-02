# Proposal: Cerrar jssecurity:S2083 (Path Traversal) en src/serve.js:31

Slug: fix-serve-path-traversal

## Why

SonarCloud (proyecto `juananmora_vivero-web`, rama `main`) sigue marcando la vulnerabilidad BLOCKER `jssecurity:S2083` en `src/serve.js:31` (`createReadStream(file)`), aunque el cambio archivado `fix-serve-sonar-vulnerabilities` ya confina los estáticos a `root`: el analizador de taint no reconoce la barrera actual (l.29) como saneador. La BLOCKER bloquea la quality gate, así que hay que cerrarla ya, con el cambio mínimo y sin cambiar el comportamiento.

## What Changes

- **RF-01 Saneo reconocible antes de abrir el fichero**: `src/serve.js` SHALL comprobar que la ruta resuelta queda dentro de la ruta absoluta de `root` con una forma que el analizador reconozca como saneador (p. ej. `path.relative(rootAbs, file)` sin `..` ni ruta absoluta, o servir solo ficheros conocidos de `root`), justo antes de `existsSync`/`createReadStream`; si no, responde 404 `not found` sin leer el fichero.
- **RF-02 Los tests de traversal siguen protegiendo**: los casos existentes de `test/serve.test.js` (`/..%2fpackage.json`, `/../package.json`, `/%2e%2e/package.json`, `/..%5cpackage.json` → 404, y `/index.html/` → 404) SHALL pasar sin editarse; solo se añaden casos si aportan cobertura nueva.
- **RNF-01 Sin cambio de comportamiento**: el contrato HTTP no cambia: 200 con el mismo `Content-Type` para ficheros válidos de `root`, 404 `not found` para el resto, 405 y 502 como hoy; el reenvío `/api/*` no se toca.
- **RNF-02 Cambio mínimo**: solo cambian `src/serve.js` (bloque de estáticos, l.25-31), si acaso `test/serve.test.js` (solo líneas añadidas), `openspec/` y `reports/`; sin dependencias nuevas (regla de `CLAUDE.md`) y con cobertura de línea de `src/serve.js` ≥ 80 %.
- **RNF-03 Cierre en SonarCloud**: tras el análisis de CI de la rama, `jssecurity:S2083` en `src/serve.js` SHALL dejar de figurar como abierta; lo confirma una persona (la factoría no accede a SonarCloud).

No hay cambios **BREAKING**.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `plant-catalog-web`: el comportamiento ya lo fija el requisito vivo `RF-02 Ficheros estáticos confinados a root (S2083)` y no cambia; el delta añade los criterios de aceptación de este cambio (saneo reconocible por SonarCloud, tests intactos, contrato HTTP, alcance y cierre de la incidencia). La stage de criterios retiró `skip_specs: true` de `.openspec.yaml` para poder escribir ese delta.

## Impact

- Código: `src/serve.js` (`createWeb`, rama de estáticos); posibles casos aditivos en `test/serve.test.js`.
- APIs: ninguna; mismas rutas, códigos y cabeceras.
- Dependencias y datos: ninguno.
- Operación: el cierre de la incidencia se confirma en el siguiente análisis de SonarCloud en CI. Si ese análisis fuera anterior al merge del PR #50, bastaría re-analizar; la stage de construcción debe contrastarlo antes de cambiar código.
- Fuera de alcance: S5144 (`/api/*`, ya tratado), el crash con `GET //`, symlinks y `API_UPSTREAM` con ruta base.
