# Sistema de captación de clientes (etapa 1)

La página no termina en un botón de WhatsApp: cada pedido queda registrado con
un código, el dueño recibe un aviso y lo sigue hasta venderlo.

```
Origen (QR, Google, Facebook…) → Página (lista, calculadora solar, formularios)
  → "Antes de abrir WhatsApp": nombre, comunidad, permiso → código WASI-XXXXX
      ├─ /api/leads → Apps Script → Google Sheets (fila nueva + correo al dueño)
      └─ WhatsApp con el mensaje listo y el código en la primera línea
```

## Cómo funciona en el código

| Pieza | Archivo | Qué hace |
| --- | --- | --- |
| Núcleo | `src/lib/leads/core.ts` | Código WASI, tipo de solicitud, mensaje, validación, anti-fórmulas, origen. Sin dependencias; probado con `npm test`. |
| Puerta | `src/components/leads/LeadGate.tsx` | Intercepta todo enlace a `wa.me/<número del negocio>`, pide datos la primera vez, registra y abre WhatsApp. `data-lead="off"` lo desactiva en un enlace; `data-lead-kind` fija el tipo. |
| Origen | `src/lib/leads/origin.ts`, `src/data/channels.ts` | Guarda de dónde vino el visitante (primer origen, 30 días): `?o=canal`, `utm_*`, anuncios o sitio de referencia. |
| Registro | `src/app/api/leads/route.ts` | Valida, frena spam (tamaño, campo trampa, origen, 8 solicitudes cada 10 min por IP) y reenvía a Google Sheets. La URL y la clave quedan solo en el servidor. |
| Planilla | `integrations/google-sheets/Code.gs` | Agrega la fila con estado "Nuevo", avisa por correo y arma la pestaña Resumen. |
| Analítica | `src/lib/analytics.ts`, `src/components/leads/Analytics.tsx` | Eventos `add_to_list`, `open_lead_form`, `generate_lead`, `open_whatsapp`. Sin IDs no carga nada. Nunca envía nombre, teléfono ni mensaje. |
| Privacidad | `src/app/privacidad/page.tsx` | Aviso según la Ley Orgánica de Protección de Datos Personales. El dueño debe revisarlo. |
| QR | `scripts/make-qr.mjs` | `npm run qr -- https://dominio` crea un QR por canal en `./qr`. |

La vista previa estática no tiene servidor: ahí el código y el mensaje funcionan,
pero el registro en la planilla queda apagado (no se simula).

## Puesta en marcha (con el dueño)

Nada de esto tiene costo mensual. Requiere la cuenta de Google del negocio.

1. **Planilla.** Seguir los pasos del encabezado de `integrations/google-sheets/Code.gs`.
   Queda una URL `/exec` y una clave.
2. **Variables del servidor** (en el alojamiento, nunca en el código):
   - `LEADS_WEBHOOK_URL` = URL `/exec` del Apps Script
   - `LEADS_WEBHOOK_SECRET` = la misma clave `SECRET` del Apps Script
   - `NEXT_PUBLIC_GA_ID` = ID de Google Analytics 4 (`G-…`), opcional
   - `NEXT_PUBLIC_META_PIXEL_ID` = ID del píxel de Meta, opcional
3. **Prueba:** pedir una cotización desde el celular y comprobar la fila nueva y el correo.
4. **QR:** con el dominio definitivo, `npm run qr -- https://dominio` e imprimir.

## WhatsApp Business (en el teléfono del negocio)

- **Etiquetas** iguales a los estados de la planilla: Nuevo, Cotizado, Vendido, Perdido.
- **Mensaje de bienvenida:** "Hola, gracias por escribir a WASI Electricidad. Ya recibimos tu solicitud y te respondemos en breve."
- **Mensaje de ausencia** fuera del horario (cuando el dueño confirme el horario).
- **Respuestas rápidas** sugeridas: `/ubicacion` (dirección y mapa), `/cotizacion` (pide lo que falta para cotizar), `/retiro` (cuándo pasar a retirar), `/solar` (preguntas para la visita técnica).
- Al responder, buscar el código WASI en la planilla y cambiar el estado.

## Perfil de Google Business

Lo crea o reclama el dueño en business.google.com: nombre, categoría, dirección,
teléfono, fotos reales del local, sitio web con `?o=google-perfil`. Cuando esté
verificado, cargar en `src/data/business.ts` el enlace del perfil y el de
"escribir una reseña".

## Lo que queda para la etapa 2

Recordatorios automáticos (cotizaciones sin respuesta, mantenimientos solares),
panel privado en la página, pedido de reseña después de cada venta y remarketing.
