import type { IllustrationKey } from "./catalog";
import type { PhotoId } from "./photos";

/** Servicios verificados en Facebook. Agregar aquí los que confirme el propietario. */
export type Service = {
  slug: string;
  name: string;
  summary: string;
  description: string;
  benefits: string[];
  illustration: IllustrationKey;
  photo: PhotoId;
  photoPosition?: string;
  cta: string;
};

export const services: Service[] = [
  {
    slug: "instalacion-paneles-solares",
    name: "Instalación de paneles solares",
    summary: "Diseñamos e instalamos tu sistema solar.",
    description:
      "Evaluamos tu consumo, te recomendamos el sistema adecuado y nuestro personal lo instala en tu techo. Tu hogar o negocio tendrá luz incluso en tiempos difíciles.",
    benefits: ["Asesoría según tu consumo", "Instalación por personal calificado", "Cotización sin costo"],
    illustration: "solar",
    photo: "trabajo-techo",
    cta: "Quiero cotizar un sistema solar",
  },
  {
    slug: "asistencia-tecnica",
    name: "Asistencia técnica",
    summary: "Personal calificado para resolver tu necesidad eléctrica.",
    description:
      "Te acompañamos con asistencia técnica profesional. Cuéntanos qué necesitas y te orientamos sobre la solución y los materiales correctos.",
    benefits: ["Atención profesional", "Diagnóstico de tu necesidad", "Materiales adecuados"],
    illustration: "tool",
    photo: "real-dueno-tablero",
    photoPosition: "50% 15%",
    cta: "Necesito asistencia técnica",
  },
  {
    slug: "asesoria-y-cotizacion",
    name: "Asesoría y cotización",
    summary: "Te ayudamos a elegir antes de comprar.",
    description:
      "¿No sabes qué producto necesitas? Escríbenos con tu proyecto y te ayudamos a armar la lista de materiales y la cotización.",
    benefits: ["Atención cordial", "Recomendación de productos", "Respuesta directa por WhatsApp"],
    illustration: "fitting",
    photo: "real-local-noche",
    cta: "Quiero una cotización",
  },
];
