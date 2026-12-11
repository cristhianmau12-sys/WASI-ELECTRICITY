import type { PhotoId } from "./photos";

/**
 * Instalaciones solares para el mapa "Hasta dónde llegamos".
 *
 * IMPORTANTE: por ahora son EJEMPLOS (`example: true`) que muestran cómo se verá la sección.
 * Reemplazar por los trabajos reales con el propietario: nombre de la comunidad, trayecto
 * (tramos y horas) y la foto de ese trabajo. Las fotos van en public/img/<id>-800.webp y
 * <id>-full.webp y se registran en src/data/photos.ts.
 */
export type Leg = { mode: "carro" | "canoa" | "a pie"; hours: number };

export type Install = {
  id: string;
  place: string;
  system: string;
  legs: Leg[];
  photo: PhotoId;
  /** Posición en el mapa ilustrado (0–100). */
  x: number;
  y: number;
  example: boolean;
};

export const installs: Install[] = [
  {
    id: "ejemplo-ciudad",
    place: "Shushufindi, techo de vivienda",
    system: "Paneles sobre techo de zinc",
    legs: [{ mode: "carro", hours: 0.25 }],
    photo: "trabajo-techo",
    x: 24,
    y: 30,
    example: true,
  },
  {
    id: "ejemplo-finca",
    place: "Finca en zona rural",
    system: "Estructura sobre postes de madera",
    legs: [{ mode: "carro", hours: 1.5 }],
    photo: "trabajo-campo",
    x: 44,
    y: 52,
    example: true,
  },
  {
    id: "ejemplo-rio",
    place: "Comunidad río abajo",
    system: "Materiales y paneles viajan en canoa",
    legs: [
      { mode: "carro", hours: 2 },
      { mode: "canoa", hours: 2 },
    ],
    photo: "map-rio",
    x: 72,
    y: 50,
    example: true,
  },
  {
    id: "ejemplo-selva",
    place: "Comunidad en la selva",
    system: "Estructura de madera con paneles",
    legs: [
      { mode: "carro", hours: 2 },
      { mode: "canoa", hours: 1.5 },
      { mode: "a pie", hours: 0.5 },
    ],
    photo: "map-comunidad-estructura",
    x: 90,
    y: 38,
    example: true,
  },
  {
    id: "ejemplo-lejana",
    place: "Casa junto al río",
    system: "Paneles sobre techo de zinc, casa sobre pilotes",
    legs: [
      { mode: "carro", hours: 2 },
      { mode: "canoa", hours: 2.5 },
      { mode: "a pie", hours: 0.5 },
    ],
    photo: "map-casa",
    x: 88,
    y: 66,
    example: true,
  },
];

export const totalHours = (i: Install) => i.legs.reduce((a, l) => a + l.hours, 0);
