# Bitácora de cambios

Registro obligatorio de **cada** cambio hecho por un agente de IA (Claude, Codex, Cursor, Copilot) o por una persona. La entrada más nueva va arriba. Ver la regla en `CLAUDE.md`.

Formato:

```
## AAAA-MM-DD · Agente/herramienta · rama (PR N)
- Qué cambió:
- Archivos:
- Por qué:
- Pendientes / riesgos:
```

Las entradas anteriores al 2026-12-17 están resumidas en la tabla de PRs de `CLAUDE.md` (PR 1 a 5).

---

## 2026-12-22 · Codex · codex/velocidad-wasi (PR 17)
- Actualicé docs/rendimiento/RESULTADOS.md y añadí scripts/medir-lighthouse.mjs para repetir tres pasadas y señalar la meta incumplida. 1 471 004 B, con medianas TBT de 628 y 494 ms. El nuevo script terminó con código 1 como se esperaba al superar 200 ms. Pendiente perfilar el documento y la hidratación en el equipo físico.

## 2026-12-22 · Codex · codex/velocidad-wasi (PR 17)
- En home/inmersiva moví el dibujo de portada.ts a motorPortada.ts y portada.worker.ts con respaldo local, y adapté Inmersiva.tsx, CLAUDE.md y scripts/{worker,webgl}.py. TBT móvil de 1890 ms a 628 ms en la primera terna final, aún fuera de objetivo. Pasaron 66 tests, build, recorrido a ambos anchos, tres vueltas con worker, respaldo, diez vueltas locales y restauración. Pendiente la fluidez con GPU.

## 2026-12-22 · Codex · codex/velocidad-wasi (PR 17)
- Desactivé precargas de rutas en Footer.tsx y en ventas/{Buscar,CambiaTuFoco,SolarReal}.tsx. Se conserva la navegación al pulsar y las sugerencias del buscador. scripts/peso.py suma también los recursos del worker. En la prueba de integración pasamos de 95 a 60 recursos del documento, 1 598 588 a 1 470 946 bytes incluyendo el worker. La primera visita a un enlace sin precargar puede requerir red.

## 2026-12-22 · Codex · codex/velocidad-wasi (PR 17)
- Añadí 15 capas AVIF en public/img/inmersiva, selección con respaldo WebP y VERSION 2 en inmersiva/util.ts, y tests/capas.test.mjs. Recorrido móvil de 2 232 211 a 1 590 365 B en Resource Timing. Conservé los recortes alfa, máscaras y profundidad originales. Revisé 390 y 1366 px. El formato tiene pérdida y el ahorro depende del soporte AVIF.

## 2026-12-22 · Codex · codex/velocidad-wasi (PR 17)
- Header.tsx, Inmersiva.tsx y QuoteDrawer.tsx evitan precargas de inicio y catálogo innecesarias. RegisterSW.tsx registra tras load cuando no hay controlador. scripts/navegacion.py pasó 4 casos en WebKit. Catálogo sin conexión comprobado. docs/rendimiento/RESULTADOS.md recoge el nuevo encendido y los resultados. TBT de 10109 a 1890 ms y peso inicial de 1710976 a 673166 B. Pendientes TBT, peso completo, GPU física y vigilar errores intermitentes de WebKit.

## 2026-12-22 · Codex · codex/velocidad-wasi (PR 17)
- En inmersiva/{util,portada,lamparas}.ts cerré bitmaps, liberé recursos al desmontar, reconstruí las dos escenas al restaurar WebGL y mantuve las capas anteriores hasta completar el giro. scripts/webgl.py cuenta llamadas. Antes quedaban 22 texturas sin liberar en la primera salida. Ahora saldo cero en diez salidas, y 23 texturas activas antes y después de girar. Falta contraste en GPU física.

## 2026-12-22 · Codex · codex/velocidad-wasi (PR 17)
- SolarReal.tsx ajusta sizes a las columnas y Visitanos.tsx sirve las tres capas con Next Image. En 390 px DPR 2, campo bajó de 238964 a 71230 bytes y el local de 186278 a 103518. Comparé capturas en 390 y 1366. Se conserva WebP por el coste de codificar AVIF bajo demanda.

