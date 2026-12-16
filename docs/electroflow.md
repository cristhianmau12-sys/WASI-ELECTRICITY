# ElectroFlow: panel privado de gestión comercial

ElectroFlow es el panel del dueño dentro del mismo sitio, en `/panel`. Sirve para
registrar cada pedido, saber a quién falta responder y no perder clientes.
No reemplaza a WhatsApp: ordena lo que entra por WhatsApp, el local, el teléfono y la web.

Estado: **Fase 4 lista** (clientes, solicitudes, cotizaciones, seguimientos y
"Sigue tu pedido"). Trabajos y tablero de indicadores llegan en la Fase 5, reportes en la 6.

## Qué hace hoy

| Pantalla | Ruta | Para qué |
| --- | --- | --- |
| Hoy | `/panel` | Solicitudes sin responder, a quién contactar hoy, cotizaciones que piden acción y cuatro números del día. |
| Solicitudes | `/panel/solicitudes` | Lista con búsqueda (código, nombre, teléfono, comunidad, texto) y filtros por estado. |
| Nueva solicitud | `/panel/solicitudes/nueva` | Pedido que llegó por WhatsApp, el local o una llamada. |
| Detalle | `/panel/solicitudes/WASI-XXXXX` | Datos, cambio de estado con motivo, historial y enlace al WhatsApp del cliente. |
| Clientes | `/panel/clientes` y `/panel/clientes/CLI-0001` | Ficha, pedidos del cliente, aviso de posibles repetidos, edición de datos. |
| Cotizaciones | `/panel/cotizaciones` | Por enviar, esperando respuesta, aceptadas, cerradas. |
| Nueva cotización | `/panel/cotizaciones/nueva?solicitud=WASI-XXXXX` | Editor con ítems, descuento, IVA y totales en vivo. |
| Cotización | `/panel/cotizaciones/COT-2026-001` | Detalle, versiones (`?v=1`), estado, enviar por WhatsApp, seguimientos, historial. |
| Imprimir | `/panel/cotizaciones/COT-2026-001/imprimir` | Hoja A4 para imprimir o guardar como PDF desde el navegador. |
| Agenda | `/panel/agenda` | Seguimientos vencidos, de hoy y próximos; marcar hecho, posponer o cancelar. |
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

## Cómo está armado

```
src/app/(sitio)/…            sitio público (mismas URLs de siempre, con su cabecera y pie)
src/app/panel/               panel: layout propio, sin animaciones ni scripts del sitio
  acciones.ts                acciones de servidor; cada una vuelve a comprobar la sesión
src/components/panel/        formularios y piezas de la interfaz del panel
src/lib/electroflow/
  domain.ts                  reglas del negocio (sin dependencias, probado con npm test)
  store/memory.ts            datos en memoria (modo demostración y pruebas)
  store/demo.ts              8 clientes y 9 solicitudes ficticias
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
   Seguimientos, Historial y Config se crean solas la primera vez que el sitio se conecta.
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
- Alojamiento: el plan gratuito de Vercel no permite uso comercial. Está por decidir.

## Verificación

```bash
npm test            # reglas del negocio, sesión, contraseña y protocolo de la planilla
npx tsc --noEmit
npm run build
```
