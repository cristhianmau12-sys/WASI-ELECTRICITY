/**
 * Catálogo.
 *
 * `verified: true`  → aparece en publicaciones del negocio (Facebook).
 * `verified: false` → categoría habitual de una tienda eléctrica, mostrada como
 *                     "Por confirmar" hasta que el propietario la valide.
 *
 * No se publican precios, stock ni especificaciones que no estén confirmadas.
 * Para agregar un producto basta con sumar un objeto a `products`.
 */
import type { PhotoId } from "./photos";

export type IllustrationKey =
  | "solar"
  | "led"
  | "incandescent"
  | "cable"
  | "switch"
  | "breaker"
  | "tool"
  | "fitting";

export type Category = {
  slug: string;
  name: string;
  short: string;
  description: string;
  illustration: IllustrationKey;
  verified: boolean;
  /** Foto de la categoría (provisional hasta tener fotos del local). */
  photo?: PhotoId;
};

export type Product = {
  slug: string;
  name: string;
  category: string;
  brand?: string;
  summary: string;
  description: string;
  specs: { label: string; value: string }[];
  uses: string[];
  illustration: IllustrationKey;
  /** Ruta en /public cuando el propietario entregue la foto real. */
  image?: string;
  featured?: boolean;
  /** Solo si el propietario lo confirma. */
  price?: string;
};

export const categories: Category[] = [
  {
    slug: "iluminacion",
    name: "Iluminación",
    short: "Focos LED e incandescentes",
    description:
      "Focos LED de alta eficiencia para hogar, oficina y negocio, y focos incandescentes de uso especial.",
    illustration: "led",
    verified: true,
    photo: "cat-iluminacion",
  },
  {
    slug: "energia-solar",
    name: "Energía solar",
    short: "Paneles e instalación",
    description:
      "Paneles solares para que tu hogar o negocio tenga luz incluso cuando falla la red, con asesoría e instalación.",
    illustration: "solar",
    verified: true,
    photo: "cat-solar",
  },
  {
    slug: "cables-y-conductores",
    name: "Cables y conductores",
    short: "Para instalaciones eléctricas",
    description: "Cables y conductores para instalaciones residenciales y comerciales.",
    illustration: "cable",
    verified: false,
    photo: "cat-cables",
  },
  {
    slug: "interruptores-y-tomacorrientes",
    name: "Interruptores y tomacorrientes",
    short: "Placas y accesorios",
    description: "Interruptores, tomacorrientes y placas para cada ambiente.",
    illustration: "switch",
    verified: false,
    photo: "cat-interruptores",
  },
  {
    slug: "protecciones",
    name: "Tableros y protecciones",
    short: "Breakers y tableros",
    description: "Breakers, tableros y elementos de protección para tu instalación.",
    illustration: "breaker",
    verified: false,
    photo: "cat-protecciones",
  },
  {
    slug: "herramientas",
    name: "Herramientas",
    short: "Para el trabajo eléctrico",
    description: "Herramientas para electricistas y mantenimiento.",
    illustration: "tool",
    verified: false,
    photo: "cat-herramientas",
  },
  {
    slug: "accesorios",
    name: "Accesorios de instalación",
    short: "Todo lo que completa la obra",
    description: "Cajas, canaletas, terminales y accesorios para completar tu instalación.",
    illustration: "fitting",
    verified: false,
    photo: "cat-accesorios",
  },
];

export const products: Product[] = [
  {
    slug: "paneles-solares",
    name: "Paneles solares",
    category: "energia-solar",
    summary: "Energía propia para tu hogar o negocio, incluso cuando se va la luz.",
    description:
      "Paneles solares para generar tu propia energía limpia. En WASI te asesoramos para elegir la opción adecuada a tu consumo y nuestro equipo realiza la instalación. La cotización no tiene costo.",
    specs: [
      { label: "Uso", value: "Hogar y negocio" },
      { label: "Instalación", value: "Disponible" },
      { label: "Cotización", value: "Sin costo" },
    ],
    uses: ["Respaldo ante cortes de luz", "Ahorro en consumo", "Energía renovable"],
    illustration: "solar",
    featured: true,
  },
  {
    slug: "focos-led-sylvania",
    name: "Focos LED Sylvania",
    category: "iluminacion",
    brand: "Sylvania",
    summary: "Línea completa de 9 W a 80 W con alta eficiencia lumínica.",
    description:
      "Focos LED Sylvania para iluminar cada rincón de tu hogar, oficina o negocio. Una iluminación potente y eficiente que ahorra energía sin sacrificar brillo.",
    specs: [
      { label: "Marca", value: "Sylvania" },
      { label: "Potencias", value: "9 W a 80 W" },
      { label: "Eficiencia", value: "≈ 96 lm/W" },
      { label: "Tecnología", value: "LED" },
    ],
    uses: ["Hogar", "Oficina", "Locales comerciales"],
    illustration: "led",
    featured: true,
  },
  {
    slug: "foco-pollo-pollero-100w",
    name: "Foco incandescente “Pollo Pollero” 100 W",
    category: "iluminacion",
    summary: "Luz y calor para la crianza de aves.",
    description:
      "El clásico foco incandescente que, además de iluminar, genera el calor que necesitan los pollitos, gallinas y otras aves de corral. Ideal para criaderos y galpones.",
    specs: [
      { label: "Potencia", value: "100 W" },
      { label: "Tecnología", value: "Incandescente" },
      { label: "Uso", value: "Crianza de aves" },
    ],
    uses: ["Criaderos", "Galpones", "Aves de corral"],
    illustration: "incandescent",
    featured: true,
  },
];

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const productsIn = (slug: string) => products.filter((p) => p.category === slug);
