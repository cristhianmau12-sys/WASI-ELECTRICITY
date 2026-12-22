# WASI Electricidad: sitio web

Sitio comercial de **WASI Electricidad** (Shushufindi, Sucumbíos, Ecuador): catálogo conectado a WhatsApp, energía solar, servicios, nosotros, marcas y contacto, con secuencias de animación controladas por el scroll.

## Tecnología

- Next.js 16 (App Router, páginas estáticas) + React 19 + TypeScript
- Tailwind CSS 4
- GSAP + ScrollTrigger para las secuencias de scroll con desplazamiento nativo
- Sistema de captación: cada consulta por WhatsApp lleva un código WASI y se registra mediante `/api/leads`. Ver [docs/sistema-captacion.md](docs/sistema-captacion.md)
- ElectroFlow: panel privado del dueño en `/panel` (clientes, solicitudes, cotizaciones, seguimientos, trabajos e indicadores con exportación CSV, con Google Sheets como almacenamiento) y la página pública `/pedido` ("Sigue tu pedido"). Ver [docs/electroflow.md](docs/electroflow.md)

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # compilación de producción
npm start
npm test         # pruebas de captación y de ElectroFlow
npm run panel:clave              # genera la contraseña del panel /panel
npm run qr -- https://dominio    # QR por canal en ./qr
node scripts/build-preview.mjs   # vista previa estática en ./preview (sin el panel, que necesita servidor)
```

## Dónde se editan los contenidos

| Archivo | Contenido |
|---|---|
| `src/data/business.ts` | Nombre, dirección, teléfono, WhatsApp, correo, horario, dominio |
| `src/data/catalog.ts` | Categorías y productos (fotos, especificaciones, precio opcional) |
| `src/data/services.ts` | Servicios |
| `src/app/(sitio)/marcas/page.tsx` | Marcas confirmadas |

Para agregar la foto real de un producto, guárdala en `public/productos/` y pon la ruta en el campo `image` del producto. Si no hay foto, se muestra una ilustración.

## Información pendiente del propietario

Nada de esto se inventó. Hasta que se confirme, el sitio usa estas soluciones:

- [ ] **WhatsApp**: se usa el teléfono publicado en Facebook (098 506 9761). Confirmar que atiende WhatsApp.
- [ ] **Horario**: oculto. Se muestra "Escríbenos antes de tu visita". Completar `hours` en `business.ts`.
- [ ] **Logotipo vectorial**: el ícono y el rótulo están redibujados a partir de la foto de la fachada.
- [ ] **Fotos reales** de fachada, interior, productos e instalaciones.
- [ ] **Categorías marcadas "Por confirmar"** (cables, interruptores, protecciones, herramientas, accesorios).
- [ ] **Otras marcas** además de Sylvania.
- [ ] **Servicios adicionales** (instalaciones eléctricas, automatización, etc.) y zona de cobertura.
- [ ] **Precios**: no se muestran. Se pueden agregar con el campo `price`.
- [ ] **Términos y privacidad** (`/terminos`, `/privacidad`): confirmar garantía, cambios, pagos y envíos, y hacerlos revisar por un abogado.
- [ ] **Dominio**: `siteUrl` en `business.ts` (se usa para SEO y el mapa del sitio).

## Accesibilidad y rendimiento

- Con "reducir movimiento" activado, el sitio muestra todo el contenido sin animaciones ni scroll suave.
- En celulares, el catálogo de categorías usa deslizamiento nativo en lugar de la secuencia anclada.
- Todo el texto y los botones están en el HTML, así que funcionan aunque fallen las animaciones.

## Seguridad, SEO y modo sin conexión

- **Cabeceras HTTP** (`next.config.ts`): CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` y HSTS. Solo aplican con servidor (`next start` o Vercel). **Si se agrega un servicio externo** (analítica, píxel de Meta, envío a Google Apps Script), hay que sumar su dominio a la CSP o el navegador lo bloqueará.
- **Vista previa al compartir**: cada página arma su título, descripción e imagen con `withSeo()` (`src/lib/seo.ts`). La imagen es `public/og-wasi.jpg` (foto real del local, 1200×630).
- **Datos estructurados**: negocio (`layout.tsx`), producto y migas de pan (`producto/[slug]`), preguntas frecuentes (`Faq.tsx`). Se serializan con `jsonLdString()`.
- **Service worker** (`public/sw.js`): al cambiarlo, subir `VERSION` para descartar la caché anterior. No guarda los datos de navegación interna de Next (RSC).
- **Paneles modales**: usar `useDialog()` (`src/lib/useDialog.ts`) para foco, Escape y bloqueo de scroll.
- Miniaturas de categoría: `public/img/cat-*-160.webp` (160×160).

## Verificación

Antes de publicar: `npm test`, `npx tsc --noEmit` y `npm run build` sin errores. Si se vuelve a probar con `next start` después de `build-preview.mjs`, ejecutar `npm run build` otra vez (la vista previa deja una compilación de exportación estática).

## Publicación

Se puede publicar en Vercel o Netlify conectando este repositorio, sin configuración adicional.
