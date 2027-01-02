Slug: fix-serve-sonar-vulnerabilities

Iteración: iter-5

# Tasks

## 1. Barreras en src/serve.js (dlv-frontend-engineer)

- [x] 1.1 Confinar el reenvío `/api/*` al upstream: construir `const target = new URL(pathname + search, apiUpstream)` y hacer `fetch(target)` solo si `target.origin === new URL(apiUpstream).origin`; si no, responder 404 `not found` con `text()` (RF-01, RNF-01, RNF-02)
  - Verificación: `npm test` en verde; el caso existente «serves the site and forwards the API» sigue pasando sin editarse (AC-01, AC-06); revisión del diff de `src/serve.js`
- [x] 1.2 Confinar los estáticos a `root`: `const rootAbs = resolve(root)`, `const file = resolve(rootAbs, '.' + (pathname === '/' ? '/index.html' : pathname))` y exigir `file.startsWith(rootAbs + sep)` antes de `existsSync`/`createReadStream`; si no, 404 (RF-02, RNF-01, RNF-02)
  - Verificación: `npm test` en verde; `GET /` sigue devolviendo `index.html` con «Vivero» (AC-03) y `/nope` 404 (AC-06); sin imports nuevos fuera de `node:*`

## 2. Tests de regresión de seguridad (dlv-qa-engineer)

- [x] 2.1 Añadir en `test/serve.test.js` un caso nuevo con peticiones HTTP crudas (`node:net` o `http.request` con `path` literal) a `/..%2fpackage.json`, `/../package.json` y `/%2e%2e/package.json` que espere 404 y que el cuerpo no contenga el de `package.json` (RF-02, RF-03)
  - Verificación: `npm test` (AC-04); el caso falla en una copia temporal que decodifica la ruta y no tiene la barrera de 1.2 (AC-11). Quitar solo la barrera no lo hace fallar: `new URL` normaliza antes
- [x] 2.2 Añadir en `test/serve.test.js` un caso nuevo cuyo upstream de prueba registre las URLs recibidas y que pida `//evil.example/api/x` y `/api/..%2f..%2fx` por HTTP crudo: solo el upstream configurado recibe peticiones, o se responde 404 (RF-01, RF-03)
  - Verificación: `npm test` (AC-02); el caso falla en una copia temporal que reenvía `req.url` sin la comprobación de origin (AC-11). Quitar solo la comprobación no lo hace fallar
- [x] 2.3 Comprobar que el diff de `test/serve.test.js` solo añade líneas y que la cobertura de línea de `src/serve.js` es ≥ 80 % (RNF-01, RNF-02)
  - Verificación: `git diff -- test/serve.test.js` sin líneas eliminadas (AC-06) y `reports/lcov.info` registro `SF:src/serve.js` con LH/LF ≥ 0,80 (AC-09); informe en `reports/iter-5/dlv-qa-engineer.md`

## 3. Revisión de seguridad (dlv-security-engineer)

- [x] 3.1 Revisar el diff de `src/serve.js` contra jssecurity:S5144 y jssecurity:S2083 y confirmar que las barreras cubren los flujos de las líneas 16 y 26 (RF-01, RF-02)
  - Verificación: informe `reports/iter-5/dlv-security-engineer.md` con el veredicto; el cierre en SonarCloud (AC-10) lo confirma una persona en el análisis de CI

## 4. Verificación de integración (dlv-reviewer)

- [ ] 4.1 Ejecutar `npm test` completo: `test/serve.test.js`, `test/catalog.test.js` y `test/brand-style.test.js` en verde, casos nuevos registrados en `reports/junit.xml` (RF-03, RNF-01)
  - Verificación: salida de `npm test` pegada en `reports/iter-5/dlv-reviewer.md` (AC-05, AC-07)
- [ ] 4.2 Revisar el alcance: solo cambian `src/serve.js`, `test/serve.test.js`, `openspec/` y `reports/`; `package.json` y `package-lock.json` intactos (RNF-02)
  - Verificación: `git diff --stat` de la rama del intent frente a `main` (AC-08)

## Workflow follow-up

- Confirmar en el análisis de SonarCloud de CI que S5144 y S2083 ya no están abiertas (AC-10, persona).
- Archivar el cambio en `openspec/specs/` antes de la pull request.
