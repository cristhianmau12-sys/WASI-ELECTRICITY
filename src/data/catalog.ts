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
  /** Potencias para elegir en la ficha: el pedido sale con el producto exacto. Solo las ya verificadas. */
  opciones?: { nombre: string; potencias: number[] };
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
    verified: true,
    photo: "cat-protecciones",
  },
  {
    slug: "herramientas",
    name: "Herramientas",
    short: "Para el trabajo eléctrico",
    description: "Herramientas para electricistas y mantenimiento.",
    illustration: "tool",
    verified: true,
    photo: "cat-herramientas",
  },
  {
    slug: "accesorios",
    name: "Accesorios de instalación",
    short: "Todo lo que completa la obra",
    description: "Cajas, canaletas, terminales y accesorios para completar tu instalación.",
    illustration: "fitting",
    verified: true,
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
    opciones: { nombre: "Foco LED Sylvania", potencias: [9, 15, 30] },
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
  // Productos vistos en las fotos de Facebook del negocio (dic 2026). Sin precios:
  // las promociones publicadas no tienen fecha. Datos ilegibles quedan "Por confirmar".
  {
    slug: "reflectores-led-mercury",
    name: "Reflectores LED Mercury",
    category: "iluminacion",
    brand: "Mercury",
    summary: "Reflectores tipo tableta para exterior, de 30 W a 200 W.",
    description:
      "Reflectores LED Mercury diseñados para exterior, multivoltaje y con protección IP65. Para patios, fachadas, canchas y galpones. Consulta qué potencias hay disponibles.",
    specs: [
      { label: "Marca", value: "Mercury" },
      { label: "Potencias", value: "30 W, 50 W, 100 W y 200 W" },
      { label: "Otras potencias", value: "Por confirmar" },
      { label: "Voltaje", value: "110–220 V" },
      { label: "Protección", value: "IP65" },
    ],
    uses: ["Patios y fachadas", "Canchas", "Galpones"],
    opciones: { nombre: "Reflector LED Mercury", potencias: [30, 50, 100, 200] },
    illustration: "led",
  },
  {
    slug: "panel-led-sylvania-40w",
    name: "Panel LED Sylvania 40 W",
    category: "iluminacion",
    brand: "Sylvania",
    summary: "Panel LED de 40 W y 6500 K.",
    description:
      "Panel LED Sylvania de 40 W con temperatura de color de 6500 K. Medidas y forma de montaje se confirman en tienda.",
    specs: [
      { label: "Marca", value: "Sylvania" },
      { label: "Potencia", value: "40 W" },
      { label: "Temperatura de color", value: "6500 K" },
      { label: "Medidas", value: "Por confirmar" },
    ],
    uses: ["Oficinas", "Locales comerciales", "Hogar"],
    illustration: "led",
  },
  {
    slug: "foco-led-sensor-movimiento-9w",
    name: "Foco LED con sensor de movimiento 9 W",
    category: "iluminacion",
    brand: "General LED",
    summary: "Se enciende al detectar movimiento y se apaga solo.",
    description:
      "Foco LED de 9 W con sensor de movimiento y apagado automático. Útil en pasillos, gradas, entradas y garajes donde la luz no necesita estar siempre encendida.",
    specs: [
      { label: "Marca", value: "General LED / General Power" },
      { label: "Potencia", value: "9 W" },
      { label: "Función", value: "Sensor de movimiento, apagado automático" },
    ],
    uses: ["Pasillos", "Gradas", "Entradas y garajes"],
    illustration: "led",
  },
  {
    slug: "tubo-led-lineal",
    name: "Tubo LED lineal",
    category: "iluminacion",
    summary: "Iluminación lineal LED. Medidas y potencia por confirmar.",
    description:
      "Tubo o lámpara LED lineal para iluminar ambientes amplios. Marca, largo y potencia se confirman al consultar.",
    specs: [
      { label: "Tecnología", value: "LED lineal" },
      { label: "Marca", value: "Por confirmar" },
      { label: "Potencia y largo", value: "Por confirmar" },
    ],
    uses: ["Bodegas", "Talleres", "Locales comerciales"],
    illustration: "led",
  },
  {
    slug: "reflector-solar-estaca-jardin",
    name: "Reflector solar de estaca para jardín",
    category: "iluminacion",
    summary: "Luz para jardín que se carga con el sol, sin cables.",
    description:
      "Reflector solar tipo estaca que se clava en la tierra. Se carga con el sol durante el día, sin cableado. Marca y modelo se confirman al consultar.",
    specs: [
      { label: "Alimentación", value: "Solar" },
      { label: "Montaje", value: "Estaca" },
      { label: "Marca", value: "Por confirmar" },
    ],
    uses: ["Jardines", "Caminos", "Entradas"],
    illustration: "solar",
  },
  {
    slug: "controladores-e-inversores-solares",
    name: "Controladores e inversores solares",
    category: "energia-solar",
    summary: "Equipos para completar tu sistema solar. Modelos por confirmar.",
    description:
      "Controladores de carga e inversores para sistemas con paneles solares. Te ayudamos a elegir el equipo según tu consumo y nuestro personal se encarga de la instalación.",
    specs: [
      { label: "Marca visible en fotos", value: "PowEST (por confirmar)" },
      { label: "Modelos y capacidades", value: "Por confirmar" },
      { label: "Instalación", value: "Disponible" },
    ],
    uses: ["Sistemas solares de hogar", "Fincas", "Negocios"],
    illustration: "solar",
  },
  {
    slug: "gabinete-metalico-medidor",
    name: "Gabinete metálico para medidor",
    category: "protecciones",
    summary: "Armario metálico para alojar el medidor de energía.",
    description:
      "Gabinete metálico para medidores de energía. Medidas y número de medidores se confirman al consultar.",
    specs: [
      { label: "Material", value: "Metálico" },
      { label: "Marca visible en fotos", value: "Edison (por confirmar)" },
      { label: "Medidas", value: "Por confirmar" },
    ],
    uses: ["Acometidas de vivienda", "Locales", "Edificios"],
    illustration: "breaker",
  },
  {
    slug: "siemens-logo-rele-programable",
    name: "Siemens LOGO! relé programable",
    category: "protecciones",
    brand: "Siemens",
    summary: "Relé lógico programable para automatizar tableros.",
    description:
      "Siemens LOGO! es un relé lógico programable para automatizar encendidos, horarios y secuencias en tableros de control. El modelo y la versión disponible se confirman al consultar.",
    specs: [
      { label: "Marca", value: "Siemens" },
      { label: "Tipo", value: "Relé lógico programable" },
      { label: "Modelo y versión", value: "Por confirmar" },
    ],
    uses: ["Tableros de control", "Bombas y motores", "Automatización"],
    illustration: "breaker",
  },
  {
    slug: "prensaestopas-metalicos",
    name: "Prensaestopas metálicos",
    category: "accesorios",
    summary: "Conectores para pasar y sujetar cables en cajas y tableros.",
    description:
      "Prensaestopas o conectores metálicos para la entrada de cables a cajas y tableros. Medidas disponibles por confirmar.",
    specs: [
      { label: "Material", value: "Metálico" },
      { label: "Medidas", value: "Por confirmar" },
    ],
    uses: ["Tableros", "Cajas de paso", "Motores"],
    illustration: "fitting",
  },
  {
    slug: "escaleras-aluminio-multiproposito",
    name: "Escaleras de aluminio multipropósito",
    category: "herramientas",
    summary: "Escaleras articuladas que se adaptan a varias posiciones.",
    description:
      "Escaleras de aluminio multipropósito tipo articulada. Alturas y modelos disponibles por confirmar.",
    specs: [
      { label: "Material", value: "Aluminio" },
      { label: "Tipo", value: "Multipropósito / articulada" },
      { label: "Altura", value: "Por confirmar" },
    ],
    uses: ["Trabajos en altura", "Mantenimiento", "Hogar"],
    illustration: "tool",
  },
  {
    slug: "escalera-fibra-de-vidrio-tijera",
    name: "Escalera de fibra de vidrio tipo tijera",
    category: "herramientas",
    summary: "Escalera de tijera en fibra de vidrio.",
    description:
      "Escalera tipo tijera de fibra de vidrio. Altura y capacidad de carga por confirmar.",
    specs: [
      { label: "Material", value: "Fibra de vidrio" },
      { label: "Tipo", value: "Tijera" },
      { label: "Altura y carga", value: "Por confirmar" },
    ],
    uses: ["Trabajos en altura", "Mantenimiento"],
    illustration: "tool",
  },
];

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const productsIn = (slug: string) => products.filter((p) => p.category === slug);
