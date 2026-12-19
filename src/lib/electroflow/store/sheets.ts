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
import type { Cliente, Config, Cotizacion, Evento, ItemCotizacion, Producto, Repositorio, Seguimiento, Solicitud, Trabajo } from "../domain";

/**
 * fecha: fecha y hora (la hoja la muestra como fecha).
 * dinero: el dominio usa centavos; la hoja muestra dólares ("125.50") para que el dueño la lea.
 * numero: se convierte a número al leer.
 */
type Col<T> = { campo: keyof T & string; titulo: string; fecha?: true; dinero?: true; numero?: true; lista?: readonly string[] };

/** Fila de cotización en la hoja: los ítems van en su propia pestaña. */
type FilaCotizacion = Omit<Cotizacion, "items"> & { clave: string };
type FilaItem = ItemCotizacion & { clave: string };
type FilaProducto = Omit<Producto, "ivaPct" | "specs" | "precioCentavos" | "visible" | "destacado" | "porConfirmar"> & {
  specs: string;
  precioCentavos: string;
  ivaPct: string;
  visible: string;
  destacado: string;
  porConfirmar: string;
};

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
  Cotizaciones: [
    { campo: "clave", titulo: "Clave" },
    { campo: "id", titulo: "Código" },
    { campo: "version", titulo: "Versión", numero: true },
    { campo: "solicitudCodigo", titulo: "Solicitud" },
    { campo: "clienteId", titulo: "Cliente" },
    { campo: "titulo", titulo: "Título" },
    { campo: "subtotal", titulo: "Subtotal (USD)", dinero: true },
    { campo: "descuento", titulo: "Descuento (USD)", dinero: true },
    { campo: "ivaPct", titulo: "IVA %", numero: true },
    { campo: "iva", titulo: "IVA (USD)", dinero: true },
    { campo: "total", titulo: "Total (USD)", dinero: true },
    { campo: "validezDias", titulo: "Validez (días)", numero: true },
    { campo: "condiciones", titulo: "Condiciones" },
    { campo: "estado", titulo: "Estado" },
    { campo: "motivoRechazo", titulo: "Motivo de rechazo" },
    { campo: "creada", titulo: "Creada", fecha: true },
    { campo: "enviada", titulo: "Enviada", fecha: true },
    { campo: "respondida", titulo: "Respondida", fecha: true },
    { campo: "reemplazada", titulo: "Reemplazada", fecha: true },
    { campo: "actualizado", titulo: "Actualizado", fecha: true },
  ] satisfies Col<FilaCotizacion>[],
  Ítems: [
    { campo: "clave", titulo: "Cotización" },
    { campo: "orden", titulo: "Orden", numero: true },
    { campo: "tipo", titulo: "Tipo" },
    { campo: "descripcion", titulo: "Descripción" },
    { campo: "marca", titulo: "Marca" },
    { campo: "cantidad", titulo: "Cantidad", numero: true },
    { campo: "unidad", titulo: "Unidad" },
    { campo: "precioUnit", titulo: "Precio unitario (USD)", dinero: true },
    { campo: "total", titulo: "Total (USD)", dinero: true },
  ] satisfies Col<FilaItem>[],
  Seguimientos: [
    { campo: "id", titulo: "Código" },
    { campo: "sobre", titulo: "Sobre" },
    { campo: "clienteId", titulo: "Cliente" },
    { campo: "fecha", titulo: "Fecha (día)" },
    { campo: "motivo", titulo: "Motivo" },
    { campo: "detalle", titulo: "Detalle" },
    { campo: "medio", titulo: "Medio" },
    { campo: "estado", titulo: "Estado" },
    { campo: "resultado", titulo: "Resultado" },
    { campo: "origen", titulo: "Origen" },
    { campo: "creado", titulo: "Creado", fecha: true },
    { campo: "cerrado", titulo: "Cerrado", fecha: true },
    { campo: "actualizado", titulo: "Actualizado", fecha: true },
  ] satisfies Col<Seguimiento>[],
  Trabajos: [
    { campo: "id", titulo: "Código" },
    { campo: "cotizacionId", titulo: "Cotización" },
    { campo: "solicitudCodigo", titulo: "Solicitud" },
    { campo: "clienteId", titulo: "Cliente" },
    { campo: "descripcion", titulo: "Descripción" },
    { campo: "lugar", titulo: "Lugar" },
    { campo: "fecha", titulo: "Fecha programada (día)" },
    { campo: "responsable", titulo: "Responsable" },
    { campo: "estado", titulo: "Estado" },
    { campo: "notas", titulo: "Notas" },
    { campo: "creado", titulo: "Creado", fecha: true },
    { campo: "cerrado", titulo: "Cerrado", fecha: true },
    { campo: "actualizado", titulo: "Actualizado", fecha: true },
  ] satisfies Col<Trabajo>[],
  Productos: [
    { campo: "id", titulo: "Código" },
    { campo: "slug", titulo: "Slug" },
    { campo: "nombre", titulo: "Nombre" },
    { campo: "categoria", titulo: "Categoría" },
    { campo: "marca", titulo: "Marca" },
    { campo: "descripcion", titulo: "Descripción" },
    { campo: "specs", titulo: "Especificaciones (JSON)" },
    { campo: "unidad", titulo: "Unidad" },
    { campo: "precioCentavos", titulo: "Precio (centavos USD)" },
    { campo: "foto", titulo: "Foto (URL)" },
    { campo: "visible", titulo: "Visible", lista: ["Sí", "No"] },
    { campo: "destacado", titulo: "Destacado", lista: ["Sí", "No"] },
    { campo: "porConfirmar", titulo: "Por confirmar", lista: ["Sí", "No"] },
    { campo: "ivaPct", titulo: "IVA producto (%)" },
  ] satisfies Col<FilaProducto>[],
  Historial: [
    { campo: "fecha", titulo: "Fecha", fecha: true },
    { campo: "entidad", titulo: "Entidad" },
    { campo: "id", titulo: "Código" },
    { campo: "accion", titulo: "Acción" },
    { campo: "usuario", titulo: "Usuario" },
  ] satisfies Col<Evento>[],
};

