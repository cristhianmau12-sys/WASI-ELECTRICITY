import type { NextConfig } from "next";
import { business } from "./src/data/business";

/**
 * PREVIEW_EXPORT=1 genera una versión estática para vista previa
 * (scripts/build-preview.mjs la adapta para servirse desde cualquier ruta).
 */
const preview = process.env.PREVIEW_EXPORT === "1";
const isDev = process.env.NODE_ENV === "development";

/**
 * Política de seguridad de contenido (CSP).
 * - 'unsafe-inline' en scripts es necesario sin nonces: las páginas son estáticas (Cache Components)
 *   y Next.js incrusta scripts en línea. Ver node_modules/next/dist/docs/app/guides/content-security-policy.md.
 * - frame-src: el mapa de Google Maps en Contacto e Inicio.
 * - GA4 y el píxel de Meta suman sus dominios solo si NEXT_PUBLIC_GA_ID / NEXT_PUBLIC_META_PIXEL_ID
 *   están definidos al compilar. El registro en Google Sheets va por el servidor (/api/leads),
 *   así que el navegador no necesita permiso para Apps Script.
 */
/** Dominios de terceros que se suman solo si su ID está configurado (ver docs/sistema-captacion.md). */
const ga = !!process.env.NEXT_PUBLIC_GA_ID;
const pixel = !!process.env.NEXT_PUBLIC_META_PIXEL_ID;
const extra = (list: [boolean, string][]) =>
  list
    .filter(([on]) => on)
    .map(([, d]) => ` ${d}`)
    .join("");

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${extra([[ga, "https://www.googletagmanager.com"], [pixel, "https://connect.facebook.net"]])}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${extra([[ga, "https://*.google-analytics.com https://*.googletagmanager.com"], [pixel, "https://www.facebook.com"]])}`,
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}${extra([[ga, "https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com"], [pixel, "https://www.facebook.com https://connect.facebook.net"]])}`,
  "frame-src https://www.google.com",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // El sitio no usa cámara, micrófono, ubicación ni pagos.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  // La exportación estática de la vista previa no admite Cache Components.
  env: { NEXT_PUBLIC_REL_ASSETS: preview ? "1" : "" },
  cacheComponents: !preview,
  partialPrefetching: !preview,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  ...(preview
    ? { output: "export", trailingSlash: true, assetPrefix: ".", images: { unoptimized: true } }
    : {
        // Las cabeceras solo aplican con servidor (next start, Vercel); la exportación estática no las usa.
        // http:// → https:// solo en el dominio real (en local o en una red de prueba no hay certificado).
        // El alojamiento avisa el protocolo original en x-forwarded-proto; HSTS cubre las visitas siguientes.
        async redirects() {
          const host = new URL(business.siteUrl).hostname.replaceAll(".", "\\.");
          return [
            {
              source: "/:path*",
              has: [
                { type: "header" as const, key: "x-forwarded-proto", value: "http" },
                { type: "host" as const, value: `(?:www\\.)?${host}` },
              ],
              destination: `${business.siteUrl}/:path*`,
              permanent: true,
            },
          ];
        },
        async headers() {
          return [
            { source: "/:path*", headers: securityHeaders },
            // El service worker debe revisarse en cada visita para que las correcciones lleguen a todos.
            { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] },
          ];
        },
      }),
};

export default nextConfig;
