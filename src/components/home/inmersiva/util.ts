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
const VERSION = 2;
const base = process.env.NEXT_PUBLIC_REL_ASSETS === "1" ? "" : "/";
export const imagen = (nombre: string) => `${base}img/inmersiva/${nombre}.webp?v=${VERSION}`;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Transición suave entre a y b. */
export const ss = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

async function decodificar(url: string) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url);
  return createImageBitmap(await r.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
}

// Mantener los originales para profundidad, máscaras y recortes con transparencia.
let admiteAvif = true;
export async function bajar(nombre: string) {
  const url = imagen(nombre);
  if (admiteAvif && /^(vp-(gold|dusk|night|bolt|let|shop)|p-(sky|day|dusk|l[123])|c[123]-own)$/.test(nombre)) {
    try {
      return await decodificar(url.replace(".webp?", ".avif?"));
    } catch (error) {
      if (error instanceof DOMException && error.name === "InvalidStateError") admiteAvif = false;
    }
  }
  return decodificar(url);
}

/** Cede un cuadro entre subidas a la GPU: varias juntas trabarían el scroll. */
let cola: Promise<void> = Promise.resolve();
export const turno = () => (cola = cola.then(() => new Promise((r) => requestAnimationFrame(() => r()))));

/**
 * Resolución según el equipo: si los cuadros tardan, baja un escalón (la comparten las dos escenas).
 * `medir` recibe lo que tardó el cuadro y devuelve true cuando hay que ajustar el tamaño.
 */
export const calidad = { escala: 1, suma: 0, n: 0 };
export function medir(ms: number) {
  if (calidad.escala <= 0.6 || ms <= 0 || ms > 400) return false;
  calidad.suma += ms;
  if (++calidad.n < 12) return false;
  const media = calidad.suma / calidad.n;
  calidad.suma = calidad.n = 0;
  if (media < 23) return false;
  calidad.escala = Math.max(0.6, calidad.escala * (media > 45 ? 0.7 : 0.84));
  return true;
}
/** Píxeles por punto: no más que la resolución de las imágenes. */
export const densidad = (ancho: number) => Math.min(devicePixelRatio || 1, ancho < 700 ? 2 : 1.5, 1920 / ancho);

/** Compila todo a la vez y espera sin bloquear la página. */
export async function compilar(gl: WebGL2RenderingContext, fuentes: [string, string][], signal: AbortSignal) {
  const programas = fuentes.map((par) => {
    const programa = gl.createProgram()!;
    const partes = par.map((codigo, i) => {
      const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!;
      gl.shaderSource(s, codigo);
      gl.compileShader(s);
      gl.attachShader(programa, s);
      gl.deleteShader(s); // Sigue disponible hasta desvincularlo del programa.
      return s;
    });
    gl.bindAttribLocation(programa, 0, "p");
    gl.linkProgram(programa);
    return { programa, partes };
  });
  const liberar = () => programas.forEach(({ programa }) => gl.deleteProgram(programa));
  signal.addEventListener("abort", liberar, { once: true });
  const ext = gl.getExtension("KHR_parallel_shader_compile");
  for (let i = 0; ext && i < 180; i++) {
    signal.throwIfAborted();
    if (programas.every((p) => gl.getProgramParameter(p.programa, ext.COMPLETION_STATUS_KHR))) break;
    await new Promise((r) => setTimeout(r, 16));
  }
  signal.throwIfAborted();
  for (const { programa, partes } of programas) {
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
      const error = partes.map((s) => gl.getShaderInfoLog(s)).join("") || gl.getProgramInfoLog(programa);
      signal.removeEventListener("abort", liberar);
      liberar();
      throw new Error(error || "programa");
    }
    partes.forEach((s) => gl.detachShader(programa, s));
  }
  return programas.map((p) => p.programa);
}

/** Al restaurar WebGL, reconstruye la escena sin reutilizar operaciones asíncronas anteriores. */
export function montarEscena(cv: HTMLCanvasElement, iniciar: () => () => void) {
  const control = new AbortController();
  let limpiar: (() => void) | undefined = iniciar();
  cv.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    limpiar?.();
    limpiar = undefined;
  }, { signal: control.signal });
  cv.addEventListener("webglcontextrestored", () => {
    limpiar ??= iniciar();
  }, { signal: control.signal });
  return () => {
    control.abort();
    limpiar?.();
  };
}

/** Conserva las capas compartidas y descarga las exclusivas de la otra orientación. */
export function liberarCapas(gl: WebGL2RenderingContext, tex: Record<string, WebGLTexture>, prefijo = "") {
  for (const nombre in tex) {
    if (!nombre.startsWith(prefijo)) continue;
    gl.deleteTexture(tex[nombre]);
    delete tex[nombre];
  }
}
