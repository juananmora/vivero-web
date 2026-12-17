# Proposal: Aplicar el look and feel de Accenture a vivero-web

Slug: apply-accenture-look-and-feel

## Why

vivero-web es el front demo del catálogo de plantas y hoy usa una paleta y una tipografía propias. El intent pide que toda la aplicación adopte el look and feel de la identidad pública de www.accenture.com, para que la demo se perciba como producto de la misma familia visual. Se hace ahora porque la solicitud ya está confirmada por la persona (alcance total, replicar la web pública e incluir el logotipo) y no hay cambios funcionales pendientes que lo bloqueen.

Referencia: [[adlc-solicitud]].

## What Changes

- **RF-01** Paleta: sustituir los colores de `public/styles.css` por la paleta de la web pública de Accenture (fondo blanco, texto negro/gris oscuro, púrpura de acento para enlaces, botones y foco).
- **RF-02** Tipografía: usar una pila de fuentes de sistema sans-serif para el cuerpo y los títulos. No se incluyen ficheros de fuente propietarios de Accenture.
- **RF-03** Cabecera y pie: rediseñar `header` y `footer` al estilo de la web pública (barra superior de marca con logotipo, título y subtítulo, pie con datos de la demo).
- **RF-04** Componentes: tarjetas de planta, estado de carga/error y elementos de precio con el mismo lenguaje visual (bordes, radios, espaciado y estados de foco).
- **RF-05** Logotipo: incluir el logotipo oficial de Accenture como recurso local en `public/`. Mientras no esté confirmada la autorización de uso de marca, se usa un marcador neutro (texto «Vivero demo» sin logotipo) y el cambio no se publica.
- **RF-06** Aclaración de demo: el pie indica que es una demo con datos ficticios y que no es un producto de Accenture.
- **RNF-01** Accesibilidad: contraste mínimo WCAG AA (4.5:1 para texto normal) y foco visible en enlaces y controles.
- **RNF-02** Sin dependencias de runtime nuevas; cambios limitados a `public/` (HTML/CSS) y, si hace falta, a `src/` para clases de presentación.
- **RNF-03** Sin cambios funcionales: el contrato con `GET /api/plants`, los mensajes de estado y la estructura de rutas se mantienen.
- **RNF-04** Los cambios de comportamiento de presentación (si los hay en `src/`) llevan tests unitarios con cobertura de línea ≥ 80 %.

**BREAKING**: ninguno para la API ni para los consumidores; el aspecto visual cambia por completo.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `plant-catalog-web`: el requisito de presentación del catálogo (tarjetas, cabecera y pie) cambia de aspecto; los requisitos funcionales *Show the catalogue* y *Tell when it cannot load* no cambian de comportamiento.

## Impact

- **Código**: `public/index.html`, `public/styles.css` y, si aplica, `src/app.js` y `src/catalog.js` (solo clases y textos de presentación).
- **Activos**: nuevo fichero de logotipo en `public/` (pendiente de autorización de marca).
- **APIs y datos**: ninguno. `vivero-api` no cambia.
- **Dependencias**: ninguna nueva.
- **Sistemas y usuarios**: visitantes de la demo; pipelines de `scripts/deploy.sh` y `scripts/smoke-test.sh` sin cambios.
- **Riesgos**: uso del logotipo y de la identidad de Accenture requiere confirmación de la persona responsable de marca antes de publicar; la demo debe quedar claramente identificada como no oficial.

## Requirements

