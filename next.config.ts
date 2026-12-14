import type { NextConfig } from "next";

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
 * - Si se agregan servicios externos (analítica, píxel, formularios a Apps Script), sumar sus
 *   dominios en script-src / connect-src / img-src aquí, o el navegador los bloqueará.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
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
