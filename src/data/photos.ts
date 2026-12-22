/**
 * Fotografías del sitio. Las "real-*" y "trabajo-*" son fotos reales del negocio (retoque de color);
 * el resto son fotos de ambiente generadas con IA.
 * Reemplazar por fotos reales del local cuando el propietario las entregue.
 * Cada foto existe en public/img/<id>-800.webp y public/img/<id>-full.webp.
 * Las de categoría (cat-*) tienen además una miniatura cuadrada <id>-160.webp para los íconos de 56 px.
 */
export const photos = {
  "story-tablero": { w: 851, h: 1068, alt: "Electricista con guantes ajustando un disyuntor en un tablero eléctrico" },
  "story-mostrador": { w: 851, h: 1068, alt: "Estanterías con rollos de cable y materiales eléctricos" },
  "story-casa-noche": { w: 864, h: 1152, alt: "Casa amazónica de madera iluminada al anochecer" },
  "solar-techo": { w: 1344, h: 756, alt: "Paneles solares sobre un techo de zinc rodeado de palmeras" },
  "solar-instalacion": { w: 851, h: 1068, alt: "Manos con guantes fijando la abrazadera de un panel solar" },
  "luz-interior": { w: 1344, h: 756, alt: "Sala de una casa iluminada con luz LED cálida de noche" },
  "servicio-solar": { w: 1152, h: 864, alt: "Técnico con arnés instalando paneles solares en un techo" },
  "servicio-asistencia": { w: 1152, h: 864, alt: "Técnico midiendo un tomacorriente con un multímetro" },
  "servicio-cotizacion": { w: 1152, h: 864, alt: "Lista de materiales anotada junto a cables y un foco LED" },
  "cierre-pueblo": { w: 1493, h: 640, alt: "Calle de un pueblo amazónico iluminada de noche" },
  "hero-1-esquina": { w: 1344, h: 756, alt: "Local esquinero de WASI Electricidad en Shushufindi, de noche, con sus dos letreros encendidos" },
  "trabajo-techo": { w: 1167, h: 864, alt: "Instalación de paneles solares de WASI Electricidad sobre un techo de zinc" },
  "trabajo-campo": { w: 886, h: 1152, alt: "Equipo de WASI Electricidad montando paneles solares sobre postes de madera en el campo" },
  "real-dueno-tablero": { w: 719, h: 1400, alt: "El gerente de WASI Electricidad revisando un tablero eléctrico en el local" },
  "real-dueno-inversor": { w: 1278, h: 1400, alt: "Conexión de un inversor solar en una casa de madera, trabajo de WASI Electricidad" },
  "real-local-noche": { w: 1372, h: 766, alt: "Local de WASI Electricidad en Shushufindi de noche, con estanterías de material eléctrico" },
  "real-paneles-local": { w: 1400, h: 1239, alt: "Paneles solares frente al local de WASI Electricidad, listos para instalar" },
  "real-techo-lejos": { w: 1358, h: 974, alt: "Instalación de paneles solares de WASI Electricidad sobre el techo de una casa" },
  // Provisionales generadas con Nano Banana (reemplazar por fotos reales del local)
  "cat-iluminacion": { w: 1152, h: 864, alt: "Focos LED de distintos tamaños, algunos encendidos, sobre una mesa de madera" },
  "cat-solar": { w: 1152, h: 864, alt: "Panel solar pequeño, controlador de carga y cables con conectores" },
  "cat-cables": { w: 1152, h: 864, alt: "Rollos de cable eléctrico rojo, azul, verde y negro" },
  "cat-interruptores": { w: 1152, h: 864, alt: "Interruptores, tomacorrientes y placas blancas" },
  "cat-protecciones": { w: 1152, h: 864, alt: "Breakers de riel DIN y una caja de tablero vacía" },
  "cat-herramientas": { w: 1152, h: 864, alt: "Alicates, destornilladores aislados, pelacables y multímetro" },
  "cat-accesorios": { w: 1152, h: 864, alt: "Cajas de paso, canaletas, terminales y cinta aislante" },
  "map-rio": { w: 1152, h: 864, alt: "Canoa con motor llevando materiales por un río amazónico (imagen de ejemplo)" },
  "map-casa": { w: 1152, h: 864, alt: "Casa de madera sobre pilotes con paneles solares junto al río (imagen de ejemplo)" },
  "map-comunidad-estructura": { w: 1344, h: 756, alt: "Estructura de madera con paneles solares en una comunidad de la selva (imagen de ejemplo)" },
} as const;

export type PhotoId = keyof typeof photos;

const base = process.env.NEXT_PUBLIC_REL_ASSETS === "1" ? "" : "/";
/** Tamaños: 160 (miniaturas), 400 (solo fotos cat-*), 800 y full. */
export const photoSrc = (id: PhotoId, size: "160" | "400" | "800" | "full" = "full") => `${base}img/${id}-${size}.webp`;

/** Ruta de un archivo suelto de public/img (capas y recortes que no son fotos del sitio). */
export const archivo = (nombre: string) => `${base}img/${nombre}`;