```yaml
requirements:
  - id: RF-01
    title: 'Paleta de la web pública de Accenture'
    category: functional
    priority: must-have
    description: 'La aplicación usa la paleta de colores de www.accenture.com (fondo blanco, texto oscuro, púrpura de acento) en lugar de la paleta actual.'
    acceptance_criteria:
      - 'Ningún color de public/styles.css conserva los valores de la paleta anterior (--leaf, --soil, --paper, --card)'
      - 'Los enlaces, botones y estados de foco usan el color de acento púrpura'
  - id: RF-02
    title: 'Tipografía de marca con pila de sistema'
    category: functional
    priority: must-have
    description: 'Cuerpo y títulos usan una pila de fuentes sans-serif del sistema, sin ficheros de fuente propietarios.'
    acceptance_criteria:
      - 'public/styles.css no referencia ficheros de fuente (@font-face o url() de fuentes)'
      - 'Los títulos y el cuerpo usan la misma familia sans-serif'
  - id: RF-03
    title: 'Cabecera y pie al estilo Accenture'
    category: functional
    priority: must-have
    description: 'La cabecera muestra la marca, el título y el subtítulo; el pie muestra la versión y el aviso de demo.'
    acceptance_criteria:
      - 'La cabecera contiene el área de marca, el h1 Vivero y el subtítulo existente'
      - 'El pie conserva el elemento #version con la versión y el entorno'
  - id: RF-04
    title: 'Tarjetas y estados con el lenguaje visual de marca'
    category: functional
    priority: must-have
    description: 'Las tarjetas de planta, el mensaje de estado y el precio aplican bordes, radios, espaciado y colores de la nueva paleta.'
    acceptance_criteria:
      - 'Cada tarjeta muestra nombre, especie, luz, riego y precio con el nuevo estilo'
      - 'Los mensajes de carga y error son visibles y legibles con el nuevo estilo'
  - id: RF-05
    title: 'Logotipo oficial solo con autorización de marca'
    category: constraint
    priority: must-have
    description: 'El logotipo oficial de Accenture se incluye como recurso local solo cuando la persona responsable de marca lo autoriza; hasta entonces se usa un marcador neutro.'
    acceptance_criteria:
      - 'Sin autorización confirmada, la cabecera muestra el marcador neutro y no el logotipo'
      - 'Con autorización, el logotipo se sirve desde public/ con texto alternativo'
  - id: RF-06
    title: 'Aviso de demo no oficial'
    category: functional
    priority: must-have
    description: 'El pie indica que es una demo con datos ficticios y que no es un producto de Accenture.'
    acceptance_criteria:
      - 'El texto de aviso aparece en el pie de todas las vistas'
  - id: RNF-01
    title: 'Contraste y foco accesibles'
    category: non-functional
    priority: must-have
    description: 'Los textos y controles cumplen contraste WCAG AA y muestran foco visible.'
    acceptance_criteria:
      - 'Contraste mínimo 4.5:1 para texto normal y 3:1 para texto grande y componentes'
      - 'Enlaces y controles enfocables muestran un indicador de foco visible'
  - id: RNF-02
    title: 'Sin dependencias de runtime nuevas'
    category: constraint
    priority: must-have
    description: 'El cambio no añade dependencias de runtime ni frameworks de CSS.'
    acceptance_criteria:
      - 'package.json no añade dependencias'
  - id: RNF-03
    title: 'Sin cambios funcionales'
    category: non-functional
    priority: must-have
    description: 'El contrato con GET /api/plants, los mensajes de estado y las rutas se mantienen.'
    acceptance_criteria:
      - 'Los tests existentes de catálogo y servidor pasan sin cambios de comportamiento'
  - id: RNF-04
    title: 'Tests y cobertura'
    category: non-functional
    priority: must-have
    description: 'Cualquier cambio de comportamiento en src/ lleva tests unitarios con cobertura de línea de al menos 80 %.'
    acceptance_criteria:
      - 'npm test genera reports/lcov.info con cobertura de línea ≥ 80 %'
```

## Trazabilidad y pendientes

- Issue de trazabilidad: la abre el motor con esta spec en juananmora/vivero-web.
- Brain: no hay repositorios cargados en el space ni otros intents relacionados; no se usa contexto adicional.
- Pendiente antes de publicar: confirmación de uso del logotipo oficial (RF-05).
