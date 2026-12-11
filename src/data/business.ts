/**
 * Datos del negocio.
 *
 * Todo lo que está aquí fue verificado en la página pública de Facebook de
 * WASI Electricidad el 10/12/2026, salvo los campos marcados con `pendiente`,
 * que deben confirmarse con el propietario antes de publicar el sitio.
 */
export const business = {
  name: "WASI Electricidad",
  shortName: "WASI",
  tagline: "La energía llega a casa",
  description:
    "Soluciones eléctricas confiables en Shushufindi: material eléctrico, iluminación, energía solar y asistencia técnica profesional.",
  owner: "Francisco Javier Reyes",
  address: {
    street: "Av. 11 de Julio y Río Aguarico",
    city: "Shushufindi",
    region: "Sucumbíos",
    country: "Ecuador",
    countryCode: "EC",
  },
  phoneDisplay: "098 506 9761",
  phoneE164: "+593985069761",
  /** pendiente: confirmar que este número atiende WhatsApp. */
  whatsapp: "593985069761",
  email: "wasielectricidad@hotmail.com",
  facebook: "https://www.facebook.com/profile.php?id=100076532610230",
  /** pendiente: horario de atención real. `null` oculta el horario en el sitio. */
  hours: null as null | { days: string; time: string }[],
  /** pendiente: dominio definitivo. */
  siteUrl: "https://wasielectricidad.com",
  /** pendiente: enlace del perfil de Google Business (lo crea o reclama el propietario). */
  googleProfile: null as null | string,
  /** pendiente: enlace "Escribir una reseña" de Google (g.page/r/...). Mientras sea null se usa Facebook. */
  googleReviewUrl: null as null | string,
  /** Zonas que atiende, para SEO local. pendiente: confirmar con el propietario. */
  areaServed: ["Shushufindi", "Sucumbíos", "Lago Agrio", "Joya de los Sachas", "Amazonía ecuatoriana"],
  mapsQuery: "Av. 11 de Julio y Río Aguarico, Shushufindi, Ecuador",
} as const;

export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  business.mapsQuery,
)}`;

export const mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(
  business.mapsQuery,
)}&output=embed`;
