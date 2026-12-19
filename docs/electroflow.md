# ElectroFlow: panel privado de gestión comercial

ElectroFlow es el panel del dueño dentro del mismo sitio, en `/panel`. Sirve para
registrar cada pedido, saber a quién falta responder y no perder clientes.
No reemplaza a WhatsApp: ordena lo que entra por WhatsApp, el local, el teléfono y la web.

El [panel de mostrador](panel-pro/README.md) incluye precios, reporte mensual y
[guía del dueño](panel-pro/GUIA-DUENO.md). Queda pendiente la prueba en el negocio.
La lupa o Ctrl + K busca clientes, solicitudes, cotizaciones y trabajos por texto o código.
Desde la cabecera se puede registrar un pedido del local o de WhatsApp.

## Qué hace hoy

| Pantalla | Ruta | Para qué |
| --- | --- | --- |
| Hoy | `/panel` | Solicitudes sin responder, a quién contactar hoy, cotizaciones que piden acción y trabajos en curso. |
| Solicitudes | `/panel/solicitudes` | Lista con búsqueda (código, nombre, teléfono, comunidad, texto) y filtros por estado. |
| Nueva solicitud | `/panel/solicitudes/nueva` | Pedido que llegó por WhatsApp, el local o una llamada. |
| Detalle | `/panel/solicitudes/WASI-XXXXX` | Datos, cambio de estado con motivo, historial y enlace al WhatsApp del cliente. |
| Clientes | `/panel/clientes` y `/panel/clientes/CLI-0001` | Ficha, pedidos del cliente, aviso de posibles repetidos, edición de datos. |
| Cotizaciones | `/panel/cotizaciones` | Por enviar, esperando respuesta, aceptadas, cerradas. |
| Nueva cotización | `/panel/cotizaciones/nueva?solicitud=WASI-XXXXX` | Editor con ítems, descuento, IVA y totales en vivo. |
| Cotización | `/panel/cotizaciones/COT-2026-001` | Detalle, versiones (`?v=1`), estado, enviar por WhatsApp, seguimientos, historial. |
| Imprimir | `/panel/cotizaciones/COT-2026-001/imprimir` | Hoja A4 para imprimir o guardar como PDF desde el navegador. |
| Agenda | `/panel/agenda` | Seguimientos vencidos, de hoy y próximos; marcar hecho, posponer o cancelar. |
| Trabajos | `/panel/trabajos` | Atrasados, esta semana y tablero Por programar / Programados / En curso; luego terminados y cancelados. |
| Nuevo trabajo | `/panel/trabajos/nuevo?cotizacion=COT-2026-001` | Solo desde una cotización aceptada; trae descripción y lugar sugeridos. |
| Trabajo | `/panel/trabajos/TRB-0001` | Programar, empezar, terminar (con postventa), cancelar con motivo, editar datos, historial. |
| Indicadores | `/panel/indicadores?d=30` | Números del período (7, 30, 90 o 365 días), embudo, origen, tipo de pedido, motivos de pérdida; imprimible. |
| Reporte mensual | `/panel/reporte?mes=2026-12` | Resumen por mes calendario con impresión y PDF. |
| Exportar | `/panel/exportar/{tabla}` | CSV de clientes, solicitudes, cotizaciones, ítems, seguimientos o trabajos. |
| Productos | `/panel/productos` | Buscar por nombre, marca o slug, filtrar por categoría y crear, editar, ocultar o eliminar productos. |
| Más (celular) | `/panel/mas` | En la barra inferior del celular: Trabajos, Clientes, Productos, Indicadores, Reporte mensual, ver la web, salir. |
| Ingreso | `/panel/ingresar` | Contraseña del dueño. |
| Sigue tu pedido (público) | `/pedido` | El cliente ve el avance con su código y los últimos 4 dígitos de su teléfono. |

### Modo dueño en la web pública

