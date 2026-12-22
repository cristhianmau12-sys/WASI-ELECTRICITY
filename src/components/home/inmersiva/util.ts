import datos from "./escena.json";

/** Posiciones y escalas de las capas de luz. Las genera demos/portada-inmersiva/fuentes-3d. */
export const escena = datos as unknown as {
  p: Escena;
  l: Escena;
  vp: Escena;
  vl: Escena;
  c1: Recorte;
  c2: Recorte;
  c3: Recorte;
};
export type Punto = [number, number];
export type Color = [number, number, number];
type Escena = { size: Punto; scale: Record<string, number>; a: Record<string, Punto> };
type Recorte = { key: number; own: number };

/** Subir al reemplazar imágenes: el service worker guarda /img/ y serviría las anteriores. */
const VERSION = 1;
const base = process.env.NEXT_PUBLIC_REL_ASSETS === "1" ? "" : "/";
export const imagen = (nombre: string) => `${base}img/inmersiva/${nombre}.webp?v=${VERSION}`;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Transición suave entre a y b. */
export const ss = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export async function bajar(nombre: string) {
  const r = await fetch(imagen(nombre));
  if (!r.ok) throw new Error(nombre);
  return createImageBitmap(await r.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
}

export function compilar(gl: WebGL2RenderingContext, vertices: string, fragmentos: string) {
  const programa = gl.createProgram()!;
  for (const [tipo, codigo] of [
    [gl.VERTEX_SHADER, vertices],
    [gl.FRAGMENT_SHADER, fragmentos],
  ] as const) {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, codigo);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    gl.attachShader(programa, s);
  }
  gl.bindAttribLocation(programa, 0, "p");
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(programa) ?? "programa");
  return programa;
}
