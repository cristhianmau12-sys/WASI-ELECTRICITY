import { productInquiry } from "@/lib/whatsapp";
import type { Color, Punto } from "./util";

/**
 * Productos de ejemplo de la escena.
 * vis: metros visibles en el recorte; cz: centro del recorte sobre el punto de luz;
 * S: escala dentro de la casa; own y house: fuerza de la luz sobre la lámpara y sobre la casa.
 */
export type Lampara = {
  nombre: string;
  palabra: string;
  detalle: string;
  vis: number;
  cz: number;
  S: number;
  own: number;
  house: number;
  size: Punto;
};

export const lamparas: Lampara[] = [
  {
    nombre: "Lámpara de fibra",
    palabra: "FIBRA",
    detalle: "Tejida, para la mesa o la sala.",
    vis: 0.76,
    cz: 0.09,
    S: 1,
    own: 3.4,
    house: 2.6,
    size: [0.94, 0.6],
  },
  {
    nombre: "Foco LED",
    palabra: "FOCO",
    detalle: "Luz pareja para cualquier ambiente.",
    vis: 0.145,
    cz: 0.045,
    S: 1.35,
    own: 0.62,
    house: 1.25,
    size: [0.92, 0.66],
  },
  {
    nombre: "Reflector LED",
    palabra: "REFLECTOR",
    detalle: "Para el patio, el jardín o la fachada.",
    vis: 0.42,
    cz: 0.035,
    S: 1,
    own: 1.5,
    house: 2.4,
    size: [0.92, 0.62],
  },
];

export const tonos: { nombre: string; muestra: string; luz: Color }[] = [
  { nombre: "cálida", muestra: "#ffb35c", luz: [1, 0.58, 0.26] },
  { nombre: "neutra", muestra: "#fff0d6", luz: [1, 0.8, 0.58] },
  { nombre: "fría", muestra: "#cfe2ff", luz: [0.78, 0.9, 1.06] },
];

export const consulta = (lampara: number, tono: number) =>
  productInquiry(`${lamparas[lampara].nombre}, luz ${tonos[tono].nombre}`);
