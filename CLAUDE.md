# CLAUDE.md: contexto del proyecto WASI

Este archivo da el contexto mínimo para que cualquier asistente (Claude, Cursor, Copilot u otro) trabaje en esta repo sin preguntar lo que ya se decidió. `AGENTS.md` apunta acá. Historial de cambios en `docs/BITACORA.md`. Detalle técnico en `README.md`, `docs/sistema-captacion.md` y `docs/electroflow.md`.

> **REGLA OBLIGATORIA PARA TODO AGENTE DE IA (Claude, Codex, Cursor, Copilot u otro):**
> 1. Cada cambio que hagas se anota en [`docs/BITACORA.md`](docs/BITACORA.md), en el mismo commit o PR: fecha, agente/herramienta, rama/PR, qué cambió, archivos tocados, por qué, y pendientes o riesgos. Sin excepciones, por chico que sea.
> 2. Si el cambio afecta el contexto (convenciones, estructura, estado de PRs, plan), actualizá también `CLAUDE.md`.
> 3. Antes de empezar, leé las últimas entradas de la bitácora para saber qué hicieron los otros agentes.

## Qué es

Sitio comercial de **WASI Electricidad**, tienda de materiales eléctricos y energía solar en Shushufindi (Sucumbíos, Ecuador). Es una propuesta que todavía se presentará al dueño del local para venderle el servicio, así que tiene que verse terminada y profesional.

Tres piezas en una sola app Next.js:

1. **Sitio público**: inicio, catálogo, producto, energía solar, servicios, herramientas, nosotros, marcas, contacto. Catálogo conectado a WhatsApp (el mensaje incluye el producto). Sin pagos ni carrito real.
2. **Sistema de captación**: cada consulta por WhatsApp pasa por un paso "tus datos", recibe un código `WASI-XXXXX` y se registra vía `/api/leads` en Google Sheets (Apps Script). Ver `docs/sistema-captacion.md`.
3. **ElectroFlow**: panel privado del dueño en `/panel` (clientes, solicitudes, cotizaciones con versiones, seguimientos, trabajos, indicadores, exportación CSV) y página pública `/pedido` ("Sigue tu pedido", código WASI + últimos 4 dígitos del teléfono). Ver `docs/electroflow.md`.

Concepto creativo: "La energía llega a casa" (*wasi* significa casa en kichwa).

## Stack

- Next.js 16 (App Router, páginas estáticas, Cache Components), React 19, TypeScript.
- Tailwind CSS 4. GSAP + ScrollTrigger para animaciones de scroll con desplazamiento nativo. Las fuentes latinas se sirven con next/font/local desde src/app/fonts, con licencias incluidas.
- `lucide-react` para íconos. No agregar dependencias sin una razón clara.
- Node 22. Pruebas con `node --test` (sin framework).
- **Next 16 tiene cambios incompatibles con versiones anteriores**: antes de escribir código de Next, leer la guía en `node_modules/next/dist/docs/` (ver bloque de `AGENTS.md`).

## Comandos

```bash
npm install
npm run dev                      # http://localhost:3000
npm run build && npm start       # producción local
npm test                         # pruebas de captación y ElectroFlow (tests/*.test.mjs)
npm run panel:clave              # genera PANEL_PASSWORD_HASH y PANEL_SESSION_SECRET
ELECTROFLOW_DEMO=1 npm start     # panel con datos ficticios, contraseña wasi-demo
node scripts/build-preview.mjs   # vista previa estática en ./preview (sin el panel)
npm run qr -- https://dominio    # QR por canal con UTM
```

Variables de entorno en `.env.example`. Nunca subir `.env*` con valores reales.

## Estructura

```
src/app/(sitio)/        páginas públicas (grupo de rutas; las URLs no llevan "sitio")
src/app/panel/          ElectroFlow (login en ingresar/, acciones de servidor en acciones.ts)
src/app/api/leads       registro de solicitudes  ·  src/app/api/pedido  consulta "Sigue tu pedido"
src/components/         home/, catalog/, solar/, tools/, leads/, panel/, pedido/, layout/, ui/, motion/
src/data/*.ts           contenido editable: business, catalog, services, faq, installs, photos, nav
src/lib/electroflow/    domain.ts (reglas de negocio), store/ (Repositorio: memoria y Sheets), auth/
src/lib/leads/          núcleo de captación (código WASI, origen, perfil)
src/lib/                whatsapp.ts, seo.ts, useDialog.ts, analytics.ts, dueno.ts
src/proxy.ts            protege /panel
integrations/google-sheets/Code.gs   API genérica de tablas en Apps Script
public/sw.js            service worker (PWA)
tests/                  pruebas node --test
```