- El pie de la web tiene un enlace discreto **"Acceso del dueño"** (`/panel/ingresar`).
- Al ingresar, el servidor deja además una cookie visible `ef_dueno=1` (ruta `/`). Es solo
  una pista: no da acceso a nada. Con ella, `OwnerBar` (`src/components/layout/OwnerBar.tsx`)
  consulta `/panel/resumen`, que sí verifica la sesión. Si responde 401, la pista se borra.
- Si la sesión es válida aparece arriba una barra que solo ve el dueño: solicitudes nuevas,
  Panel, Nueva solicitud (en la ficha de un producto: "Registrar pedido de este producto",
  que abre el formulario con `?producto=slug`) y Salir (`POST /panel/salir`).
- Con la pista, los clics del dueño a WhatsApp no crean solicitudes (`LeadGate`) ni eventos
  de analítica (`src/lib/dueno.ts`, `Analytics.tsx`).
- Las páginas públicas siguen siendo estáticas: la barra se arma en el navegador y un
  visitante normal no descarga nada distinto en el HTML.
- En la vista previa estática (`NEXT_PUBLIC_VISTA_PREVIA=1`) el enlace del pie simula el
  ingreso y la barra usa números de ejemplo.

Reglas principales (todas en `src/lib/electroflow/domain.ts`, con pruebas):

- **Un cliente por teléfono.** Si el teléfono ya existe, la solicitud se suma a esa
  ficha y no se piden otra vez nombre, comunidad ni permiso. No se puede guardar un
  teléfono que ya es de otro cliente. Los teléfonos se guardan como `593…`.
- **Clientes sin teléfono** se permiten (alguien que vino al local), pero el panel avisa
  que no se puede comprobar si ya existe.
- **Estados de una solicitud:** Nueva → En revisión → Visita agendada; Perdida y
  Descartada piden motivo; Cotizada y Ganada las pone la Fase 4 desde la cotización.
  Una solicitud cerrada se puede reabrir como Nueva. Cada cambio queda en el historial
  con fecha, usuario y motivo.
- **Permiso de datos (LOPDP Ecuador):** al crear un cliente nuevo hay que confirmar que
  aceptó el registro. Las solicitudes web lo traen del formulario del sitio.
- **Códigos:** solicitudes `WASI-XXXXX` (el mismo código que ve el cliente en WhatsApp),
  clientes `CLI-0001` correlativo.
- El panel **no decide nada técnico**: no diagnostica, no calcula instalaciones ni
  indica procedimientos de seguridad. Solo registra lo que el dueño anota.

### Cotizaciones (Fase 4)

- **Montos en centavos enteros**, redondeo de medio centavo hacia arriba. Precios sin IVA;
  el IVA (15 % por defecto) y la validez (15 días) se pueden cambiar en la pestaña Config.
  Ítems de tipo Producto, Mano de obra, Traslado u Otro; hasta 60 por cotización.
- **Estados:** Borrador → Enviada → En negociación → Aceptada / Rechazada (pide motivo) /
  Vencida → Renovar (vuelve a Enviada con validez nueva). El panel avisa cuando pasó la
  fecha de validez, pero **no la vence solo**: lo decide el dueño.
- **Versiones:** un borrador se edita en el lugar. Si ya se envió, editar crea la versión
  siguiente con el mismo código `COT-AAAA-NNN`; la anterior queda como registro.
- **Efectos sobre la solicitud** (son hechos, no decisiones): al marcarla enviada, la
  solicitud pasa a Cotizada; al aceptarla, a Ganada. No se cotiza una solicitud Perdida
  o Descartada.
- **Enviar por WhatsApp:** abre WhatsApp con el resumen (ítems, total, validez y enlace a
  "Sigue tu pedido"). El panel no sabe si se mandó: el dueño la marca enviada.

Duplicar abre una copia para la misma solicitud. Al guardarla se asigna otro código.
Guardar y abrir WhatsApp prepara el mensaje. El envío y la confirmación siguen siendo manuales.

#### Usar productos en una cotización

El primer producto puede definir la tarifa de IVA. El editor avisa si otro producto
tiene una tarifa incompatible, porque se aplica una sola por cotización.
Registrar únicamente marcas confirmadas por el dueño. Los precios de ejemplo
de la demo no se trasladan a Sheets.

