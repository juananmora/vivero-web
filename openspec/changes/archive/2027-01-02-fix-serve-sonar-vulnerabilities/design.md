# Design

## Context

`src/serve.js` (`createWeb`) reenvía `/api/*` con `fetch(`${apiUpstream}${pathname}${search}`)` y sirve estáticos con `join(root, normalize(pathname))` y la comprobación `file.startsWith(`${normalize(root)}/`)`. SonarCloud marca los dos flujos como vulnerables (S5144 en la línea 16 y S2083 en la línea 26) porque la entrada del usuario llega sin una barrera que el análisis reconozca.

Una prueba local sobre el código actual (stage dlv-criterios, peticiones HTTP crudas) dio este resultado: `/..%2fpackage.json`, `/../package.json`, `/%2e%2e/package.json` y `/..%5cpackage.json` → 404; `//evil.example/api/x` y `/api/..%2f..%2fx` → llegan solo al upstream configurado. El analizador de URL ya normaliza `..` y la comprobación del prefijo existe, así que hoy no hay explotación práctica. La corrección hace explícita la barrera y la refuerza; no cambia el comportamiento.

## Goals / Non-Goals

**Goals:**

- Cerrar S5144 y S2083 con una barrera clara en `src/serve.js`.
- Mantener el contrato HTTP y los tests existentes.

**Non-Goals:**

- Listas de rutas permitidas, cabeceras nuevas o cambios en `main.js`, `compose.yaml` o el despliegue.

## Decisions

- **Estáticos**: resolver con `resolve(root, '.' + pathname)` contra `resolve(root)` y exigir el prefijo `rootAbs + sep` (o la igualdad) antes de `existsSync`/`createReadStream`. Se descarta mantener solo `normalize` con `startsWith` sin `sep` por ser lo que marca Sonar y por la ambigüedad con directorios hermanos (`public2/`).
- **Reenvío**: `const target = new URL(pathname + search, apiUpstream)` y `fetch` solo si `target.origin === new URL(apiUpstream).origin`; si no, 404 con la respuesta `not found` existente. Se descarta una lista de rutas de la API porque acopla la web con vivero-api.
- Sin dependencias nuevas (regla de `CLAUDE.md`).

## Risks / Trade-offs

- [Ninguna petición HTTP probada llega a las barreras nuevas: `new URL(req.url, …)` normaliza antes. Los tests pasan también sin ellas y no demuestran la corrección antes/después] → Los tests protegen el comportamiento observable y fallan si se pierde a la vez la normalización y la barrera (AC-11). La evidencia del cierre es el análisis de SonarCloud en CI (AC-10) y la revisión del diff. Responsable: dlv-qa-engineer lo verifica; la persona de la gate de QA acepta este alcance.
- [`new URL(pathname + search, apiUpstream)` descarta la ruta base si `apiUpstream` tiene path (p. ej. `http://api/v1`)] → Comprobado en esta stage: `API_UPSTREAM` es solo un origin (`http://localhost:3000` por defecto, `http://vivero-api:3000` en `compose.yaml`; véase también `deploy/kubernetes.yaml`). El caso existente lo cubre. Responsable: dlv-frontend-engineer mantiene este supuesto.
- [Sonar podría no reconocer la barrera y mantener la incidencia] → Se confirma en el análisis de CI; si persiste, se revisa en la gate de seguridad. Responsable: dlv-security-engineer.