## Convenciones y trampas conocidas

- **Una sola lógica de negocio en TypeScript**: `/api/leads` → `registrarLeadWeb` vía el Repositorio. `Code.gs` solo guarda y lee tablas. Un único secreto: `LEADS_WEBHOOK_SECRET`.
- **Pruebas importan `.ts` directo**: entre módulos del proyecto usar solo `import type`; no usar *parameter properties* de TS.
- **Dinero en centavos enteros**. IVA 15 % configurable.
- **Autenticación del panel**: un solo dueño. Hash `scrypt:N:r:p:salt:hash` separado por `:` (el cargador de `.env` de Next rompe los `$`). Cookie firmada con HMAC; `proxy.ts` más verificación en cada acción de servidor. `exigirSesion` llama a `await connection()`.
- **Modo dueño en el sitio público**: cookie no-httpOnly `ef_dueno` como pista; la barra (`components/layout/OwnerBar.tsx`) solo aparece si `/panel/resumen` lo confirma. Las páginas públicas siguen estáticas.
- **CSP en `next.config.ts`** (sin nonce). Cualquier servicio externo (GA4, píxel de Meta, Apps Script) necesita su dominio en la CSP o queda bloqueado.
- **Permiso de cookies** (`src/lib/consent.ts`, `CookieNotice.tsx`): nada de terceros se carga sin `useConsent() === "todo"`. Todo servicio externo nuevo debe respetarlo y sumarse a `/privacidad#cookies`.
- **Modales**: usar siempre `src/lib/useDialog.ts` (foco, Escape, bloqueo de scroll compartido mediante useScrollLock).
- **SEO**: envolver la metadata de cada página con `withSeo()` (`src/lib/seo.ts`); JSON-LD con `jsonLdString()`.
- **Service worker**: subir `VERSION` en `public/sw.js` al cambiarlo; nunca cachear respuestas RSC (`_rsc`).
- **Vista previa y WhatsApp**: `destinoWhatsApp()` (`src/lib/whatsapp.ts`) quita el número del negocio cuando `NEXT_PUBLIC_VISTA_PREVIA=1`, para no escribirle al dueño en las pruebas. El buscador del inicio y del catálogo comparten `src/lib/buscar.ts`.
- **`window.open(url, "_blank", "noopener")` siempre devuelve null**: no usar esa opción; poner `w.opener = null`.
- **Vista previa estática**: `build-preview.mjs` aparta `src/app/panel`, `src/components/panel` y `src/proxy.ts`. Después de correrlo, volver a hacer `npm run build` antes de `next start`. Antes de re-probar con `next start`, matar el servidor anterior (`pkill -f next-server`) o sirve chunks viejos.
- **Contraste**: blanco sobre el naranja de marca no pasa AA; los botones usan el naranja oscuro (`wasi-deep`).
- Inicio en `src/app/(sitio)/page.tsx`: portada inmersiva (esquina 3D y lámparas) y cinco secciones de venta en `src/components/home/ventas/`: buscar, cambio de foco a LED, solar, ayuda y visita al local. El contacto cierra en Footer.
- **Efectos de `ventas/`**: solo CSS ligado al scroll (`ventas.css`, `view-timeline`), sin JavaScript, moviendo `transform` y `opacity`. El estado base es el final encendido (navegadores sin soporte y movimiento reducido). Un ancestro con `overflow: hidden` rompe la línea de tiempo: usar `overflow: clip`.
- **Portada inmersiva** en `src/components/home/inmersiva/`: `Inmersiva.tsx` tiene el HTML, `portada.ts` y `lamparas.ts` el WebGL2 (sin dependencias), `productos.ts` los ejemplos, `escena.json` las posiciones. Imágenes en `public/img/inmersiva/`; al reemplazarlas, copiar también `scene.json` y subir `VERSION` en `util.ts` (el service worker guarda `/img/`). Se generan con `demos/portada-inmersiva/fuentes-3d/`. La primera imagen es fija para no retrasar la carga; sin WebGL o con movimiento reducido quedan imágenes quietas.
- Verificar el inicio a 390, 1366 × 650 (notebook) y 1440 px, y LCP móvil menor de 2,5 s.

## Reglas de diseño y contenido