En una cotización nueva o al editar, busca por nombre, marca o slug y toca
un resultado para agregarlo. Se sugieren los productos visibles. El editor
copia nombre, marca, unidad y precio sin IVA. Si falta el precio, complétalo
antes de guardar el borrador. Cambiar el precio de una línea solo afecta
a esa cotización. Cada versión conserva los valores que se guardaron en ella.

Para reutilizar una línea escrita a mano, elige el tipo **Producto**, completa
la descripción, unidad y precio unitario y pulsa **Guardar este ítem como producto**.
Elige su categoría y confirma. Se crea de inmediato una ficha visible marcada
**Por confirmar**, incluso si después cancelas la cotización. Puedes revisarla en
**Productos**. La columna Unidad se agrega al preparar la hoja. Las fichas
anteriores usan `u` hasta que el dueño elija otra unidad de venta.

### Seguimientos y agenda (Fase 4)

- Un seguimiento es "contactar a X tal día por tal motivo", sobre un cliente, una solicitud
  o una cotización (`SEG-0001`). Hecho pide anotar qué respondió; Posponer pide fecha nueva.
- Al marcar una cotización enviada se puede agendar solo el recordatorio "Confirmar
  cotización" a los 3 días (`dias_seguimiento` en Config). Ese recordatorio automático
  se cancela solo cuando el cliente acepta o rechaza, o cuando se envía una versión nueva
  con su propio recordatorio. Los que agenda el dueño a mano no se tocan.
- Las fechas son días de Ecuador (`America/Guayaquil`), aunque el servidor esté en otra zona.

### Sigue tu pedido (página pública)

- `/pedido` pide el código `WASI-XXXXX` y los últimos 4 dígitos del teléfono. Muestra solo
  el avance (Recibido, En revisión, Cotización enviada, Aceptado), si hay visita agendada y
  el estado y la validez de la cotización. **Nunca** nombres, teléfonos ni precios.
- No hay cuentas ni contraseñas de clientes. Si el cliente no dejó teléfono, la consulta no
  coincide hasta que el dueño lo anote en su ficha; mientras tanto puede preguntar por WhatsApp.
- 5 consultas sin coincidencia en 15 minutos bloquean esa IP por 15 minutos.
- Enlaces: pie de página y el aviso que aparece al enviar una solicitud (`/pedido?c=WASI-XXXXX`).

### Trabajos (Fase 5)

- Un trabajo es lo que hay que hacer después de que el cliente acepta (`TRB-0001`): qué se
  hace, dónde, qué día y quién va. Una cotización aceptada puede tener varios trabajos
  (por ejemplo, instalación en dos etapas).
- Estados: **Pendiente** (sin fecha) → **Programado** (con día) → **En curso** → **Terminado**.
  También **Cancelado**, que pide motivo y se puede reabrir. "Volver a pendiente" quita la fecha.
  Programar o reprogramar pide un día de hoy en adelante.
- Al terminar, una casilla (marcada por defecto) agenda un seguimiento **Postventa** a los
  30 días ("¿Todo bien con el trabajo…?"). Se puede desmarcar.
- El panel **no decide nada técnico**: no sugiere materiales, diagnósticos ni procedimientos.
  Solo ordena fechas y responsables; el trabajo lo define el personal calificado.
- En "Hoy" aparecen los trabajos de la semana y los atrasados (programados para un día que ya pasó).
- En "Sigue tu pedido" el cliente ve "Por programar", "Programado para el …", "Estamos
  trabajando en tu pedido" o "Terminado", sin responsable ni notas.

### Indicadores y exportación (Fase 5)

- Período: últimos 7, 30, 90 o 365 días (días de Ecuador). Las solicitudes se comparan con
  el período anterior de igual largo. "En juego ahora", seguimientos atrasados y trabajos
  abiertos muestran el momento actual, no dependen del período.
