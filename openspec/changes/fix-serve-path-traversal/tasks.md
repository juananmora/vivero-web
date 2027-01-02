Slug: fix-serve-path-traversal

Iteración: iter-6

# Tasks

## 1. Barreras estructurales en src/serve.js (dlv-frontend-engineer)

- [x] 1.1 Servir los estáticos desde un índice de `root`: al crear el servidor, recorrer `resolve(root)` con `readdirSync(..., { recursive: true, withFileTypes: true })` (solo ficheros) y crear un `Map` de `'/' + ruta relativa con '/'` a la ruta absoluta; en cada petición, `files.get(path)` (`/` → `/index.html`); sin valor → 404 `not found`; con valor → `extname` y `createReadStream` sobre el valor del mapa. Quitar `existsSync`, el `resolve` por petición y la comprobación de prefijo (RF-01, RNF-01, RNF-02)
  - Verificación: `npm test` en verde con los casos existentes «serves the site and forwards the API», «does not serve files outside root» y «does not serve a file requested with a trailing slash» sin editar (AC-01, AC-02, AC-04); revisión del diff: la ruta de `createReadStream` sale de `files.get(...)` (AC-03); solo imports `node:*`
- [x] 1.2 Construir la URL del API desde la configuración: `const target = new URL(apiUpstream); target.pathname = pathname; target.search = search;` y `fetch(target)`; eliminar la comparación de `origin` (RF-03, RNF-01, RNF-02)
  - Verificación: `npm test` en verde con «serves the site and forwards the API» y «forwards manipulated paths only to the configured API» sin editar (AC-06, AC-07); revisión del diff de `src/serve.js`

## 2. Tests y cobertura (dlv-qa-engineer)

- [ ] 2.1 Ejecutar la suite completa y comprobar que los casos actuales de `test/serve.test.js` pasan sin modificar sus líneas; añadir un caso solo si aporta cobertura nueva (p. ej. `/..%5cpackage.json` por HTTP crudo, si no está ya cubierto) (RF-02, RNF-01)
  - Verificación: `npm test` y `reports/junit.xml` con todos los casos en verde, incluidos 404 en `/nope`, 405 en `POST` y 502 sin API (AC-04, AC-08); `git diff main -- test/serve.test.js` solo con líneas `+` o vacío (AC-05)
- [ ] 2.2 Comprobar la cobertura de línea de `src/serve.js` (RNF-02)
  - Verificación: bloque `SF:src/serve.js` de `reports/lcov.info` con `LH/LF` ≥ 0,80 (AC-10); informe en `reports/iter-6/dlv-qa-engineer.md`

## 3. Revisión de seguridad (dlv-security-engineer)

- [ ] 3.1 Revisar el diff de `src/serve.js` contra `jssecurity:S2083` y CodeQL `js/request-forgery`: la entrada del usuario no forma parte de la ruta abierta ni del host llamado (RF-01, RF-03)
  - Verificación: informe `reports/iter-6/dlv-security-engineer.md` con el veredicto y el flujo de taint revisado de las líneas de `fetch` y `createReadStream` (AC-03, AC-07)

## 4. Verificación de integración (dlv-reviewer)

- [ ] 4.1 Ejecutar `npm test` completo y revisar el alcance del diff frente a `main` (RF-01, RF-02, RF-03, RNF-01, RNF-02)
  - Verificación: salida de `npm test` pegada en `reports/iter-6/dlv-reviewer.md` (AC-08); `git diff --stat main` solo con `src/serve.js`, `test/serve.test.js`, `openspec/` y `reports/`, sin cambios en `package.json` ni `package-lock.json` (AC-09)
- [ ] 4.2 Verificar en la PR, antes del merge, el cierre de las alertas: CodeQL en verde sin `js/request-forgery` abierta en la rama y SonarCloud sin `jssecurity:S2083` en `src/serve.js` para la PR; si no se puede consultar, declararlo no verificado en la decisión de la PR (RNF-03)
  - Verificación: checks de la PR, alertas de code scanning filtradas por la rama y análisis de PR de SonarCloud (`juananmora_vivero-web`) citados en la decisión de la PR (AC-11, AC-12)

## Workflow follow-up

- Archivar el cambio en `openspec/specs/` antes de la pull request.
- La persona que decide el merge confirma AC-11 con la evidencia de la tarea 4.2.
