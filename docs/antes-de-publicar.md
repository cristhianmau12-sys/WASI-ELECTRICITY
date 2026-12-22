# Antes de publicar: 20 puntos

Revisado el 2026-12-22 con Chromium en las 32 páginas públicas (320, 390 y 1440 px), axe-core y Lighthouse.

| # | Punto | Estado | Dónde |
|---|---|---|---|
| 1 | Página de privacidad | Existía, ampliada con cookies | `/privacidad` |
| 2 | Términos y condiciones | **Nueva** | `/terminos` |
| 3 | Secretos fuera del front | Verificado: ninguno en `.next/static` ni en la repo | `.env.example` |
| 4 | Forzar HTTPS | **Nuevo**: redirección 308 en el dominio real, más HSTS | `next.config.ts` |
| 5 | Aviso de cookies | **Nuevo**: nada de terceros sin permiso, se puede cambiar desde el pie | `src/lib/consent.ts` |
| 6 | Títulos para Google | Corregidos los largos; sin repetidos | `src/lib/seo.ts` |
| 7 | Imagen al compartir | Ya estaba | `public/og-wasi.jpg` |
| 8 | Favicon | Ya estaba | `src/app/icon.svg` |
| 9 | Sitemap y robots.txt | Ya estaban; se sumó `/terminos` | `src/app/sitemap.ts`, `robots.ts` |
| 10 | Texto alternativo | Verificado: ninguna imagen sin `alt` | |
| 11 | Comprimir imágenes | 22 fotos: 4,4 → 2,8 MB | `public/img` |
| 12 | Velocidad de carga | Lighthouse móvil local: 97 a 99, LCP 2,1 s (meta: menos de 2,5 s) | |
| 13 | Contraste de color | Verificado: 0 fallas AA en axe | |
| 14 | Versión móvil | Corregido el desborde a 320 px en 4 páginas | |
| 15 | Página 404 propia | Existía; ahora con título propio | `src/app/not-found.tsx` |
| 16 | Enlaces rotos | Verificado: 0 internos rotos | |
| 17 | Validar formularios | Se sumó el teléfono y el foco en el error en Contacto | `ContactForm.tsx` |
| 18 | Antispam | Campo trampa y límite por IP ya estaban; se sumó Origin obligatorio y filtro de enlaces | `api/leads/route.ts` |
| 19 | Analítica | Código listo; **faltan los ID del dueño** | `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID` |
| 20 | Un botón claro | "Cotizar" como acción principal de la portada | `Inmersiva.tsx` |

## Falta para publicar

- Que el dueño confirme garantía, cambios, pagos y envíos, y que un abogado revise `/terminos` y `/privacidad`.
- Dominio y alojamiento definitivos; ahí comprobar HTTPS en vivo.
- Crear GA4 (y el píxel, si se usan anuncios) y cargar los ID antes de compilar.
