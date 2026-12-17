Slug: apply-accenture-look-and-feel
Iteración: iter-1

# Tasks

## 1. Paleta, tipografía y componentes (public/styles.css)

- [ ] 1.1 Sustituir las variables `--leaf`, `--soil`, `--paper` y `--card` por la paleta de marca (fondo blanco, texto negro o gris oscuro, púrpura de acento) (REQ-01)
  - Verificación: `test/brand-style.test.js` no encuentra las variables anteriores y sí define el color de acento; revisión visual en el navegador
- [ ] 1.2 Definir una pila de fuentes sans-serif del sistema para cuerpo y títulos, sin `@font-face` ni `url()` (REQ-02)
  - Verificación: `test/brand-style.test.js` no encuentra `@font-face` ni `url(` y comprueba que `body` y `h1` comparten familia
- [ ] 1.3 Aplicar bordes, radios, espaciado y colores de marca a `.card`, `.card h2`, `.card i`, `.price` y al mensaje de estado (REQ-04)
  - Verificación: `test/brand-style.test.js` comprueba las reglas `.card` y `.price`; revisión visual de tarjetas y estados de carga y error
- [ ] 1.4 Añadir `:focus-visible` con indicador visible para `a` y `button` (REQ-07)
  - Verificación: `test/brand-style.test.js` comprueba la regla `:focus-visible` para `a` y `button`

## 2. Cabecera, pie y marcador de marca (public/index.html)

- [ ] 2.1 Añadir en la cabecera un área de marca con el texto «Vivero demo» como marcador neutro, sin ninguna imagen de logotipo (REQ-05)
  - Verificación: `test/brand-style.test.js` comprueba que la cabecera no tiene `<img>` y que aparece «Vivero demo»
- [ ] 2.2 Mantener el `h1` «Vivero», el subtítulo «Plantas para cada rincón de casa» y el elemento `#version` del pie; añadir el aviso de demo con datos ficticios y que no es un producto de Accenture (REQ-03, REQ-06)
  - Verificación: `test/brand-style.test.js` parsea `public/index.html` y comprueba h1, subtítulo, `#version` y aviso dentro de `footer`; `test/catalog.test.js` sin cambios
- [ ] 2.3 Estilar cabecera y pie con la paleta de marca, sin perder el contraste (REQ-03, REQ-07)
  - Verificación: `test/brand-style.test.js` calcula el contraste de los pares de cabecera y pie

## 3. Tests de marca (test/brand-style.test.js)

- [ ] 3.1 Crear `test/brand-style.test.js` con las comprobaciones de paleta, fuentes, foco y reglas de tarjeta (REQ-01, REQ-02, REQ-04, REQ-07)
  - Verificación: `npm test` ejecuta el fichero y pasa en verde
- [ ] 3.2 Calcular la razón de contraste WCAG de los pares texto/fondo usados en la hoja de estilos: 4.5:1 para texto normal y 3:1 para texto grande y componentes, incluido el mensaje de estado (REQ-04, REQ-07)
  - Verificación: el test falla si un par baja del umbral; se prueba con un par de contraste bajo a propósito y después se revierte
- [ ] 3.3 Comprobar en el test la marca de `index.html`: marcador sin logotipo, h1, subtítulo, `#version`, aviso de demo y, si existe un fichero de logotipo en `public/`, que su `<img>` tiene `alt` no vacío (REQ-03, REQ-05, REQ-06)
  - Verificación: `npm test`

## 4. Verificación de integración

- [ ] 4.1 Ejecutar `npm test` con `test/catalog.test.js` y `test/serve.test.js` sin cambiar sus casos, y generar `reports/lcov.info` con cobertura de línea igual o superior al 80 % (REQ-08, REQ-09)
  - Verificación: salida de `npm test` pegada en el informe y revisión de `reports/lcov.info`
- [ ] 4.2 Confirmar que `package.json` no añade `dependencies` ni `devDependencies` y que `src/` no cambia (REQ-08)
  - Verificación: revisión del diff de `package.json` y de `src/`
- [ ] 4.3 Ejecutar `npm run build && npm start` y revisar en el navegador cabecera, tarjetas, estados de carga y error, foco por teclado y el `#version` del pie (REQ-03, REQ-04, REQ-07)
  - Verificación: capturas de pantalla y salida del servidor en el informe
- [ ] 4.4 Comprobar que no hay ningún fichero de logotipo oficial en `public/` ni `<img>` de logotipo en `index.html` mientras no exista autorización de marca (REQ-05)
  - Verificación: búsqueda en `public/` y revisión de `public/index.html`

## Workflow follow-up

- Confirmar con la persona responsable de marca la autorización del logotipo oficial (RF-05); hasta entonces el logotipo no se publica y el cambio no sale a producción.
- Archivar el cambio en `openspec/specs/` antes de la pull request.
- Abrir una única pull request para este cambio (una funcionalidad por PR).