- Definiciones:
  - **Primera respuesta**: mediana de horas entre que llega la solicitud y la primera respuesta registrada.
  - **Cotizado / Aceptado**: cotizaciones enviadas y aceptadas en el período, con su monto.
  - **Tasa de aceptación**: aceptadas ÷ (aceptadas + rechazadas) respondidas en el período; "sin datos" si no hay cierres.
  - **De la solicitud a la venta**: recibidas → con cotización enviada → ganadas.
  - **De dónde llegan**: canal, y para la web el origen del enlace (Facebook, Google, código QR…).
  - **Por qué no se vendió**: motivo de solicitudes perdidas y de cotizaciones rechazadas.
- **Imprimir** usa la impresión del navegador (sirve para guardar como PDF).
- **CSV**: separado por comas, con BOM para que Excel respete tildes, fechas locales y montos
  en dólares. Las celdas que empiezan con `= + - @` llevan un apóstrofo delante para que la
  hoja de cálculo no las ejecute como fórmula. El CSV incluye **todos** los datos (no solo el
  período) y contiene datos personales: no compartirlo. Sin sesión, la descarga se rechaza.

### Productos (Fase 6)

- Abre **Productos** desde el menú lateral o desde **Más** en el celular. Puedes
  crear productos, editarlos y desmarcar **Visible** para ocultarlos. Para borrar
  una ficha, abre **Eliminar producto** y confirma en la pantalla siguiente.
- El slug se genera a partir del nombre si lo dejas vacío. Se puede corregir en
  el formulario y debe ser único, incluso para productos ocultos. Las categorías
  son las del catálogo del sitio. Las especificaciones se ingresan una por línea
  con el formato `Clave: Valor`.
- El precio se escribe en USD con coma o punto decimal y se guarda en centavos
  enteros. Dejarlo en blanco guarda un producto sin precio. La pestaña
  **Productos** guarda las especificaciones como JSON y los indicadores como
  **Sí** o **No**. Edita estos datos desde el panel.
- La demo copia los productos actuales de `src/data/catalog.ts` a memoria y
  recupera esa copia al reiniciar. En Sheets, **Productos** se crea vacía.
  El adaptador verifica el slug antes de escribir con Code.gs genérico. Dos escrituras simultáneas podrían colisionar. Validar en una hoja de prueba.

#### Sincronización futura con la web pública

La web lee `src/data/catalog.ts` al compilar. El panel guarda sus fichas por
separado, así que crear, editar, ocultar o eliminar en el panel no modifica la
web ni las cotizaciones.

1. Para iniciar la planilla con el catálogo actual, importar sus fichas una sola
   vez por slug, conservando las categorías, los datos pendientes y los precios
   ausentes. Revisar con el dueño antes de usar la hoja como fuente de publicación.
2. Crear una tarea de exportación que lea **Productos** con el repositorio en el
   servidor y valide categorías, slugs y precios. La primera exportación requiere
   conciliar cada slug con el catálogo estático. Conservar de los datos actuales
   los atributos adicionales que necesita la web (resumen, usos e ilustración) y
   completar los nuevos con el dueño. Generar una salida estática que excluya los
   ocultos y las bajas verificadas. Una lectura fallida de Sheets debe abortar
   la exportación, sin afectar el catálogo publicado.
3. Revisar el diff y la vista previa antes de aprobar el cambio. Recién con esa
   aprobación, recompilar y publicar. El navegador seguiría sirviendo el catálogo
   estático, sin consultar Sheets ni recibir credenciales.

### Reporte mensual

Abre **Reporte mensual** en la barra lateral o en **Más** desde el celular.
Elige un mes y pulsa **Ver mes**. Para guardar una copia usa **Imprimir o guardar PDF**
y elige PDF en el diálogo de impresión. El documento indica si se generó en demo.

- Se usa el mes calendario de Ecuador. Las solicitudes cuentan por fecha de recepción,
  cualquiera sea su estado actual. Para Web se desglosa la fuente del enlace.
