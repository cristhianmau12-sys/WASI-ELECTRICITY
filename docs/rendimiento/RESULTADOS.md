# PR 17 · Peso del recorrido y bloqueo del inicio

22 de diciembre de 2026. Comparación con fbafab5, con encendido por scroll de 074c92c ya integrado. Las mediciones de otras versiones se conservan al final.

| Indicador | Antes | Después | Meta |
|---|---:|---:|---:|
| Recursos del recorrido móvil | 2 232 211 B | 1 471 004 B | <1 600 000 B |
| Recursos iniciales | 673 166 B | 479 371 B | −25 % |
| Imágenes y capas en todo el recorrido | 1 627 564 B | 985 501 B | |
| TBT móvil, mediana | 1890 ms | 628 y 494 ms | <200 ms |
| LCP móvil, mediana | 1069 ms | 1071 y 1076 ms | <2000 ms |
| Accesibilidad | 100 | 100 | 100 |

**El peso cumple en el escenario medido. El bloqueo sigue fuera de objetivo.** Las medianas anteriores provienen del informe de fbafab5. El control de una pasada al inicio de esta sesión dio 2539 ms de TBT. Lighthouse 13.9.1 móvil local con Chromium headless, simulación predeterminada de CPU ×4, sin GPU física. En tres corridas consecutivas con la última compilación, TBT de 628, 860 y 533 ms, LCP de 1147, 1067 y 1071 ms y CLS de carga menor de 0,001. Los índices de velocidad del equipo variaron entre 927 y 1579 en esas corridas. Las tareas largas restantes se atribuyen principalmente al documento y a los paquetes de Next y React. La segunda serie, con scripts/medir-lighthouse.mjs, dio 470, 494 y 534 ms de TBT y 1077, 1076 y 1071 ms de LCP. El script terminó con código 1 porque se superó el umbral. No se puede deducir la fluidez con GPU a partir de estas pruebas.

## Qué cambió

- Se añadieron variantes AVIF de 15 capas. Se conservaron las dimensiones, los recortes transparentes, las máscaras y la profundidad originales. El navegador puede volver a WebP al fallar la decodificación. El presupuesto no está garantizado en ese caso ni para otros anchos. La compresión tiene pérdida. Se compararon los píxeles RGB de cada capa completa con su original y se revisaron capturas a 390 y 1366 px. Los AVIF se prepararon fuera del servidor con avifenc 1.2.1, velocidad 4, calidad 48, 4:2:0 y alfa sin pérdida desde una conversión intermedia a PNG.
- En la medición intermedia, AVIF redujo el recorrido a 1 590 365 B. El worker elevó el peso a 1 598 588 B. Los enlaces secundarios de ventas y pie ahora cargan su destino al navegar. Se redujo el número de recursos descargados en la ventana principal de 95 a 60. El primer clic a otra página puede requerir una petición adicional.
- La esquina usa el mismo código de WebGL2 para OffscreenCanvas en un worker y para el respaldo en la página. La interfaz controla el desplazamiento y el botón. Se mantienen los shaders, la secuencia reversible de 1,1 pantallas y los efectos de ventas en CSS. Se descartó la prueba de separar las secciones con Suspense porque no aportó una mejora estable.
- En dos controles diagnósticos sin el módulo de portada, el TBT aún dio 587 y 409 ms. No cuentan como resultados de la web completa. No se ocultó la escena ni se retrasó la carga hasta que el usuario interactuara.

## Pruebas y reproducción

Con npm ci, npm test, npm run build y npm start. Los scripts de navegador usan Playwright Python solo en desarrollo, WASI_URL para el origen y CHROME_PATH para Chromium. La ejecución local aquí fue con Next 16.5.1 sobre 127.0.0.1 y Chromium sin aceleración física.

1. python scripts/peso.py recorre 390 × 844, DPR 2, contexto nuevo y service worker bloqueado. Suma encodedBodySize de Resource Timing del documento y sus workers, sin HTML ni cabeceras, como en el presupuesto original. Lee al inicio tras 8 s y reposo de red. Avanza 720 px cada 180 ms y espera 5 s y reposo de red al final. Incluye las 21 imágenes de la escena. DETALLE=1 lista las solicitudes.
2. python scripts/recorrido.py comprueba el rayo, el regreso a la portada, los dos lados de la ficha y el desplazamiento acumulado. python scripts/worker.py verifica la terminación del worker en tres idas al catálogo y fuerza el paso al respaldo local. python scripts/webgl.py fuerza el modo local para verificar diez salidas y la recuperación de los dos contextos.
3. node scripts/medir-lighthouse.mjs RUTA_AL_CLI ejecuta tres pasadas con la ruta a lighthouse/cli/index.js de Lighthouse 13.9.1. Guarda los JSON en una carpeta temporal y devuelve código 1 si la mediana de TBT sigue en 200 ms o más. La configuración por defecto del script permite usar la GPU de la notebook.

