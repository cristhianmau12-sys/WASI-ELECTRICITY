/**
 * Repositorio sobre Google Sheets, a través del Apps Script del negocio
 * (integrations/google-sheets/Code.gs). Gratis y sin servidores propios:
 * el dueño ve y respalda sus datos en su propia hoja.
 *
 * El Apps Script es una API de tablas genérica (leer, insertar, actualizar,
 * correlativos con bloqueo). Las reglas viven aquí y en domain.ts; las columnas
 * se definen en ESQUEMA y el Apps Script crea las pestañas a partir de él.
 *
 * Solo `import type`: las pruebas lo cargan con Node sin compilar.
 */
import type { Cliente, Evento, Repositorio, Solicitud } from "../domain";

type Col<T> = { campo: keyof T & string; titulo: string; fecha?: true; lista?: readonly string[] };

/** Las columnas, en orden, tal como las ve el dueño en la hoja. */
export const ESQUEMA = {
  Clientes: [
    { campo: "id", titulo: "Código" },
    { campo: "nombre", titulo: "Nombre" },
    { campo: "telefono", titulo: "Teléfono" },
    { campo: "comunidad", titulo: "Comunidad o sector" },
    { campo: "referencia", titulo: "Referencia" },
    { campo: "tipo", titulo: "Tipo" },
    { campo: "rucCedula", titulo: "RUC o cédula" },
    { campo: "correo", titulo: "Correo" },
    { campo: "origen", titulo: "Origen" },
    { campo: "consentimiento", titulo: "Consentimiento", fecha: true },
    { campo: "estado", titulo: "Estado", lista: ["Activo", "Archivado"] },
    { campo: "notas", titulo: "Notas" },
    { campo: "creado", titulo: "Creado", fecha: true },
    { campo: "actualizado", titulo: "Actualizado", fecha: true },
  ] satisfies Col<Cliente>[],
  Solicitudes: [
    { campo: "codigo", titulo: "Código" },
    { campo: "clienteId", titulo: "Cliente" },
    { campo: "tipo", titulo: "Tipo" },
    { campo: "canal", titulo: "Canal" },
    { campo: "descripcion", titulo: "Descripción" },
    { campo: "origenWeb", titulo: "Origen web" },
    { campo: "prioridad", titulo: "Prioridad" },
    { campo: "estado", titulo: "Estado" },
    { campo: "motivoCierre", titulo: "Motivo de cierre" },
    { campo: "recibida", titulo: "Recibida", fecha: true },
    { campo: "primeraRespuesta", titulo: "Primera respuesta", fecha: true },
    { campo: "actualizado", titulo: "Actualizado", fecha: true },
  ] satisfies Col<Solicitud>[],
  Historial: [
    { campo: "fecha", titulo: "Fecha", fecha: true },
    { campo: "entidad", titulo: "Entidad" },
    { campo: "id", titulo: "Código" },
    { campo: "accion", titulo: "Acción" },
    { campo: "usuario", titulo: "Usuario" },
  ] satisfies Col<Evento>[],
};

export type Hoja = keyof typeof ESQUEMA;
const CLAVE: Record<Exclude<Hoja, "Historial">, string> = { Clientes: "Código", Solicitudes: "Código" };

/** Evita que un texto se interprete como fórmula en la hoja (igual que la captación). */
export const seguroEnHoja = (v: string) => (/^[=+\-@\t\r]/.test(v) ? `'${v}` : v);

export type Llamada = (cuerpo: Record<string, unknown>) => Promise<unknown>;

/** Llamada real al Apps Script publicado. Lanza si no responde o responde con error. */
export function llamadaAppsScript(url: string, secreto: string, timeoutMs = 15000): Llamada {
  return async (cuerpo) => {
    const res = await fetch(url, {
      method: "POST",
      // text/plain evita la verificación previa (CORS) que Apps Script no responde.
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...cuerpo, secret: secreto }),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) throw new Error(`Apps Script respondió ${res.status}`);
    const json = (await res.json()) as { ok?: boolean; error?: string; data?: unknown };
    if (!json.ok) throw new Error(`Apps Script: ${json.error ?? "error desconocido"}`);
    return json.data;
  };
}

