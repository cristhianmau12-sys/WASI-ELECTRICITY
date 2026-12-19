# La energía llega a casa

La línea naranja sale de la fachada de WASI y acompaña la compra. Cada derivación identifica un destino real. El recorrido termina en el botón de WhatsApp del pie. La tienda se reconoce por la foto real nocturna disponible. La vista de esquina con dos letreros queda pendiente de una fotografía auténtica del dueño.

## Guion de desplazamiento

| Bloque | Celular | Computadora |
| --- | --- | --- |
| Entrada | Foto arriba, titular y dos acciones debajo. El primer gesto ilumina el letrero y lanza un pulso hacia el margen. | Texto a la izquierda y local a la derecha. Un destello recorre la franja naranja y la cámara se acerca. |
| Categorías | Dos columnas, líneas entre filas, respuesta inmediata al toque y enlace en el primer toque. | Cuatro columnas. Las derivaciones llegan a cada tarjeta. Inclinación leve con ratón y foco de teclado bien visible. |
| Destacados | La línea acompaña el bento vertical. Al agregar, el botón confirma con un check y cambia la cantidad de la lista. | El panel solar ocupa dos filas y los focos se iluminan al pasar el puntero. |
| Casa | Texto breve, gráfico ancho con un tramo de fijación corto si cabe en pantalla. El sol carga el panel, se ilumina el inversor y luego cada habitación. | Texto y escena en paralelo, pausa vertical corta, ventanas sucesivas. Cotización solar directa y enlace informativo. |
| Compra | Pasos en vertical y acceso a la lista. | Pasos en una fila, sin fijación. |
| Servicios y contacto | El hilo sigue el margen de las tarjetas y gira hacia WhatsApp. | Grilla compacta y conexión final al botón. |

## Movimiento y acceso

El hilo usa la posición del scroll nativo. El pulso y los reflejos cambian solo de posición, escala y opacidad. Los controles responden en 150–220 ms. El magnetismo se limita a punteros finos en escritorio. El cambio de ruta usa ViewTransition en el contenido público. Con movimiento reducido se elimina la fijación y se ven el local, los cables y las habitaciones encendidos. El contenido comercial se sirve en HTML. No se ocultan las tarjetas mientras se carga JavaScript.

El contador de categorías sale del catálogo. La cantidad de la lista corresponde al pedido local. La escena solar es una explicación visual, sin cifras de potencia ni indicaciones de instalación.

## Presupuesto y aceptación

Mediana de tres navegaciones de Lighthouse móvil en compilación de producción local. LCP inferior a 2500 ms, CLS inferior a 0,05 e INP inferior a 200 ms. Para INP se registra aparte un tramo interactivo con menú, producto y lista. La prueba de laboratorio requiere validación posterior en dispositivos reales. Sin nuevas dependencias. Solo se precarga la foto de fachada. GSAP y ScrollTrigger se importan de forma diferida.

Probar a 320, 390, 768, 1024 y 1440 px con movimiento normal y reducido. Verificar foco, contraste, controles táctiles de 44 px, navegación, lista y datos de WhatsApp sin enviar mensajes reales.
