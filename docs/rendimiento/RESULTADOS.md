# WASI · 22 diciembre 2026

Base 2bfa3ad, producción local Next 16.5.1. Chromium headless con SwiftShader, sin GPU física. Playwright, caché de navegador nueva, red local. Pasos de 100 px en notebook y 125 px en móvil, pausa mínima de 90 ms, capturas cada cinco pasos. PerformanceObserver sin entradas con interacción reciente. Una pasada por configuración. La suma de desplazamientos es una cota superior del CLS por ventanas.

En 1366 × 650, #inm-card cambió de lado a 3000 y 3400 px con valores 0,22579 y 0,23641. Otro desplazamiento inicial de 0,00065 afectó al texto. En una página aislada con el CSS real, una ficha de prueba de 198 px de alto y la clase left alternada dos veces, la suma fue 0,41194 (x de 951 a 75 y vuelta). El cambio de anclas left/right recalcula la posición mientras está visible.

## Resultado

La ficha conserva el ancla derecha y usa translate respecto al ancho del escenario. No se anima la traslación horizontal. Se mantiene la entrada vertical con transform. En las capturas de 3100 y 3500 px se conservan ambos lados y los productos. El archivo de capturas entregado aparte contiene dos secuencias de imágenes por ancho y dos montajes MP4. No son grabaciones en tiempo real.

| Medición local | Base | Cambio |
|---|---:|---:|
| Suma de saltos 1366 × 650 | 0,46285 | 0,00065 |
| Saltos de ficha en notebook | 2 | 0 |
| Suma de saltos 390 × 844 CPU ×4 | 0,00007 | 0,00119 |
| LCP notebook (ms) | 600 | 680 |
| LCP móvil (ms) | 936 | 736 |
| JS móvil inicial / final (bytes) | 494406 / 544748 | 491153 / 541495 |
| JS notebook inicial / final (bytes) | 491153 / 541495 | 491153 / 541495 |
| Fuentes inicial / final (bytes) | 116120 / 206224 | 116120 / 206224 |

Repetición móvil con el cambio: LCP 500 ms, suma 0,00037, JS igual a la base. El pequeño desplazamiento es de carga inicial. No se demuestra ahorro ni mejora de LCP. Se sumó encodedBodySize por extensión de recurso. El filtro de imágenes no recogió todas las capas, por lo que no se valida el presupuesto de imágenes ni el total. Se precarga Jakarta. Archivo, Inter y JetBrains Mono tienen preload desactivado.

## Lighthouse móvil después del cambio

Tres ejecuciones locales con simulación móvil, Chrome headless sin GPU y otras pruebas concurrentes. LCP 1103, 1091 y 1114 ms. TBT 65527, 39784 y 66552 ms. CLS de carga 0 y accesibilidad 100 en las tres. Medianas 1103 ms y 65527 ms. TBT muy por encima de la meta. Repetir en equipo dedicado antes de atribuirlo a la aplicación. Lighthouse no midió el recorrido.

## Reproducción

Ejecutar npm ci, npm test, npm run build y npm start. En otro terminal con Playwright Python y Chromium de desarrollo instalados, ejecutar python scripts/recorrido.py. WASI_URL y CHROME_PATH permiten indicar otro servidor y ejecutable. El test suma todos los desplazamientos, un criterio más estricto que CLS por ventanas. Verifica la visibilidad de la foto y la esquina en puntos de control, sin garantizar todos los cuadros de la transición.

## Alcance y pendientes

Pasaron npm test (65 pruebas), npm run build y scripts/recorrido.py (ambos anchos, lados observados y suma de 0,00065 y 0,00007). En Chromium sin WebGL y en Firefox se probó la carga inicial con movimiento reducido y localStorage bloqueado en 360×740, 390×844, 768×1024, 1366×650, 1440×900 y 1920×1080. Sin desbordamiento horizontal ni excepciones observadas. En 390 se giró y volvió al formato vertical y se abrió catálogo, energía solar y herramientas con HTTP 200. Esto no valida las interacciones.

- Revisar en GPU física la memoria durante diez vueltas y rotaciones. En portada falta el manejador de restauración que sí tienen las lámparas. Ninguna limpieza final elimina explícitamente todos los recursos. No se confirmó una fuga.
- Pendientes AVIF, imágenes del local y tamaños, coste de will-change y mezcla solar. SolarSequence sí se importa en energía solar. No se borraron componentes.
- Pendientes INP, 4G lenta, fluidez, recarga intermedia, Atrás, ficha de producto, menú, buscador, pedido y paso previo a WhatsApp. Revisar fotograma a fotograma cable, foco, paneles, rayo y fundidos al invertir el desplazamiento y durante carga lenta.
- WebKit con las mismas condiciones de movimiento y almacenamiento mostró errores de control de acceso en solicitudes RSC de servicios, nosotros, marcas y contacto durante la navegación hacia herramientas a 390 px. La página respondió 200. Falta aislar si la navegación canceló las precargas.
