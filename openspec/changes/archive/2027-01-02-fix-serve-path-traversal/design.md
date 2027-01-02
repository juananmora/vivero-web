# Design

## Context

`src/serve.js` (`createWeb`) sirve `root` y reenvía `/api/*` a `apiUpstream`. En `main` siguen abiertas `jssecurity:S2083` (l.31, `createReadStream(file)`) y la alerta de CodeQL `js/request-forgery` #4 (l.18, `fetch(target)`). Las barreras actuales son comprobaciones sobre valores que siguen derivando de la entrada: `file.startsWith(rootAbs + sep)` y `target.origin !== new URL(apiUpstream).origin`. Los analizadores de taint no las reconocen, y reorganizar la comprobación del prefijo ya falló una vez. Restricciones: sin dependencias (Node ≥ 22, solo `node:*`), los tests actuales no se editan y el contrato HTTP no cambia.

## Goals / Non-Goals

**Goals:**

- La entrada del usuario no llega a la ruta que se abre ni al host al que se llama.
- El cierre de las dos alertas se comprueba en la PR antes del merge.

**Non-Goals:**

- Servir ficheros añadidos a `root` después de arrancar.
- Symlinks, el crash con `GET //` y `API_UPSTREAM` con ruta base.

## Decisions

1. **Índice de estáticos (S2083).** Al crear el servidor se recorre `root` (`readdirSync(rootAbs, { recursive: true, withFileTypes: true })`, solo ficheros) y se crea un `Map` cuya clave es `'/' + ruta relativa con '/'` y cuyo valor es la ruta absoluta. En cada petición se calcula `path` (`/` pasa a `/index.html`) y se hace `files.get(posix.normalize(path))`: `normalize` colapsa las barras repetidas, que hoy se sirven (`/.//index.html`), y conserva la barra final. Si no hay valor, se responde 404. Si lo hay, se usa el valor del mapa para `extname` y `createReadStream`. Así `/index.html/`, `/nope` y cualquier traversal dan 404 sin tocar el disco, y desaparecen `resolve`, `existsSync` por petición y la comprobación del prefijo. Si `root` no existe al arrancar, el índice queda vacío: el servidor arranca, responde 404 a los estáticos y reenvía el API, como hoy. Alternativa descartada: otra variante de `startsWith` o `path.relative` sobre la ruta pedida, que ya falló.
2. **URL del API desde la configuración (SSRF).** `const target = new URL(apiUpstream); target.pathname = pathname; target.search = search;`. El host lo fija la configuración y la petición solo aporta ruta y query. La comparación de `origin` deja de hacer falta. Alternativa descartada: mantener `new URL(pathname + search, apiUpstream)` más la comparación de `origin`, que CodeQL ya marcó.

## Risks / Trade-offs

- [Los ficheros creados en `root` tras arrancar no se sirven] → `root` es `dist/`, construido antes de `npm start`, y los tests crean el servidor con `public` ya presente. Se acepta como parte del cambio. Responsable: la persona de la gate de criterios.
- [Las claves del índice deben coincidir con las rutas que hoy se sirven (codificación, separador en Windows)] → claves con `/` y sin decodificar, igual que hoy; los casos actuales de `test/serve.test.js` lo comprueban. Responsable: dlv-frontend-engineer y dlv-qa-engineer.
- [Con `pathname =` cambia el tratamiento de la ruta base de `API_UPSTREAM`] → hoy también se descarta (la ruta absoluta sustituye a la base), así que el comportamiento es el mismo. Responsable: dlv-reviewer.
- [Un analizador sigue marcando la alerta] → AC-11 bloquea el merge; sin evidencia, la decisión de la PR lo declara (AC-12). Responsable: la persona que decide el merge.