- Cada código cuenta una vez por mes de envío, con el total en centavos de la última
  versión enviada ese mes. Los cierres se cuentan por fecha de respuesta. Ganado suma
  las aceptadas y perdidas cuenta las rechazadas. Una cotización vencida puede renovarse.
  La tasa es aceptadas sobre aceptadas más rechazadas. Sin respuestas se indica «Sin cierres».
- Seguimientos vencidos cuenta los pendientes o pospuestos con fecha programada en
  el mes elegido y anterior a hoy. Refleja el estado actual de la agenda.
- Las listas muestran hasta cinco productos y categorías por número de solicitudes.
  Se buscan nombres completos del catálogo actual en las descripciones, ignorando
  mayúsculas, tildes y puntuación. Se incluye la categoría de cada producto reconocido.
  Cada nombre cuenta una vez por solicitud. Abreviaturas y descripciones genéricas
  pueden quedar sin identificar porque las solicitudes guardan texto libre.

## Cómo está armado

```
src/app/(sitio)/…            sitio público (mismas URLs de siempre, con su cabecera y pie)
src/app/panel/               panel: layout propio, sin animaciones ni scripts del sitio
  acciones.ts                acciones de servidor; cada una vuelve a comprobar la sesión
src/components/panel/        formularios y piezas de la interfaz del panel
src/lib/electroflow/
  domain.ts                  reglas del negocio (sin dependencias, probado con npm test)
  store/memory.ts            datos en memoria (modo demostración y pruebas)
  store/demo.ts              datos ficticios: clientes, solicitudes, cotizaciones, trabajos
  store/sheets.ts            Google Sheets por medio de Apps Script
  auth/                      contraseña (scrypt), sesión firmada (HMAC), límite de intentos
  server.ts                  elige el modo, entrega el repositorio y maneja la sesión
src/proxy.ts                 primera barrera de /panel; pide que no se indexe ni guarde en caché
integrations/google-sheets/Code.gs   API de tablas protegida por clave
```

Hay **una sola lógica del negocio**, en TypeScript. Las solicitudes que llegan desde la
web (`/api/leads`) pasan por la misma función que usa el panel (`registrarLeadWeb`), así
que se aplican las mismas reglas de teléfono, cliente repetido y código repetido.
Apps Script solo lee y escribe filas.

> Cambio respecto del documento de la Fase 2: allí se proponía que Apps Script
> deduplicara y que hubiera dos claves (una para la web y otra para el panel).
> Se simplificó a una lógica y una clave (`LEADS_WEBHOOK_SECRET`), porque las dos
> partes corren en el mismo servidor. Así no hay reglas repetidas en dos lenguajes.

### Modos

| Modo | Cuándo | Datos |
| --- | --- | --- |
| `sheets` | Están `LEADS_WEBHOOK_URL` y `LEADS_WEBHOOK_SECRET` | Google Sheets del negocio |
| `demo` | `ELECTROFLOW_DEMO=1`, o en desarrollo (`npm run dev`) | Ficticios, en memoria; se pierden al reiniciar |
| `sin-configurar` | Producción sin las variables | El panel muestra qué falta; `/api/leads` responde 503 |

En modo demostración, si no hay `PANEL_PASSWORD_HASH`, la contraseña es `wasi-demo`.
Con un hash cargado, esa contraseña deja de funcionar.

## Instalación

Nada de esto tiene costo. Se hace con el dueño y su cuenta de Google.

1. **Planilla.** Seguir el encabezado de `integrations/google-sheets/Code.gs`
   (hoja nueva, pegar el script, propiedad `SECRET`, ejecutar `instalar`, implementar
   como aplicación web). Las pestañas Clientes, Solicitudes, Cotizaciones, Ítems,
   Seguimientos, Trabajos, Productos, Historial y Config se crean solas la primera vez que el sitio se conecta.
   En Config se pueden cambiar `iva_pct`, `validez_dias`, `dias_seguimiento` y
   `condiciones` (texto por defecto de las cotizaciones). Los montos se ven en dólares.
2. **Contraseña del dueño.** En la carpeta del proyecto:
   ```bash
   npm run panel:clave
   ```
   Pide la contraseña dos veces sin mostrarla y entrega `PANEL_PASSWORD_HASH` y
   `PANEL_SESSION_SECRET`. La contraseña no se guarda en ningún lado.