Pasaron npm test (66 casos), npm run build, scripts/peso.py, scripts/recorrido.py, scripts/worker.py y scripts/webgl.py. La suma de desplazamientos del recorrido fue 0,00065 a 1366 y 0,00007 a 390. En modo local, saldo cero de recursos instrumentados al salir diez veces y restauración de ambos contextos. Las capturas incluyen nueve puntos de scroll y la vista inicial por ancho y versión. No miden continuidad entre cuadros. Una máquina con aceleración gráfica sigue siendo necesaria para evaluar la fluidez real.

## Historial de las etapas anteriores

# WASI · rendimiento con encendido por scroll · PR 17

22 de diciembre de 2026. La referencia es 7597f31, que integra 074c92c y la corrección de la ficha. El atardecer, la noche, el rayo y la iluminación del local avanzan y retroceden durante 1,1 pantallas. No se cambió la curva de encendido ni se recortaron efectos. Las cifras de la portada automática están al final como histórico.

## Comparación

| Indicador | Base con scroll | Después | Meta |
|---|---:|---:|---:|
| TBT Lighthouse móvil | 10 109 ms | 1890 ms | <200 ms |
| LCP Lighthouse móvil | 1092 ms | 1069 ms | <2000 ms |
| Accesibilidad Lighthouse | 100 | 100 | 100 |
| Recursos iniciales a 390 px, DPR 2 | 1 710 976 B | 673 166 B (−60,7 %) | −25 % |
| Recursos al terminar el recorrido | 2 517 447 B | 2 232 212 B (−11,3 %) | <1,6 MB |
| Solo imágenes y capas al terminar | 1 912 988 B | 1 627 564 B | |
| Foto de campo | 238 964 B | 71 230 B | |
| Tres capas del local | 186 278 B | 103 518 B | |
| Texturas creadas sin llamada de borrado al salir | 22 en la primera salida | 0 en cada una de 10 salidas | estable |

### Cómo se midió

- Build de producción local, Chromium headless, sin GPU física. Lighthouse móvil con simulación predeterminada, categorías performance y accessibility, Chrome con --disable-gpu. Una pasada de referencia y tres finales consecutivas sin otras pruebas de navegador en paralelo. Medianas finales. TBT de 1772, 1890 y 2367 ms. LCP de 1069, 1070 y 1066 ms. La versión intermedia con precarga de catálogo en la portada marcó 2251, 3843 y 2203 ms. CLS de carga mediano de 0,00007. Antes del ajuste final de precargas y registro, el TBT fue de 1767, 1720 y 1877 ms. La tarea más larga en las series de prueba correspondió al mismo chunk de la portada. La variabilidad no permite atribuir la diferencia a un cambio concreto.
- Medición separada de recursos con Playwright, 390 × 844, DPR 2, contexto nuevo sin service worker para evitar transferencias ocultas por caché. Se sumó encodedBodySize de Resource Timing, incluidos fetch de WebGL y precargas de navegación, sin HTML inicial ni cabeceras. Primera lectura después de 8 s y red inactiva. Avance de 720 px cada 180 ms, espera de 5 s y red inactiva al final. Valores de laboratorio sujetos al momento de las precargas.
- scripts/recorrido.py mide el recorrido aparte de Lighthouse. Suma de desplazamientos sin interacción reciente de 0,00065 en 1366 × 650 y 0,00007 en 390 × 844. Ambos lados de la ficha se observaron sin saltos. Se verifica el rayo al bajar y al volver arriba, y que la foto de día y la esquina no reaparezcan en los puntos de control de las lámparas. La suma acota por arriba al CLS por ventanas.
- Las capturas del recorrido son muestras a intervalos y los dos MP4 son montajes. No demuestran la duración de los cuadros ni descartan parpadeos entre capturas.

### Hallazgos y cambios