function aFila<T>(cols: readonly Col<T>[], obj: T): Record<string, string> {
  const fila: Record<string, string> = {};
  for (const c of cols) {
    const v = obj[c.campo as keyof T];
    fila[c.titulo] = c.fecha ? String(v ?? "") : seguroEnHoja(String(v ?? ""));
  }
  return fila;
}
function deFila<T>(cols: readonly Col<T>[], fila: Record<string, unknown>): T {
  const obj: Record<string, string> = {};
  for (const c of cols) {
    const v = fila[c.titulo];
    // Un texto guardado como '=algo vuelve sin el apóstrofo protector.
    obj[c.campo] = v == null ? "" : String(v).replace(/^'(?=[=+\-@])/, "");
  }
  return obj as T;
}

/**
 * @param llamar  función que habla con el Apps Script (inyectable para pruebas)
 * @param cacheMs las lecturas se reutilizan este tiempo; cada escritura las invalida
 */
export function repositorioSheets(llamar: Llamada, cacheMs = 5000): Repositorio {
  let preparado: Promise<unknown> | null = null;
  const preparar = () =>
    (preparado ??= llamar({
      action: "schema",
      sheets: Object.fromEntries(
        Object.entries(ESQUEMA).map(([hoja, cols]) => [
          hoja,
          (cols as readonly { titulo: string; fecha?: boolean; lista?: readonly string[] }[]).map((c) => ({ titulo: c.titulo, fecha: !!c.fecha, lista: c.lista ?? null })),
        ]),
      ),
    }).catch((e) => {
      preparado = null; // se reintenta en la próxima llamada
      throw e;
    }));

  let cache: { hasta: number; datos: Promise<{ Clientes: Cliente[]; Solicitudes: Solicitud[] }> } | null = null;
  const leer = () => {
    if (cache && cache.hasta > Date.now()) return cache.datos;
    const datos = preparar()
      .then(() => llamar({ action: "read", sheets: ["Clientes", "Solicitudes"] }))
      .then((d) => {
        const r = d as Record<string, Record<string, unknown>[]>;
        return {
          Clientes: (r.Clientes ?? []).map((f) => deFila<Cliente>(ESQUEMA.Clientes, f)).filter((c) => c.id),
          Solicitudes: (r.Solicitudes ?? []).map((f) => deFila<Solicitud>(ESQUEMA.Solicitudes, f)).filter((s) => s.codigo),
        };
      });
    cache = { hasta: Date.now() + cacheMs, datos };
    datos.catch(() => (cache = null));
    return datos;
  };
  const escribir = async (cuerpo: Record<string, unknown>) => {
    await preparar();
    cache = null;
    return llamar(cuerpo);
  };

  return {
    async listarClientes() {
      return structuredClone((await leer()).Clientes);
    },
    async listarSolicitudes() {
      return structuredClone((await leer()).Solicitudes);
    },
    async historial(ids) {
      await preparar();
      const d = (await llamar({ action: "find", sheet: "Historial", column: "Código", values: ids })) as Record<string, unknown>[];
      return d.map((f) => deFila<Evento>(ESQUEMA.Historial, f));
    },
    async siguienteNumero(prefijo) {
      return Number(await escribir({ action: "next", key: prefijo }));
    },
    async guardarCliente(c, nuevo) {
      await escribir({ action: nuevo ? "insert" : "update", sheet: "Clientes", key: CLAVE.Clientes, row: aFila(ESQUEMA.Clientes, c) });
    },
    async guardarSolicitud(s, nueva) {
      await escribir({ action: nueva ? "insert" : "update", sheet: "Solicitudes", key: CLAVE.Solicitudes, row: aFila(ESQUEMA.Solicitudes, s) });
    },
    async registrar(e) {
      await escribir({ action: "insert", sheet: "Historial", row: aFila(ESQUEMA.Historial, e) });
    },
  };
}