export type Hoja = keyof typeof ESQUEMA;
const CLAVE = { Clientes: "Código", Solicitudes: "Código", Cotizaciones: "Clave", Seguimientos: "Código", Trabajos: "Código", Productos: "Código" } as const;

/** Claves de la pestaña Config que lee el panel (las escribe el dueño). */
const CONFIG_CLAVES: Record<string, keyof Config> = {
  iva_pct: "ivaPct",
  validez_dias: "validezDias",
  dias_seguimiento: "diasSeguimiento",
  condiciones: "condiciones",
};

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
    fila[c.titulo] = c.dinero ? (Number(v ?? 0) / 100).toFixed(2) : c.fecha || c.numero ? String(v ?? "") : seguroEnHoja(String(v ?? ""));
  }
  return fila;
}
/** Número escrito en la hoja: acepta coma decimal si el dueño lo tipeó a mano. */
const numeroDeHoja = (v: unknown) => {
  const n = typeof v === "number" ? v : Number(String(v ?? "").trim().replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};
function deFila<T>(cols: readonly Col<T>[], fila: Record<string, unknown>): T {
  const obj: Record<string, string | number> = {};
  for (const c of cols) {
    const v = fila[c.titulo];
    if (c.dinero) obj[c.campo] = Math.round(numeroDeHoja(v) * 100);
    else if (c.numero) obj[c.campo] = numeroDeHoja(v);
    // Un texto guardado como '=algo vuelve sin el apóstrofo protector.
    else obj[c.campo] = v == null ? "" : String(v).replace(/^'(?=[=+\-@])/, "");
  }
  return obj as T;
}

function specsDeFila(texto: string): Producto["specs"] {
  try {
    const specs = JSON.parse(texto) as unknown;
    if (!Array.isArray(specs)) return [];
    return specs.filter((s) => typeof s?.clave === "string" && typeof s?.valor === "string");
  } catch {
    return [];
  }
}

const booleanoEnHoja = (valor: boolean) => (valor ? "Sí" : "No");

function productoDeFila(fila: Record<string, unknown>): Producto {
  const { specs, precioCentavos, ivaPct, visible, destacado, porConfirmar, ...datos } = deFila<FilaProducto>(ESQUEMA.Productos, fila);
  const precio = Number(precioCentavos);
  return {
    ...datos,
    unidad: datos.unidad || "u",
    specs: specsDeFila(specs),
    ...(ivaPct && Number.isFinite(Number(ivaPct)) ? { ivaPct: Number(ivaPct) } : {}),
    ...(/^\d+$/.test(precioCentavos) && Number.isSafeInteger(precio) ? { precioCentavos: precio } : {}),
    visible: visible === "Sí",
    destacado: destacado === "Sí",
    porConfirmar: porConfirmar === "Sí",
  };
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

  type Leido = { Clientes: Cliente[]; Solicitudes: Solicitud[]; Cotizaciones: Cotizacion[]; Seguimientos: Seguimiento[]; Trabajos: Trabajo[]; Config: Partial<Config> };
  let cache: { hasta: number; datos: Promise<Leido> } | null = null;
  const leer = () => {
    if (cache && cache.hasta > Date.now()) return cache.datos;
    const datos = preparar()
      .then(() => llamar({ action: "read", sheets: ["Clientes", "Solicitudes", "Cotizaciones", "Ítems", "Seguimientos", "Trabajos", "Config"] }))
      .then((d): Leido => {
        const r = d as Record<string, Record<string, unknown>[]>;
        const items = new Map<string, ItemCotizacion[]>();
        for (const f of r["Ítems"] ?? []) {
          const { clave, ...it } = deFila<FilaItem>(ESQUEMA["Ítems"], f);
          if (!clave) continue;
          if (!items.has(clave)) items.set(clave, []);
          items.get(clave)!.push(it);
        }
        const config: Partial<Config> = {};
        for (const f of r.Config ?? []) {
          const k = CONFIG_CLAVES[String(f.Clave ?? "").trim()];
          if (k) (config as Record<string, unknown>)[k] = f.Valor;
        }
        return {
          Clientes: (r.Clientes ?? []).map((f) => deFila<Cliente>(ESQUEMA.Clientes, f)).filter((c) => c.id),
          Solicitudes: (r.Solicitudes ?? []).map((f) => deFila<Solicitud>(ESQUEMA.Solicitudes, f)).filter((s) => s.codigo),
          Cotizaciones: (r.Cotizaciones ?? [])
            .map((f) => deFila<FilaCotizacion>(ESQUEMA.Cotizaciones, f))
            .filter((c) => c.id && c.version)
            .map(({ clave, ...c }) => ({ ...c, items: (items.get(clave) ?? []).sort((a, b) => a.orden - b.orden) })),
          Seguimientos: (r.Seguimientos ?? []).map((f) => deFila<Seguimiento>(ESQUEMA.Seguimientos, f)).filter((s) => s.id),
          Trabajos: (r.Trabajos ?? []).map((f) => deFila<Trabajo>(ESQUEMA.Trabajos, f)).filter((t) => t.id),
          Config: config,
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
    async listarCotizaciones() {
      return structuredClone((await leer()).Cotizaciones);
    },
    async guardarCotizacion(c, nueva) {
      const clave = `${c.id} v${c.version}`;
      const { items, ...resto } = c;
      await escribir({ action: nueva ? "insert" : "update", sheet: "Cotizaciones", key: CLAVE.Cotizaciones, row: aFila(ESQUEMA.Cotizaciones, { ...resto, clave }) });
      await escribir({
        action: "replace",
        sheet: "Ítems",
        column: "Cotización",
        value: clave,
        rows: items.map((it) => aFila(ESQUEMA["Ítems"], { ...it, clave })),
      });
    },
    async listarSeguimientos() {
      return structuredClone((await leer()).Seguimientos);
    },
    async guardarSeguimiento(s, nuevo) {
      await escribir({ action: nuevo ? "insert" : "update", sheet: "Seguimientos", key: CLAVE.Seguimientos, row: aFila(ESQUEMA.Seguimientos, s) });
    },
    async listarTrabajos() {
      return structuredClone((await leer()).Trabajos);
    },
    async guardarTrabajo(t, nuevo) {
      await escribir({ action: nuevo ? "insert" : "update", sheet: "Trabajos", key: CLAVE.Trabajos, row: aFila(ESQUEMA.Trabajos, t) });
    },
    async listarProductos() {
      await preparar();
      const r = (await llamar({ action: "read", sheets: ["Productos"] })) as { Productos: Record<string, unknown>[] };
      return r.Productos.map(productoDeFila).filter((p) => p.id);
    },
    async guardarProducto(p, nuevo) {
      const actuales = await this.listarProductos();
      if (actuales.some(f => f.slug === p.slug && f.id !== p.id)) return false;
      const { specs, precioCentavos, ivaPct, visible, destacado, porConfirmar, ...datos } = p;
      const row = aFila(ESQUEMA.Productos, {
        ...datos,
        specs: JSON.stringify(specs),
        ivaPct: String(ivaPct ?? ""),
        precioCentavos: String(precioCentavos ?? ""),
        visible: booleanoEnHoja(visible),
        destacado: booleanoEnHoja(destacado),
        porConfirmar: booleanoEnHoja(porConfirmar),
      });
      return (await escribir({ action: nuevo ? "insert" : "update", sheet: "Productos", key: CLAVE.Productos, row })) === true;
    },
    async eliminarProducto(id) {
      await escribir({ action: "replace", sheet: "Productos", column: CLAVE.Productos, value: id, rows: [] });
    },
    async leerConfig() {
      return { ...(await leer()).Config };
    },
  };
}