1. Al abrir el inicio sin desplazarse, el temporizador de 1200 ms iniciaba la segunda escena fuera de pantalla. La portada también pedía redibujar al recibir cada capa. Ahora prepara las lámparas al primer scroll o al recuperar una posición intermedia y dibuja la portada al disponer del atardecer y del conjunto completo. El TBT exploratorio bajó a 2531 ms antes de las demás correcciones. En software siguen costando los programas WebGL y la hidratación. No hay medición definitiva de fluidez con GPU.
2. En la grilla solar las fotos de media fila anunciaban todo el ancho. Cambié sizes según las columnas. En el local las tres imágenes comparten el mismo recorte y selección de resolución. Capturas comparadas en 390 y 1366 px. Ensayo Sharp en campo a 384 px y fachada nocturna a 1080 px con AVIF calidad 55 frente a WebP 75. AVIF dio 48 236 y 46 182 B frente a 71 230 y 64 754 B. La codificación de prueba tardó 2,65 y 4,40 s frente a 0,13 s por WebP. No se impuso ese coste de primera petición ni se alteraron las capas 3D.
3. Al navegar al catálogo Next oculta el inicio y conserva el canvas. La limpieza anterior dejaba sin borrado explícito 22 texturas, 8 programas, 16 shaders, 2 buffers y un framebuffer en la prueba inicial. scripts/webgl.py instrumenta create/delete, comprueba que sigue siendo el mismo documento y fuerza pérdida y restauración en cada canvas. El saldo fue cero al salir en las diez vueltas y ambos contextos se restauraron. Son llamadas de la aplicación, no bytes de VRAM. Ahora también se cierran los bitmaps, se descartan cargas obsoletas y se liberan las capas de otra orientación al completar las nuevas.
4. Con 150 ms de latencia y 1,6 Mbps de bajada simulados, se bajó a 3400 px durante la carga. Al girar de 390 × 844 a 844 × 390 y volver hubo 23 texturas activas en los tres controles. Recarga y Atrás devolvieron la página a 3376 px sin volver a mostrar la portada en el control de lámparas.
5. En WebKit se reprodujeron errores de precargas RSC al cambiar de documento cada 500 ms entre inicio, catálogo, energía solar y herramientas con localStorage bloqueado. Con enlaces internos no se reprodujeron. El menú móvil invisible y el panel de pedido cerrado podían precargar destinos. Ahora sus enlaces solo precargan al abrirlos. En una repetición aparecieron errores al interrumpir la petición de la portada y de sw.js. Se desactivó la precarga del logo y del enlace al catálogo en portada y se registra el service worker tras load si no hay controlador. Una prueba rápida pasó de 8 a 0 errores con service worker y de 18 a 0 sin él. En pruebas intermedias al forzar recargas, WebKit indicó un error de acceso sobre una URL temporal con UUID y sobre la precarga de catálogo. La ejecución final de scripts/navegacion.py pasó los cuatro casos con y sin service worker, tanto recargas como menú. No se identificó el origen de la URL temporal, por lo que no se da por eliminado todo error intermitente. WebKit registró una descarga de imagen cancelada al cambiar de documento. No se ocultaron errores ni se modificó la CSP. Chromium abrió el catálogo sin red con HTTP 200 servido por el service worker.
6. En Chromium, WebKit y Firefox a 390 px se abrió y cerró el menú, se buscó foco, se cambió el selector, se agregó a la lista y se abrió el formulario previo a WhatsApp. Se abrió la ficha de paneles solares desde el catálogo. Sin enviar datos. Los máximos de Event Timing en esa pasada fueron 88, 200 y 64 ms respectivamente. Son muestras de interacción, no INP de campo. No se da por cumplido el umbral estricto en WebKit.

### Repetir

Ejecutar npm ci, npm test y npm run build. Iniciar npm start. En otra terminal usar Playwright Python de desarrollo con Chromium y WebKit instalados. Ejecutar python scripts/recorrido.py, python scripts/webgl.py y python scripts/navegacion.py. WASI_URL permite configurar el origen sin barra final y CHROME_PATH el ejecutable de Chromium. Pasaron las 65 pruebas de Node y la compilación. No se añadieron dependencias de producción.

### Pendiente en dispositivos físicos

En Brave a 1366 × 650 y en teléfono, probar desplazamiento rápido en ambos sentidos y detenerse durante la entrada. Revisar el cable, el foco y las luces al invertir la dirección. Medir cuadros y memoria real con GPU. El peso completo y el bloqueo siguen sobre la meta. Para reducirlos más, evaluar por separado la precodificación de fotografías y el coste de mover el renderizado a un worker. No se sustituyeron efectos para mejorar las cifras.

---

## Histórico anterior a 074c92c · portada automática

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
