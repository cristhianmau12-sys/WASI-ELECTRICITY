import type { Channel } from "@/lib/leads/core";

/**
 * Canales propios con enlace o QR. Cada uno se abre con `?o=<id>`, por ejemplo
 * https://wasielectricidad.com/?o=qr-local, y queda registrado como origen de
 * la solicitud. Los QR se generan con `npm run qr -- <dominio>`.
 */
export const channels: readonly Channel[] = [
  { id: "qr-local", label: "QR en el mostrador y la vitrina del local", source: "qr", medium: "qr" },
  { id: "qr-instalacion", label: "QR (sticker) en cada instalación solar", source: "qr", medium: "qr" },
  { id: "qr-factura", label: "QR en facturas y notas de venta", source: "qr", medium: "qr" },
  { id: "estado-whatsapp", label: "Estados de WhatsApp del negocio", source: "whatsapp", medium: "social" },
  { id: "facebook-post", label: "Publicaciones de Facebook", source: "facebook", medium: "social" },
  { id: "facebook-bio", label: "Botón o información de la página de Facebook", source: "facebook", medium: "social" },
  { id: "google-perfil", label: "Perfil de Google Business (sitio web)", source: "google", medium: "perfil" },
  { id: "electricistas", label: "Enlace para maestros electricistas", source: "electricistas", medium: "referido" },
];