- **No inventar información**: ni precios, ni especificaciones, ni marcas, ni stock, ni testimonios, ni reseñas, ni certificaciones, ni urgencia o escasez falsa. Lo no confirmado se marca como pendiente. Pendientes del dueño en `README.md`.
- Marca confirmada en el sitio: solo Sylvania (otras vistas en el local aún sin confirmar).
- **Ventas primero**: categorías y productos destacados justo después del hero; textos cortos, técnicos y prácticos. La "experiencia" de scroll acompaña, no estorba. Usar "Productos destacados", nunca "más vendidos" sin datos.
- **Fachada real**: el local es una **esquina** con franja naranja que la rodea y el letrero repetido en ambos lados. Toda imagen o ilustración del local debe respetar la foto real. Nada de fotos de IA que simulen el interior. Preferir fotos reales y gráficos dibujados; imágenes de IA solo como relleno temporal marcado "Ejemplo".
- **Identidad**: colores del logo real, azul casa `#154A9A` y naranja `#EC6631` (token de marca `#E85F2C`), tinta azul marino y grises fríos, sin beige. Títulos en Plus Jakarta Sans; Archivo ancho solo en logo y letrero (`font-sign`).
- "Wasi significa casa" aparece una sola vez (Nosotros).
- Evitar grandes espacios vacíos y carruseles horizontales anclados.
- Los trabajos eléctricos se presentan como servicio de personal calificado; nada de instrucciones para que el cliente instale por su cuenta.
- Accesibilidad: respetar "reducir movimiento"; todo el texto y botones deben estar en el HTML.

## Estado actual (diciembre 2026)

Cadena de PRs abiertos, ninguno fusionado. Orden de integración: por número, 1 → 2 → 3 → …

| PR | Rama | Contenido |
|---|---|---|
| 1 | `claude/project-thread-kk8v9c` | Primera versión del sitio (base `main`) |
| 2 | `claude/project-thread-zoglil` | Auditoría técnica, seguridad, SEO, accesibilidad |
| 3 | `claude/project-thread-tj4nqz` | Sistema de captación |
| 4 | `claude/project-thread-izuxra` | Rediseño visual premium (colores del logo real) |
| 5 | `claude/project-thread-vayyf9` | ElectroFlow fases 3 a 5 |
| 6 | `claude/project-thread-82hjdj` | Contexto para agentes (`CLAUDE.md`, `AGENTS.md`, `docs/BITACORA.md`) |
| 7 | `claude/project-thread-avzyxf` | Catálogo: 11 productos vistos en Facebook (sin precios) |
| 8 a 13 | ver `docs/BITACORA.md` | Portada en seis bloques, diseño, WOW, imágenes, ElectroFlow Pro e identidad del panel |
| 14 | `claude/project-thread-szy95v` | Lista previa a publicar (términos, cookies, HTTPS) |
| 15 | `claude/project-thread-pr1osk` | Portada inmersiva: esquina de WASI en 3D y navegación de lámparas |
| 16 | `claude/project-thread-w5lamh` | Inicio orientado a vender: cinco secciones nuevas con efectos de scroll |
| 17 | `codex/velocidad-wasi` | Velocidad y transiciones de la portada (base 16) |
| 18 | `claude/project-thread-zo36gz` | Pedido de punta a punta en el celular (base 16, en paralelo al 17) |

Cada PR se apoya en el anterior. Trabajo nuevo va sobre la rama del PR más reciente salvo que se indique otra cosa. Hosting y dominio sin decidir (Vercel Hobby no permite uso comercial). Google Sheets, GA4 y el píxel aún no están conectados: necesitan las cuentas del dueño.

## Plan pendiente

1. **ElectroFlow fase 6** (esperando aprobación): lista de precios guardados para cotizar rápido, prueba cronometrada de uso real, sección "Productos" en el panel (alimenta web y cotizaciones), gestión simple de administradores/moderadores (sin sistema de roles complejo), pruebas y guía para el dueño.
2. **Más adelante**: cuentas de clientes y personal, insignias de fidelidad basadas en compras reales (necesita base de datos real, verificación de correo y cumplimiento de la LOPDP de Ecuador).
3. **Plantilla reutilizable**: convertir sitio + captación + ElectroFlow en un producto configurable (marca, colores, WhatsApp, catálogo, vocabulario por rubro) para otros negocios pequeños, una vez que WASI tenga resultados.

## Forma de trabajo

- Entender la arquitectura y el código antes de editar. No romper lo que funciona.
- Verificar cada cambio: `npm run build` y `npm test` antes de darlo por bueno; probar en celular.
- Documentar los cambios (README o `docs/`) y **anotarlos siempre en `docs/BITACORA.md`**.
- Cambios prolijos y acotados a lo pedido; no agregar funciones que no aporten valor.
- **Preguntar antes** de acciones destructivas, de tocar credenciales o servicios externos y de cualquier despliegue a producción.
- Trabajar en ramas y abrir PR; no empujar a `main`.
- Comunicación con el usuario en español.
