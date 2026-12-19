# ElectroFlow · Sistema de diseño

El propietario abre Hoy, elige una prioridad y actúa en la misma fila. El menú inferior contiene Hoy, Solicitudes, Cotizaciones, Agenda y Más. En escritorio la barra lateral deja el contenido en un máximo de dos columnas. La búsqueda global también se abre con Ctrl o ⌘ + K.

## Capas y lectura

- Inter de 14 a 16 px para controles y datos. Plus Jakarta Sans de 18 a 32 px para títulos. Códigos monoespaciados y montos con cifras tabulares.
- Escala de 4, 8, 12, 16, 20, 24 y 32 px. Radio de controles de 12 px, tarjetas de 16 px, borde de 1 px y sombra de contacto. Superficie fría paper sobre tinta ink.
- Azul casa #154A9A para selección y enlaces, wasi-deep para la acción principal, ef-ok para logros, ef-warn para atención y ef-danger para errores. Cada estado lleva texto. Tokens del panel en panel.css y vocabulario en ChipEstado.
- Un objetivo táctil mide al menos 44 px. Foco con contorno, avisos de estado y error, transiciones de 180 ms y respeto a movimiento reducido.
- Boton, Enlace, Tarjeta, Campo, TablaPanel, Vacio, Cargando y Aviso son comunes. Las filas de Filas.tsx conservan enlaces reales. La búsqueda usa una hoja inferior con foco contenido. Las acciones reversibles ofrecen Deshacer. Los borrados definitivos requieren una decisión explícita.
- Sin reintentos automáticos de escritura ante una respuesta perdida. Conservar el formulario, verificar el registro y volver a guardar. Nunca persistir los datos del cliente en almacenamiento local.
