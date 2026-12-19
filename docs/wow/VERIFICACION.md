# Pruebas de la portada

Lighthouse móvil 13.9.0 sobre Next en producción local. Tres navegaciones por versión con Chromium nuevo. LCP y CLS se miden al cargar la portada. INP se mide en un tramo interactivo separado de cada pasada al abrir y cerrar el menú, agregar Paneles solares y abrir y cerrar la lista. Es una medición de laboratorio. Objetivos de mediana de LCP < 2500 ms, CLS < 0,05 e INP < 200 ms.

| Versión y pasada | LCP (ms) | CLS | INP (ms) | Accesibilidad /100 |
|---|---:|---:|---:|---:|
| PR 9 · 1 | 2058 | 0.0000 | 124 | 100 |
| PR 9 · 2 | 2124 | 0.0000 | 149 | 100 |
| PR 9 · 3 | 2121 | 0.0000 | 145 | 100 |
| **PR 9 · mediana** | 2121 | 0.0000 | 145 | 100 |
| Rediseño · 1 | 2195 | 0.0000 | 152 | 100 |
| Rediseño · 2 | 2191 | 0.0000 | 150 | 100 |
| Rediseño · 3 | 2197 | 0.0000 | 122 | 100 |
| **Rediseño · mediana** | 2195 | 0.0000 | 150 | 100 |

Pasaron 48 pruebas de Node y la compilación de producción. Chromium completó los diez recorridos de ancho y preferencia de movimiento. Se verificaron ancho de documento, alineación de las ocho conexiones, luces del SVG, formulario de WhatsApp, bloqueo y cierre de modales, cantidad de la lista y navegación al catálogo.

1. Con Node 24 y las dependencias instaladas, ejecutar `npm test`, `npm run build` y `npm start`. Abrir la raíz.
2. Desplazarse lentamente hasta el catálogo. Comprobar el destello, los terminales del circuito y el acceso a cada categoría con teclado, ratón o pantalla táctil.
3. En destacados, sumar Paneles solares. Abrir la lista, subir la cantidad a dos, comprobar retiro y envío y cerrar con Escape. A 320 px se puede desplazar el panel completo.
4. Avanzar hasta encender las tres ventanas. Abrir Cotizar sistema solar, revisar el formulario y cerrarlo sin enviar datos. Probar también Cómo funciona y volver. Seguir hasta el botón de WhatsApp del pie.
5. Activar movimiento reducido. La fachada, el circuito y las luces quedan encendidos sin fijación. Probar a 320, 390, 768, 1024 y 1440 px.
