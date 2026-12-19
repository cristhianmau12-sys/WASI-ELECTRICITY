# Cuatro tareas de mostrador

Comparamos el panel tras integrar las tres ramas (45cd69c) con el rediseño (2f8621f). En ambos anchos, el recorrido pasó de **19 a 10 toques** y de **7 a 2 campos completados**. Algunas esperas aumentaron. Estos resultados miden interacción automatizada y no permiten afirmar que una persona tarda menos.

| Tarea | Toques antes → después | Campos antes → después | Segundos a 390 px | Segundos a 1440 px |
| --- | --- | --- | --- | --- |
| Solicitud | 4 → 3 | 2 → 2 | 0,54 → 0,85 | 0,61 → 1,08 |
| Cotizar y abrir WhatsApp | 7 → 3 | 3 → 0 | 1,95 → 0,93 | 0,92 → 1,19 |
| Seguimiento | 5 → 2 | 2 → 0 | 0,35 → 1,42 | 0,37 → 0,89 |
| Terminar trabajo | 3 → 2 | 0 → 0 | 0,49 → 0,66 | 1,06 → 0,54 |

## Qué se midió

Una ejecución completa por versión y tamaño en Chromium local con datos de ejemplo, sesión iniciada y pantalla inicial cargada. El reloj incluye las esperas de navegación y respuesta dentro de la tarea. Los navegadores compartían recursos. Playwright rellena texto de inmediato. Se cuenta cada clic o toque, incluido enfocar un campo salvo que ya tenga foco. El selector anterior de motivo se modela con dos toques. Se excluyen teclas, desplazamientos y tiempo de lectura. Se repitió la medición móvil inicial con salida explícita del campo teléfono para estabilizar el cambio de formulario.

1. Desde Hoy, registrar en local el teléfono conocido 0990000108 y una descripción. El acceso de WhatsApp preselecciona su canal. Un cliente nuevo requiere más pasos para sus datos y consentimiento.
2. Desde WASI-7KQ2M, cotizar una unidad de Focos LED Sylvania. Antes se escribían título, búsqueda y precio. Ahora el ejemplo tiene precio guardado y aparece a la vista. Buscar otro artículo o ajustar cantidades suma pasos. Antes se canceló la navegación del enlace. Después se interceptó la salida y se verificó el enlace de seguimiento. El envío externo y marcar enviada quedan en manos del dueño.
3. Desde esa misma ficha, agendar para hoy. Antes se elegía el primer motivo disponible. Ahora se acepta la sugerencia de pedir datos faltantes por WhatsApp.
4. Desde Hoy, terminar TRB-0002 en curso con postventa a 30 días. Se volvió a abrir la ficha para comprobar el estado.

## Repetir

Ejecutar npm run build en la versión correspondiente y luego ELECTROFLOW_DEMO=1 npm start -- --hostname 127.0.0.1 --port 3066. Reiniciar el servidor entre recorridos para restaurar los ejemplos. Copiar el [script final](recorrido.mjs) a una carpeta externa con playwright-core instalado. Desde la raíz del proyecto, con Chromium en /usr/bin/chromium o la variable CHROMIUM definida, ejecutar lo siguiente.

```sh
node /ruta/externa/recorrido.mjs despues 3066 390 fast
```

Usar antes para la base y 1440 para escritorio. Omitir fast para regenerar las capturas en docs/panel-pro bajo la carpeta de la fase. Los 23 destinos se comprobaron a 390 × 844 y 1440 × 900 sin desborde horizontal. La barra inferior fija puede aparecer a mitad de una captura de página completa.

También se probaron el acceso sin sesión, la búsqueda con teclado, duplicar, deshacer en productos e ítems, la pérdida de red durante una solicitud y la impresión A4 de una cotización y un reporte. El formulario mantuvo el nombre durante la desconexión. No hay persistencia al recargar. Si se pierde la respuesta después de escribir, comprobar primero el registro para evitar duplicarlo. Falta repetir con el dueño en un teléfono físico, medir varias corridas y validar Sheets en una hoja de prueba.
