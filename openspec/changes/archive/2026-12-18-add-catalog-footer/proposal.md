# Proposal: Pie de página del catálogo

Slug: add-catalog-footer

## Why

La página de catálogo (`public/index.html`) ya tiene un `<footer>` con el aviso legal y la versión, pero no identifica la página con un texto de marca propio. Se pide añadir el texto «Vivero · catálogo de plantas» en ese pie, de forma mínima y cubierta por test, sin tocar nada más.

## What Changes

- **RF-01**: El pie de página de `public/index.html` muestra el texto literal «Vivero · catálogo de plantas», además del contenido ya existente (aviso de demo y versión).
- **RF-02**: Un test automatizado (`node:test`, junto a los existentes en `test/`) verifica que el pie de `public/index.html` contiene ese texto.
- **RNF-01**: Cambio mínimo: no se modifican otros componentes, estilos, rutas ni se añaden dependencias nuevas; no se altera el comportamiento de `#version` ni del aviso legal ya probados por `test/brand-style.test.js` y `test/serve.test.js`.

## Capabilities

### New Capabilities

(ninguna)

### Modified Capabilities

- `plant-catalog-web`: añade un requisito de contenido del pie de página (texto «Vivero · catálogo de plantas»), sin cambiar los requisitos existentes de carga, error, marca o versión.

## Impact

- Código: `public/index.html` (añadir un elemento de texto dentro del `<footer>` existente).
- Tests: nuevo caso en `test/` (o ampliación de uno existente) que lea `public/index.html` y compruebe el texto del pie, siguiendo el patrón de `test/brand-style.test.js`.
- Sin impacto en API, datos, dependencias ni en otros módulos del repositorio `vivero-web` (consume [[adlc-solicitud]] como entendimiento previo de la solicitud).
- Sin impacto en despliegue (`compose.yaml`, `scripts/`) ni en `vivero-api`.