3. **Variables del servidor** (en el alojamiento, nunca en el repositorio):

   | Variable | Valor |
   | --- | --- |
   | `LEADS_WEBHOOK_URL` | URL `/exec` del Apps Script |
   | `LEADS_WEBHOOK_SECRET` | La misma clave `SECRET` del Apps Script |
   | `PANEL_PASSWORD_HASH` | Salida de `npm run panel:clave` |
   | `PANEL_SESSION_SECRET` | Salida de `npm run panel:clave` (32 caracteres o más) |
   | `ELECTROFLOW_DEMO` | Solo para una demostración pública: `1` |

4. **Prueba:** entrar a `/panel`, crear una solicitud y ver la fila en la planilla;
   pedir una cotización desde la web y comprobar que aparece en "Hoy" y llega el correo.

Para probar en la computadora sin Google: `npm run dev` y abrir
`http://localhost:3000/panel` (contraseña `wasi-demo`).

## Seguridad

- La contraseña se guarda solo como hash scrypt. La sesión es una cookie `httpOnly`,
  `SameSite=Strict`, limitada a `/panel`, firmada y con vencimiento de 7 días.
- `src/proxy.ts` frena a quien no tiene sesión; además cada página y cada acción del
  panel vuelve a comprobarla en el servidor.
- 5 contraseñas equivocadas en 15 minutos bloquean esa IP por 15 minutos.
- `/panel` y `/api/` no se indexan (`robots.ts`, cabecera `X-Robots-Tag`) y el service
  worker no los guarda.
- La URL y la clave de Apps Script solo existen en el servidor. Los textos que empiezan
  con `=`, `+`, `-` o `@` se guardan con un apóstrofo para que la planilla no los
  ejecute como fórmula.

## Límites conocidos

- **Planilla, no base de datos.** Cada lectura tarda 1 a 3 segundos; el panel guarda
  5 segundos de caché. Alcanza para un negocio con decenas de pedidos por día.
- Si dos solicitudes web con el mismo código llegan en el mismo segundo, podrían
  quedar dos filas. Es muy poco probable (el código se genera al azar en el navegador).
- Si el dueño agrega clientes a mano en la planilla, el correlativo `CLI-` puede chocar.
  Conviene cargar clientes siempre desde el panel.
- El límite de intentos vive en la memoria del servidor: se reinicia si el servidor se
  reinicia. En alojamientos con varias instancias, cada una cuenta por separado.
- Guardar una cotización escribe la fila de la cotización y luego sus ítems (acción
  `replace`, que borra y vuelve a escribir los ítems de esa versión). No es atómico: si
  Google falla entre los dos pasos, el panel muestra el error y basta con guardar de nuevo.
- Si el dueño edita a mano la pestaña Ítems, los totales de la cotización no se recalculan
  hasta volver a guardarla desde el panel.
- El código de Apps Script no se probó contra Google desde aquí: se probó el protocolo
  con una imitación (`tests/electroflow-sheets.test.mjs`). Hay que probarlo al instalar.
- La vista previa estática (`scripts/build-preview.mjs`) no incluye el panel, porque
  necesita servidor; ahí "Sigue tu pedido" muestra un avance de ejemplo marcado como tal. Para mostrarlo se usa `next start` con `ELECTROFLOW_DEMO=1`.
- Los indicadores se calculan leyendo toda la planilla en cada carga (1 a 3 segundos con
  Google Sheets). Con miles de filas convendrá una base de datos.
- Los trabajos tienen día, no hora. En el celular, Trabajos, Clientes, Productos e Indicadores están
  bajo "Más" (un toque extra) para que la barra inferior siga siendo cómoda.
- Alojamiento: el plan gratuito de Vercel no permite uso comercial. Está por decidir.

## Verificación

```bash
npm test            # reglas del negocio, sesión, contraseña y protocolo de la planilla
npx tsc --noEmit
npm run build
```
