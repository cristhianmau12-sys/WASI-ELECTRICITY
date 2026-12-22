import type { Category, Product } from "@/data/catalog";

/** Sin tildes ni mayúsculas, y con la unidad separada del número: "9w" y "9 W" son lo mismo. */
export const normalizar = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/(\d)\s*(?:w|watts?|vatios?)\b/g, "$1 w");

/** Cómo lo pide la gente → cómo está escrito en el catálogo. */
const SINONIMOS: Record<string, string> = {
  bombillo: "foco",
  bombilla: "foco",
  ampolleta: "foco",
  lampara: "foco",
  luz: "iluminacion",
  taco: "breaker",
  termico: "breaker",
  disyuntor: "breaker",
  enchufe: "tomacorriente",
  toma: "tomacorriente",
  alambre: "cable",
};
const VACIAS = new Set(["de", "del", "la", "el", "los", "las", "un", "una", "para", "con", "y", "x"]);

const singular = (t: string) => (t.length > 4 ? t.replace(/(?<=[lnrd])es$|s$/, "") : t);

function palabras(consulta: string): string[] {
  return normalizar(consulta)
    .split(/[^a-z0-9]+/)
    .filter((t) => t && !VACIAS.has(t))
    .map(singular)
    .map((t) => SINONIMOS[t] ?? t);
}

/** Una palabra vale si empieza igual que otra del texto; los números tienen que coincidir enteros. */
const contiene = (texto: string[], t: string) => texto.some((p) => (/^\d+$/.test(t) ? p === t : p.startsWith(t)));

export function buscarProductos(consulta: string, productos: readonly Product[], categorias: readonly Category[]): Product[] {
  const q = palabras(consulta);
  if (!q.length) return [];
  return productos.filter((p) => {
    const cat = categorias.find((c) => c.slug === p.category)?.name ?? "";
    const texto = normalizar([p.name, p.summary, p.description, p.brand ?? "", cat, ...p.specs.map((s) => s.value), ...p.uses].join(" ")).split(/[^a-z0-9]+/);
    return q.every((t) => contiene(texto, t));
  });
}

/** Categorías relacionadas: basta una palabra ("cable 12" lleva a Cables y conductores). */
export function buscarCategorias(consulta: string, categorias: readonly Category[]): Category[] {
  const q = palabras(consulta).filter((t) => t.length > 2);
  if (!q.length) return [];
  return categorias.filter((c) => {
    const texto = normalizar([c.name, c.short, c.description].join(" ")).split(/[^a-z0-9]+/);
    return q.some((t) => contiene(texto, t));
  });
}