## 2026-12-22 · Codex · codex/velocidad-wasi (PR 17)
- Header.tsx activa la precarga de los enlaces del menú móvil solo cuando se abre. WebKit con almacenamiento bloqueado, cuatro cargas separadas 500 ms y SW activo pasó de ocho errores RSC a cero en la primera repetición. Verificar también navegación con enlaces.

## 2026-12-22 · Codex · codex/velocidad-wasi (PR 17)
- En Inmersiva.tsx y portada.ts quité la espera fija de 1200 ms y los dibujos por capa. Las lámparas se preparan al primer scroll o al restaurar la posición. scripts/recorrido.py comprueba que el rayo aparece al bajar y se oculta al volver. TBT exploratorio de 10109 a 2531 ms con SwiftShader. Pendiente validar en GPU.

## 2026-12-22 · Codex · codex/velocidad-wasi (PR 17)
- Integré 074c92c en portada.ts e inmersiva.css. Conservé las dos historias de BITACORA.md y la corrección de la ficha. Repetir pruebas con el nuevo tramo de 1,1 pantallas.

## 2026-12-22 · Claude · `claude/project-thread-pr1osk` (PR 15) · La esquina se enciende con el scroll
- Qué cambió: el atardecer, la noche, el rayo, el letrero y el local ya no corren solos al abrir: avanzan (y vuelven) con el scroll durante 1,1 pantallas, y después la cámara entra al local. Se quitó el acercamiento de ida y vuelta al rayo. El texto y los botones quedan visibles durante el encendido.
- Archivos: src/components/home/inmersiva/portada.ts (LUZ), inmersiva.css (alto de #inm-portada).
- Por qué: pedido del usuario.
- Pendientes / riesgos: LUZ y el alto de #inm-portada van juntos. La demo suelta de demos/ sigue con la versión automática. Al abrir, el letrero se ve apagado hasta que se baja.

## 2026-12-22 · Codex · codex/velocidad-wasi
- Cambié las anclas laterales de la ficha por translate en src/components/home/inmersiva/inmersiva.css. En notebook los dos saltos de la ficha desaparecieron en el recorrido medido. Suma total de 0,46285 a 0,00065.
- Añadí scripts/recorrido.py para comprobar desplazamientos y visibilidad de la esquina, y docs/rendimiento/RESULTADOS.md con método y límites.
- Pendientes de validación en hardware real: GPU, bloqueo, memoria y transiciones rápidas. Sin despliegue.

## 2026-12-22 · Claude · `claude/project-thread-w5lamh` (base PR 15) · Efectos en las secciones nuevas del inicio
- Qué cambió: aprobada la propuesta con la condición de no perder los efectos ni verse genérica. Un cable baja por la página y la corriente avanza con el scroll; las categorías se encienden, el foco se arma pieza por pieza y se prende, el sol pasa por los paneles y el letrero de la foto real se enciende antes que el local. Se borraron Categories, Featured, SolarHouse, HowToBuy y ScrollScene, ya sin uso.
- Archivos: src/components/home/ventas/ (ventas.css, Hilo.tsx y secciones), public/img/wow/foco-*.webp, public/img/local-*.webp, src/data/photos.ts, globals.css, CLAUDE.md.
- Por qué: pedido del usuario; animaciones solo con CSS para que no se traben.
- Pendientes / riesgos: probar en un teléfono físico y en el notebook del usuario. Firefox y Safari anteriores a 26 muestran todo encendido, sin animación. El foco es una imagen de ejemplo.

## 2026-12-22 · Claude · `claude/project-thread-w5lamh` (sin PR, base PR 15) · Propuesta: nuevo orden del inicio
- Qué cambió: cinco secciones nuevas debajo de la lámpara: buscador + categorías + foto de la lista, cambio de foco a LED, solar con trabajos reales, ayuda técnica y visita al local. Reemplazan en la página a Categories, Featured, SolarHouse, HowToBuy y Servicios (los archivos siguen en el repo).
- Archivos: src/components/home/ventas/, src/app/(sitio)/page.tsx.
- Por qué: el usuario pidió un inicio más útil y que venda, sin saturar de información ni efectos.
- Pendientes / riesgos: es una propuesta sin aprobar. Al aprobarla, borrar los componentes en desuso y actualizar CLAUDE.md. Confirmar con el dueño el armado de tableros y las potencias LED disponibles.

## 2026-12-22 · Claude · `claude/project-thread-pr1osk` (PR 15) · Transición suave del local a la lámpara y menos trabas
- Qué cambió: al bajar, la foto fija de la esquina volvía a verse cuando se fundía la portada; ahora se oculta en cuanto la animación está en marcha. El paso a la lámpara es continuo: la cámara entra al local, se desenfoca, se apaga y ahí se prende la lámpara. Para que no se trabe: el desenfoque usa siempre una copia chica, no se leen capas apagadas, los programas de GPU se compilan sin bloquear, las imágenes suben de a una por cuadro y antes de bajar, y la resolución baja sola si el equipo no llega. La cabecera ya no desenfoca el fondo.
- Archivos: src/components/home/inmersiva/ (portada.ts, lamparas.ts, util.ts, inmersiva.css, Inmersiva.tsx), src/components/layout/Header.tsx.
- Por qué: el usuario mandó fotos del corte y avisó que algunas transiciones se trababan.
- Pendientes / riesgos: medido sin placa de video real; confirmar en la notebook del usuario y en un teléfono. La demo suelta de demos/ no lleva estos cambios.

## 2026-12-22 · Claude · `claude/project-thread-pr1osk` (PR 15) · La web no se cae con el almacenamiento bloqueado
- Qué cambió: si el navegador bloquea localStorage (marco aislado, cookies bloqueadas), la lista de pedido lanzaba un error al cargar y toda la página mostraba "This page couldn't load". Ahora sigue funcionando sin recordar la lista.
- Archivos: src/components/catalog/QuoteProvider.tsx, src/components/home/inmersiva/Inmersiva.tsx (ruta de las imágenes fijas en la vista previa).
- Por qué: el usuario avisó que la vista previa no abría; se reprodujo en un marco aislado.
- Pendientes / riesgos: ninguno conocido.

## 2026-12-22 · Claude · `claude/project-thread-pr1osk` (base PR 14) · Portada inmersiva en la web
- Qué cambió: el inicio abre con la esquina de WASI en 3D (atardecer, noche, rayo, letrero y local) y sigue con la navegación de lámparas. Reemplaza el Hero con foto; mantiene "Cotizar" y "Ver catálogo". La primera imagen es fija y el WebGL se suma después; sin WebGL o con movimiento reducido quedan imágenes quietas. El aviso de cookies espera a que termine la escena para no tapar sus controles. Segunda pasada de parecido del 3D: marcos, semáforo de costado, losa gris, largo del edificio, luz interior, marcas de pared y vecino.
- Archivos: src/components/home/inmersiva/, public/img/inmersiva/, src/app/(sitio)/page.tsx, src/app/layout.tsx (ancho de Archivo), Categories.tsx, ScrollScene.tsx, SolarHouse.tsx, CookieNotice.tsx, demos/portada-inmersiva/. Se eliminaron Hero.tsx y FacadePhoto.tsx.
- Por qué: el usuario aprobó pasar la demo a la web y pidió seguir mejorando el parecido.
- Pendientes / riesgos: el inicio es más largo antes de las categorías (hay acceso directo a "Ver catálogo"); las lámparas son ejemplos sin confirmar; medidas del local estimadas; medir fluidez en un teléfono físico. El PR 10 también cambia la portada y chocaría con este.

## 2026-12-22 · Claude · `claude/project-thread-pr1osk` (sin PR, base PR 13) · Esquina 3D con más detalle
- Qué cambió: la esquina de la demo se rehízo comparándola con las fotos reales: letras y casita del letrero, juntas, columnas, vanos, losa, brazos de luz, semáforo, tacho, bordillo, pasto, local vecino e interior (mostradores, herramientas, rollos, parlante, cajas sin marca). Imágenes regeneradas. No toca el sitio.
- Archivos: demos/portada-inmersiva/ (img/v*, img/portada.jpg, img/scene.json, fuentes-3d/, README.md).
- Por qué: el usuario pidió mucho más detalle y más parecido con el local.
- Pendientes / riesgos: medidas estimadas; ajustar con las fotos nuevas del usuario; medir fluidez en un teléfono físico.

## 2026-12-22 · Claude · `claude/project-thread-pr1osk` (sin PR, base PR 13) · Esquina de WASI en 3D
- Qué cambió: la portada de la demo ahora es la esquina del local en 3D (atardecer, noche, rayo, letrero y local encendidos). La escena de la lámpara pasa a ser la navegación de productos. No toca el sitio.
- Archivos: demos/portada-inmersiva/ (portada.js, index.html, style.css, app.js, img/v*, fuentes-3d/).
- Por qué: el usuario pidió que la portada muestre la marca y no un producto.
- Pendientes / riesgos: ajustar medidas con las fotos nuevas del usuario; medir fluidez en un teléfono físico.

## 2026-12-22 · Claude · `claude/project-thread-pr1osk` (sin PR, base PR 13)
- Qué cambió: demo independiente de portada inmersiva (lámpara gigante delante de WASI, tonos de luz, casa amazónica 3D de día a noche, fichas con WhatsApp). No toca el sitio.
- Archivos: demos/portada-inmersiva/ (página, imágenes y fuentes 3D de Blender).
- Por qué: el usuario quiere evaluar una portada nueva antes de cambiar la web.
- Pendientes / riesgos: medir fluidez en un teléfono físico; confirmar productos y tonos con el dueño; si se aprueba, portar a un componente de React en la portada.

## 2026-12-22 · Claude Code · `claude/project-thread-szy95v` (base PR 13)
- Qué cambió: lista de 20 puntos antes de publicar (`docs/antes-de-publicar.md`). Nuevos: `/terminos`, aviso de cookies con permiso previo para mapa de Google, GA4 y píxel, redirección a HTTPS. Corregidos: títulos y descripciones largas, título de la 404, desborde a 320 px en cuatro páginas, teléfono sin validar en Contacto, `/api/leads` exige Origin y descarta publicidad, 22 fotos recomprimidas (4,4 → 2,8 MB). Botón principal de la portada: "Cotizar".
- Archivos: `src/lib/consent.ts`, `CookieNotice.tsx`, `terminos/page.tsx`, `Analytics.tsx`, `MapEmbed.tsx`, `lib/leads/{core,origin}.ts`, `api/leads/route.ts`, `ContactForm.tsx`, `next.config.ts`, `lib/seo.ts`, `public/img/*`, `public/sw.js` (v4), pruebas de captación.
- Por qué: pedido del usuario a partir de una lista de revisión previa a publicar.
- Pendientes / riesgos: el dueño y un abogado deben revisar términos y privacidad. HTTPS y HSTS se comprueban de verdad recién con dominio y alojamiento. GA4 y píxel necesitan los ID del dueño. El PR 10 (portada WOW) toca el Hero: conservar "Cotizar" al combinar.

## 2026-12-19 · Codex · `codex/panel-identidad` (PR 13, base PR 12)
- Qué cambió: identidad visual WASI en ingreso, navegación, bandas, indicadores, estados, controles y documentos A4. Logo del sitio, circuito SVG y tokens casa, casa-tint, ink, wasi, wasi-deep y wasi-deeper. Plus Jakarta Sans en cifras y Archivo en el letrero.
- Archivos: src/app/panel (layouts, páginas y panel.css), src/components/panel (Marca, PanelNav, Buscador, Seguimientos y ui) y docs/panel-identidad con las comparaciones de 12 pantallas en dos anchos.
- Por qué: reconocer la fachada del negocio en el mostrador y facilitar el uso móvil sin modificar operaciones, datos ni web pública.
- Pendientes / riesgos: contrastar la demo con un teléfono físico y una impresión real. Capturas finales y axe-core 4.14.1 con 0 violaciones en 24 evaluaciones. Revisar manualmente el contraste sobre degradados.

## 2026-12-19 · Codex · `codex/panel-pro` (base PR 11) · Guía del dueño y mediciones finales
- Qué cambió: Se documentaron 23 pantallas con 92 capturas, los cuatro recorridos, tiempos y guía ilustrada de una página A4.
- Archivos: electroflow.md, docs/panel-pro/.
- Por qué: Facilitar la revisión y el uso en mostrador sin cambiar convenciones del proyecto.
- Pendientes / riesgos: Validar tiempos con el dueño, tarifas reales, WhatsApp y hoja de prueba. No se publicó en producción.

## 2026-12-19 · Codex · `codex/panel-pro` (base PR 11) · Ajustes móviles y atajos del mostrador
- Qué cambió: Se corrigieron los anchos intermedios, se agregó el acceso desde WhatsApp, Deshacer en ítems y Terminar desde Hoy. Se renovaron las capturas.
- Archivos: docs/panel-pro/, layout.tsx, page.tsx, panel.css, EditorCotizacion.tsx, Filas.tsx, FormSolicitud.tsx, PanelNav.tsx, Visibilidad.tsx.
- Por qué: Reducir los toques y mantener las acciones visibles desde 320 px.
- Pendientes / riesgos: Pasaron 63 pruebas, build y recorrido en ambos tamaños. Falta probar en un teléfono físico.

## 2026-12-19 · Codex · `codex/panel-pro` (base PR 11) · Indicadores y reporte mensual
- Qué cambió: Vinculé el reporte a Indicadores, sumé productos privados confirmados al reconocimiento por nombre y revisé filtros, foco y contraste. Pruebas de impresión y cuatro tareas.
- Archivos: docs/panel-pro/, page.tsx, panel.css, AccionesCotizacion.tsx, CambiarEstado.tsx, EditorCotizacion.tsx, Filas.tsx, FormIngreso.tsx, FormSolicitud.tsx, Historial.tsx, TablaItems.tsx, Trabajos.tsx, ui.tsx, electroflow-reporte.test.mjs.
- Por qué: Comparar el mes con datos del repositorio y facilitar la revisión en papel.
- Pendientes / riesgos: El texto libre solo permite detectar nombres explícitos. Se detectaron ajustes de ancho para el siguiente bloque.

## 2026-12-19 · Codex · `codex/panel-pro` (base PR 11) · Agenda y trabajos
- Qué cambió: Prioricé el cliente en agenda, precargué fecha y motivo editables y agrupé la semana en el tablero de dos columnas.
- Archivos: page.tsx, Seguimientos.tsx, Trabajos.tsx.
- Por qué: Reducir toques y evitar duplicar los trabajos en la vista inicial.
- Pendientes / riesgos: Validar el flujo en la demo final.

## 2026-12-19 · Codex · `codex/panel-pro` (base PR 11) · Cotizaciones y precios
- Qué cambió: Agregué IVA opcional, precios rápidos, duplicación, guardado con apertura de WhatsApp y visibilidad reversible en Productos.
- Archivos: page.tsx, layout.tsx, acciones.ts, EditorCotizacion.tsx, FormProducto.tsx, Visibilidad.tsx, domain.ts, server.ts, sheets.ts, electroflow-sheets.test.mjs, panel-pro.test.mjs.
- Por qué: Evitar transcripción de precios y mantener los originales.
- Pendientes / riesgos: Una tasa por cotización. La ficha de demo usa un importe de ejemplo.

## 2026-12-19 · Codex · `codex/panel-pro` (base PR 11) · Solicitudes y clientes
- Qué cambió: Anticipé el reconocimiento de clientes por teléfono, validé formatos ecuatorianos solo en el panel y organicé las fichas en columnas adaptables.
- Archivos: page.tsx, acciones.ts, Filas.tsx, FormSolicitud.tsx, domain.ts, panel-pro.test.mjs.
- Por qué: No volver a escribir datos ni crear duplicados.
- Pendientes / riesgos: Los números internacionales captados en la web requieren revisión manual al editar la ficha.

## 2026-12-19 · Codex · `codex/panel-pro` (base PR 11) · Hoy y acciones directas
- Qué cambió: Puse las solicitudes y la agenda en paralelo, separé cotizaciones por revisar y agregué accesos rápidos por fila.
- Archivos: page.tsx, Filas.tsx.
- Por qué: Reducir los saltos a fichas para las tareas del día.
- Pendientes / riesgos: Validar el flujo en la demo final.

## 2026-12-19 · Codex · `codex/panel-pro` (base PR 11) · Sistema de diseño y búsqueda global
- Qué cambió: Añadí tokens y componentes, hoja de búsqueda accesible con Ctrl K, contadores, carga y recuperación de formularios.
- Archivos: docs/panel-pro/, layout.tsx, loading.tsx, acciones.ts, page.tsx, panel.css, AccionesCotizacion.tsx, Buscador.tsx, CambiarEstado.tsx, ConfirmarEliminarProducto.tsx, EditorCotizacion.tsx, FormCliente.tsx, FormIngreso.tsx, FormProducto.tsx, FormSolicitud.tsx, PanelNav.tsx, Seguimientos.tsx, Trabajos.tsx, ui.tsx, useAccion.ts, domain.ts, panel-pro.test.mjs.
- Por qué: Dar un punto de entrada común sin exponer el repositorio al navegador.
- Pendientes / riesgos: Validar el flujo en la demo final.

## 2026-12-19 · Codex · `codex/panel-pro` (base PR 11) · Auditoría del panel
- Qué cambió: Probé 23 vistas en dos tamaños con datos ficticios, registré problemas y preparé el recorrido reproducible.
- Archivos: docs/panel-pro/.
- Por qué: Comparar cuatro tareas reales con una base integrada.
- Pendientes / riesgos: El clic de WhatsApp se intercepta antes del envío.

## 2026-12-19 · Codex · `codex/panel-pro` (base PR 11) · Integración
- Qué cambió: Integré los cambios del panel de c160fb5, d4868f9 y bd49b5d. Resolví los conflictos de navegación y dominio.
- Archivos: electroflow.md, page.tsx, reporte.css, acciones.ts, ConfirmarEliminarProducto.tsx, EditorCotizacion.tsx, FormProducto.tsx, PanelNav.tsx, domain.ts, server.ts, demo.ts, memory.ts, sheets.ts, electroflow-cotizaciones.test.mjs, electroflow-productos.test.mjs, electroflow-reporte.test.mjs, electroflow-sheets.test.mjs.
- Por qué: Partir de Productos, precios y reporte juntos sin cambiar la portada ni Apps Script.
- Pendientes / riesgos: El control previo del slug en Sheets no es atómico. Validar con la planilla del dueño.

## 2026-12-19 · Claude Code · `claude/project-thread-2kjh5j` (base PR 9)
- Qué cambió: imágenes WOW generadas con Nano Banana a partir de fotos reales, optimizadas en WebP (1920 y 960 px), con capas recortadas con transparencia y una guía de uso.
- Archivos: `public/img/wow/*` (34 archivos, unos 2 MB), `docs/wow/IMAGENES.md`.
- Por qué: material para el rediseño del hero y los efectos de scroll que hará Codex (rama `codex/wow-wasi`, que debe partir de esta rama).
- Pendientes / riesgos: aún no se usan en el código. El interior del local es redibujado por IA: oscurecerlo o desenfocarlo. Los productos son genéricos con etiqueta "Ejemplo". No hay toma "todo apagado" (se simula con CSS).

## 2026-12-18 · Codex · `codex/diseno-wasi` (base PR 8)
- Qué cambió: ajusté la portada y el encuadre, los accesos al catálogo y WhatsApp y la iluminación progresiva de la casa. Organicé los indicadores y seguimientos del día, las filas, contadores, controles y navegación del panel. En móvil, Nueva solicitud pasa del botón flotante a la cabecera. La lista de solicitudes conserva su propia acción.
- Archivos: Hero, Categories, ScrollScene y SolarHouse en src/components/home. Layout e inicio de src/app/panel/(app), PanelNav, Filas, Seguimientos y ui de src/components/panel. Guía docs/imagenes-wasi.md y capturas en docs/diseno.
- Por qué: evitar que el botón flotante cubra estados, corregir el desborde a 320 px y hacer legibles las prioridades del día y el recorrido de la energía.
- Verificación: 48 pruebas y compilación correctas. Chromium en 320, 390, 768, 1024 y 1440 px sin desborde horizontal en inicio, Hoy y Solicitudes. Movimiento reducido, apertura de Nueva solicitud, regreso a Hoy y cancelación de Posponer.
- Pendientes / riesgos: verificar en dispositivos físicos. Las imágenes de Gemini llegaron como referencias visuales sin archivos accesibles al proyecto. El destello está dibujado en SVG. Las funciones de productos y reportes siguen en sus respectivas ramas. Sin cambios de dominio ni despliegue.

## 2026-12-17 · Codex · `codex/portada-wasi` (base PR 7, PR pendiente)
- Qué cambió: portada de seis bloques con fachada nocturna y acceso directo a WhatsApp y catálogo, categorías visibles por CSS, destacados, casa solar en SVG, compra asesorada y servicios. Scroll nativo, bloqueo compartido de diálogos y acceso a WhatsApp en la cabecera móvil.
- Archivos: `src/app/(sitio)/page.tsx`, `globals.css`, `layout.tsx` y fuentes locales con licencias. En `src/components/home`, Hero, FacadePhoto, ScrollScene, Categories, Featured, SolarHouse y HowToBuy. En layout, Header, Footer, SiteChrome y WhatsAppFloat. AutoReveal, useDialog, LeadGate, QuoteDrawer, SharedListPrompt, VisitScheduler y package*.json. Se retiraron SmoothScroll y scrollLock. README, CLAUDE y capturas en docs/portada.
- Por qué: reducir el recorrido y la transferencia, resolver las tarjetas trabadas en celular y mantener la consulta y la lista accesibles. Sin cambios de productos, precios, panel, SEO, CSP o service worker.
- Verificación: npm test (48/48), npm run build y exportación estática correctos. Chromium a 390 y 1440 px, además de 320 px con movimiento reducido. Sin desborde horizontal. Menú, lista, formulario de WhatsApp y Escape sin enviar datos. Lighthouse móvil 13.9.0 local, tres pasadas por versión con las mismas fuentes locales. LCP mediano 2,06 → 2,12 s (meta < 2,5 s), transferencia mediana 841 740 → 749 258 bytes y accesibilidad 96 → 100.
- Pendientes / riesgos: validar en celulares reales y en el alojamiento definitivo. Google Fonts bloqueado en este entorno, de ahí los WOFF2 locales. La exportación navegable excluye servidor y panel. Sin despliegue.

## 2026-12-17 · Claude Code · `claude/project-thread-avzyxf` (PR 7)
- Qué cambió: 11 productos nuevos en el catálogo tomados de fotos del Facebook del negocio (reflectores LED, panel LED Sylvania 40 W, foco con sensor, tubo LED, reflector solar, controladores e inversores solares, gabinete para medidor, Siemens LOGO!, prensaestopas, escaleras). Categorías Tableros y protecciones, Herramientas y Accesorios pasan a `verified: true`. "También te puede interesar" prioriza la misma categoría.
- Archivos: `src/data/catalog.ts`, `src/app/(sitio)/producto/[slug]/page.tsx`.
- Por qué: mostrar productos reales del negocio en vez de categorías vacías.
- Pendientes / riesgos: sin precios ni fotos de producto (las capturas eran miniaturas); datos ilegibles como "Por confirmar"; marcas dudosas (PowEST, Edison) a confirmar con el dueño.

## 2026-12-17 · Claude Code · `claude/project-thread-82hjdj` (PR 6)
- Qué cambió: contexto del proyecto para cualquier agente de IA; regla obligatoria de anotar cada cambio en esta bitácora y de actualizar `CLAUDE.md` cuando cambie el contexto.
- Archivos: `CLAUDE.md` (nuevo), `AGENTS.md` (enlace a `CLAUDE.md` + regla), `docs/BITACORA.md` (nuevo).
- Por qué: que Claude, Codex u otros arranquen con el contexto y que todo cambio quede registrado para poder supervisarlo.
- Pendientes / riesgos: solo documentación. Mantener al día "Estado actual" y "Plan pendiente" de `CLAUDE.md`.
