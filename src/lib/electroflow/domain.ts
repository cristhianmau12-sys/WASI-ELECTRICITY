/**
 * ElectroFlow: reglas del negocio (clientes, solicitudes, cotizaciones y seguimientos).
 *
 * Funciones puras y una interfaz de repositorio, sin dependencias de Next,
 * del navegador ni de Google. Las usan el panel (/panel), el registro de la
 * web (/api/leads), los adaptadores de datos y las pruebas (`npm test`).
 *
 * Igual que src/lib/leads/core.ts: no importar otros módulos aquí (salvo
 * `import type`), así las pruebas corren con Node sin compilar.
 *
 * Especificación: docs/electroflow.md (estructura aprobada en la Fase 2).
 */
import type { Lead, LeadKind } from "../leads/core";

// --- Catálogos --------------------------------------------------------------

export const CLIENTE_TIPOS = ["Particular", "Negocio", "Comunidad u organización", "Institución"] as const;
export const ORIGENES = ["Web", "WhatsApp", "Local", "Llamada", "Recomendación", "Otro"] as const;
export const CANALES = ["Web", "WhatsApp", "Local", "Llamada"] as const;
export const SOLICITUD_TIPOS = [
  "Lista de pedido",
  "Cotización",
  "Consulta de producto",
  "Energía solar",
  "Visita técnica",
  "Instalación o reparación",
  "Consulta general",
] as const;
export const SOLICITUD_ESTADOS = [
  "Nueva",
  "En revisión",
  "Visita agendada",
  "Cotizada",
  "Ganada",
  "Perdida",
  "Descartada",
] as const;
export const MOTIVOS_CIERRE = ["Precio", "Eligió otro proveedor", "Sin respuesta", "No era viable", "Duplicada", "Otro"] as const;
export const PRIORIDADES = ["Normal", "Urgente"] as const;

export type ClienteTipo = (typeof CLIENTE_TIPOS)[number];
export type Origen = (typeof ORIGENES)[number];
export type Canal = (typeof CANALES)[number];
export type SolicitudTipo = (typeof SOLICITUD_TIPOS)[number];
export type SolicitudEstado = (typeof SOLICITUD_ESTADOS)[number];
export type MotivoCierre = (typeof MOTIVOS_CIERRE)[number];
export type Prioridad = (typeof PRIORIDADES)[number];

/** Estados en los que la solicitud ya no requiere acción. */
export const ESTADOS_CERRADOS: readonly SolicitudEstado[] = ["Ganada", "Perdida", "Descartada"];

/**
 * Pasos que el dueño puede dar a mano. "Cotizada" y "Ganada" no aparecen como
 * destino manual: los pone el sistema al enviar o aceptar una cotización (Fase 4).
 */
export const SOLICITUD_TRANSICIONES: Record<SolicitudEstado, readonly SolicitudEstado[]> = {
  Nueva: ["En revisión", "Visita agendada", "Descartada"],
  "En revisión": ["Visita agendada", "Perdida", "Descartada"],
  "Visita agendada": ["Perdida", "Descartada"],
  Cotizada: ["Perdida"],
  Ganada: [],
  Perdida: ["Nueva"],
  Descartada: ["Nueva"],
};

/** Cerrar como perdida o descartada exige un motivo. */
export const requiereMotivo = (to: SolicitudEstado) => to === "Perdida" || to === "Descartada";

export function puedeCambiar(from: SolicitudEstado, to: SolicitudEstado): boolean {
  return SOLICITUD_TRANSICIONES[from]?.includes(to) ?? false;
}

/** Tipo de solicitud del panel a partir del tipo de la captación web. */
export const TIPO_DESDE_WEB: Record<LeadKind, SolicitudTipo> = {
  pedido: "Lista de pedido",
  cotizacion: "Cotización",
  consulta: "Consulta de producto",
  solar: "Energía solar",
  visita: "Visita técnica",
  contacto: "Consulta general",
  general: "Consulta general",
};

// --- Entidades --------------------------------------------------------------

export type Cliente = {
  id: string; // CLI-0001
  nombre: string;
  telefono: string; // solo dígitos, con 593 al inicio; "" si no dejó
  comunidad: string;
  referencia: string;
  tipo: ClienteTipo;
  rucCedula: string;
  correo: string;
  origen: Origen;
  consentimiento: string; // ISO: cuándo aceptó el registro de sus datos
  estado: "Activo" | "Archivado";
  notas: string;
  creado: string;
  actualizado: string;
};

export type Solicitud = {
  codigo: string; // WASI-XXXXX
  clienteId: string;
  tipo: SolicitudTipo;
  canal: Canal;
  descripcion: string;
  origenWeb: string; // fuente / medio / campaña, solo si vino de la web
  prioridad: Prioridad;
  estado: SolicitudEstado;
  motivoCierre: MotivoCierre | "";
  recibida: string;
  primeraRespuesta: string;
  actualizado: string;
};

export type Producto = {
  id: string;
  slug: string;
  nombre: string;
  categoria: string;
  marca: string;
  descripcion: string;
  specs: { clave: string; valor: string }[];
  unidad?: Unidad;
  precioCentavos?: number;
  ivaPct?: number;
  foto: string;
  visible: boolean;
  destacado: boolean;
  porConfirmar: boolean;
};

export type Evento = {
  fecha: string;
  entidad: "cliente" | "solicitud" | "cotizacion" | "seguimiento" | "trabajo";
  id: string;
  accion: string; // texto legible: "Estado: Nueva → En revisión"
  usuario: string;
};

/** Acceso a los datos. Lo implementan el adaptador en memoria y el de Google Sheets. */
export interface Repositorio {
  listarClientes(): Promise<Cliente[]>;
  listarSolicitudes(): Promise<Solicitud[]>;
  historial(ids: string[]): Promise<Evento[]>;
  /**
   * Siguiente número correlativo para el prefijo: "CLI", "SEG", "TRB" o "COT2026" (uno por año).
   * Debe ser atómico en el adaptador.
   */
  siguienteNumero(prefijo: string): Promise<number>;
  guardarCliente(c: Cliente, nuevo: boolean): Promise<void>;
  guardarSolicitud(s: Solicitud, nueva: boolean): Promise<void>;
  registrar(e: Evento): Promise<void>;
  /** Todas las versiones, con sus ítems. */
  listarCotizaciones(): Promise<Cotizacion[]>;
  /** Guarda la versión (id + version) y reemplaza sus ítems. */
  guardarCotizacion(c: Cotizacion, nueva: boolean): Promise<void>;
  listarSeguimientos(): Promise<Seguimiento[]>;
  guardarSeguimiento(s: Seguimiento, nuevo: boolean): Promise<void>;
  listarProductos(): Promise<Producto[]>;
  /** Devuelve false si el slug pertenece a otra fila. La comprobación y la escritura son atómicas. */
  guardarProducto(p: Producto, nuevo: boolean): Promise<boolean>;
  eliminarProducto(id: string): Promise<void>;
  listarTrabajos(): Promise<Trabajo[]>;
  guardarTrabajo(t: Trabajo, nuevo: boolean): Promise<void>;
  /** Valores de la pestaña Config; lo que falte se completa con CONFIG_PREDETERMINADA. */
  leerConfig(): Promise<Partial<Config>>;
}

// --- Limpieza y validación ---------------------------------------------------

export const LIMITES = {
  nombre: 80,
  comunidad: 80,
  referencia: 200,
  correo: 120,
  descripcion: 2000,
  notas: 2000,
} as const;

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Mismo criterio que la captación: sin caracteres de control, espacios normalizados, largo máximo. */
export function limpiar(v: unknown, max: number, multilinea = false): string {
  if (typeof v !== "string") return "";
  let s = v.replace(CONTROL, "");
  s = multilinea ? s.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ");
  return s.trim().slice(0, max);
}

/**
 * Teléfono a formato único para detectar clientes repetidos:
 * "098 506 9761", "0985069761" y "+593 98 506 9761" → "593985069761".
 * Devuelve "" si está vacío y null si no es un número válido.
 */
export function normalizarTelefono(v: unknown): string | null {
  if (typeof v !== "string" || !v.trim()) return "";
  let d = v.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0") && (d.length === 10 || d.length === 9)) d = "593" + d.slice(1); // celular 09… o fijo 0X…
  if (d.length < 7 || d.length > 15) return null;
  return d;
}

/** Para mostrar: 593985069761 → 098 506 9761. Otros países quedan con +. */
export function telefonoLegible(t: string): string {
  if (!t) return "";
  if (t.startsWith("593") && t.length === 12) return `0${t.slice(3, 5)} ${t.slice(5, 8)} ${t.slice(8)}`;
  if (t.startsWith("593") && t.length === 11) return `0${t.slice(3, 4)} ${t.slice(4, 7)} ${t.slice(7)}`;
  return `+${t}`;
}

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const incluido = <T extends string>(lista: readonly T[], v: unknown): v is T => typeof v === "string" && (lista as readonly string[]).includes(v);

export type Errores<K extends string> = Partial<Record<K, string>>;
type Ok<T> = { ok: true; valor: T };
type Falla<K extends string> = { ok: false; errores: Errores<K> };

export type ClienteEntrada = Pick<Cliente, "nombre" | "telefono" | "comunidad" | "referencia" | "tipo" | "rucCedula" | "correo" | "notas">;
type CampoCliente = keyof ClienteEntrada | "consentimiento";

/** Valida los datos de un cliente tal como llegan de un formulario. */
export function validarCliente(raw: Record<string, unknown>, opciones: { exigirConsentimiento: boolean }): Ok<ClienteEntrada> | Falla<CampoCliente> {
  const e: Errores<CampoCliente> = {};
  const nombre = limpiar(raw.nombre, LIMITES.nombre);
  const comunidad = limpiar(raw.comunidad, LIMITES.comunidad);
  const telefono = normalizarTelefono(raw.telefono);
  const rucCedula = limpiar(raw.rucCedula, 13).replace(/\D/g, "");
  const correo = limpiar(raw.correo, LIMITES.correo).toLowerCase();
  if (nombre.length < 2) e.nombre = "Escribe el nombre.";
  if (comunidad.length < 2) e.comunidad = "Escribe la comunidad, barrio o sector.";
  if (telefono === null) e.telefono = "Revisa el número (7 a 15 dígitos) o déjalo vacío.";
  if (rucCedula && rucCedula.length !== 10 && rucCedula.length !== 13) e.rucCedula = "La cédula tiene 10 dígitos y el RUC 13.";
  if (correo && !CORREO.test(correo)) e.correo = "Revisa el correo.";
  // "tipoCliente" en los formularios: "tipo" es el de la solicitud cuando ambos van juntos.
  const tipo = incluido(CLIENTE_TIPOS, raw.tipoCliente) ? raw.tipoCliente : "Particular";
  if (opciones.exigirConsentimiento && !raw.consentimiento) e.consentimiento = "Confirma que el cliente aceptó el registro de sus datos.";
  if (Object.keys(e).length) return { ok: false, errores: e };
  return {
    ok: true,
    valor: {
      nombre,
      comunidad,
      telefono: telefono ?? "",
      referencia: limpiar(raw.referencia, LIMITES.referencia),
      tipo,
      rucCedula,
      correo,
      notas: limpiar(raw.notas, LIMITES.notas, true),
    },
  };
}

export type SolicitudEntrada = Pick<Solicitud, "tipo" | "canal" | "descripcion" | "prioridad">;

export function validarSolicitud(raw: Record<string, unknown>): Ok<SolicitudEntrada> | Falla<keyof SolicitudEntrada> {
  const e: Errores<keyof SolicitudEntrada> = {};
  const descripcion = limpiar(raw.descripcion, LIMITES.descripcion, true);
  if (!incluido(SOLICITUD_TIPOS, raw.tipo)) e.tipo = "Elige el tipo de solicitud.";
  if (!incluido(CANALES, raw.canal)) e.canal = "Elige por dónde llegó.";
  if (descripcion.length < 5) e.descripcion = "Describe brevemente lo que necesita.";
  if (Object.keys(e).length) return { ok: false, errores: e };
  return {
    ok: true,
    valor: {
      tipo: raw.tipo as SolicitudTipo,
      canal: raw.canal as Canal,
      descripcion,
      prioridad: incluido(PRIORIDADES, raw.prioridad) ? raw.prioridad : "Normal",
    },
  };
}

// --- Identificadores ------------------------------------------------------------

export const idCliente = (n: number) => `CLI-${String(n).padStart(4, "0")}`;
export const esIdCliente = (s: string) => /^CLI-\d{4,}$/.test(s);

const ALFABETO = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
/** Mismo formato que la captación web (WASI-XXXXX, sin 0/O ni 1/I/L). */
export function codigoSolicitud(random: (n: number) => Uint8Array = aleatorio): string {
  const out: string[] = [];
  while (out.length < 5) for (const b of random(8)) if (b < 248 && out.length < 5) out.push(ALFABETO[b % ALFABETO.length]);
  return `WASI-${out.join("")}`;
}
function aleatorio(n: number) {
  const a = new Uint8Array(n);
  globalThis.crypto.getRandomValues(a);
  return a;
}

// --- Casos de uso -----------------------------------------------------------------

/** Error esperado (dato inválido, paso no permitido): su mensaje se muestra tal cual al usuario. */
export class ErrorNegocio extends Error {
  // Sin propiedades de parámetro: Node ejecuta este archivo quitando solo los tipos.
  errores: Record<string, string>;
  constructor(message: string, errores: Record<string, string> = {}) {
    super(message);
    this.name = "ErrorNegocio";
    this.errores = errores;
  }
}

type Contexto = { repo: Repositorio; usuario: string; ahora?: () => Date };
const ahoraIso = (ctx: Contexto) => (ctx.ahora?.() ?? new Date()).toISOString();

export async function buscarPorTelefono(repo: Repositorio, telefono: string): Promise<Cliente | undefined> {
  if (!telefono) return undefined;
  return (await repo.listarClientes()).find((c) => c.telefono === telefono);
}

/** Clientes sin teléfono que podrían ser la misma persona (mismo nombre y comunidad). */
export function posiblesDuplicados(clientes: Cliente[], c: Pick<Cliente, "id" | "nombre" | "comunidad">): Cliente[] {
  const k = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  return clientes.filter((x) => x.id !== c.id && k(x.nombre) === k(c.nombre) && k(x.comunidad) === k(c.comunidad));
}

async function crearCliente(ctx: Contexto, datos: ClienteEntrada, origen: Origen, consentimiento: string): Promise<Cliente> {
  const ahora = ahoraIso(ctx);
  const c: Cliente = {
    id: idCliente(await ctx.repo.siguienteNumero("CLI")),
    ...datos,
    origen,
    consentimiento,
    estado: "Activo",
    creado: ahora,
    actualizado: ahora,
  };
  await ctx.repo.guardarCliente(c, true);
  await ctx.repo.registrar({ fecha: ahora, entidad: "cliente", id: c.id, accion: `Cliente registrado (${origen})`, usuario: ctx.usuario });
  return c;
}

async function codigoLibre(repo: Repositorio, propuesto?: string): Promise<string> {
  const usados = new Set((await repo.listarSolicitudes()).map((s) => s.codigo));
  if (propuesto && !usados.has(propuesto)) return propuesto;
  let c = codigoSolicitud();
  while (usados.has(c)) c = codigoSolicitud();
  return c;
}

/**
 * Registro desde el panel (mostrador, llamada, WhatsApp): si el teléfono ya es de
 * un cliente, la solicitud se suma a ese cliente; si no, se crea uno nuevo.
 */
export async function registrarSolicitud(
  ctx: Contexto,
  raw: Record<string, unknown>,
): Promise<{ solicitud: Solicitud; cliente: Cliente; clienteExistente: boolean }> {
  // Si el teléfono ya es de un cliente, se usa su ficha (con el permiso que ya dio) y no se piden sus datos.
  const tel = normalizarTelefono(raw.telefono);
  let cliente = tel ? await buscarPorTelefono(ctx.repo, tel) : undefined;
  const existente = !!cliente;
  const vc = existente ? null : validarCliente(raw, { exigirConsentimiento: true });
  const vs = validarSolicitud(raw);
  if ((vc && !vc.ok) || !vs.ok) {
    const errores = { ...(vc && !vc.ok ? vc.errores : {}), ...(vs.ok ? {} : vs.errores) };
    throw new ErrorNegocio("Revisa los datos marcados.", errores as Record<string, string>);
  }
  const ahora = ahoraIso(ctx);
  if (!cliente) {
    if (!vc?.ok) throw new ErrorNegocio("Revisa los datos del cliente.");
    cliente = await crearCliente(ctx, vc.valor, vs.valor.canal === "Web" ? "Web" : vs.valor.canal, ahora);
  }
  const s: Solicitud = {
    codigo: await codigoLibre(ctx.repo),
    clienteId: cliente.id,
    ...vs.valor,
    origenWeb: "",
    estado: "Nueva",
    motivoCierre: "",
    recibida: ahora,
    primeraRespuesta: "",
    actualizado: ahora,
  };
  await ctx.repo.guardarSolicitud(s, true);
  await ctx.repo.registrar({ fecha: ahora, entidad: "solicitud", id: s.codigo, accion: `Solicitud registrada (${s.canal})`, usuario: ctx.usuario });
  return { solicitud: s, cliente, clienteExistente: existente };
}

/**
 * Entrada automática desde la web (/api/leads). El lead ya viene validado por
 * parseLead; conserva su código WASI-XXXXX para que coincida con el WhatsApp.
 */
export async function registrarLeadWeb(ctx: Contexto, lead: Lead): Promise<{ solicitud: Solicitud; cliente: Cliente; duplicada: boolean }> {
  const existentes = await ctx.repo.listarSolicitudes();
  const repetida = existentes.find((s) => s.codigo === lead.code);
  if (repetida) {
    const c = (await ctx.repo.listarClientes()).find((x) => x.id === repetida.clienteId)!;
    return { solicitud: repetida, cliente: c, duplicada: true };
  }
  const ahora = ahoraIso(ctx);
  const telefono = normalizarTelefono(lead.phone) || "";
  let cliente = await buscarPorTelefono(ctx.repo, telefono);
  if (!cliente) {
    cliente = await crearCliente(
      ctx,
      { nombre: lead.name, comunidad: lead.community, telefono, referencia: "", tipo: "Particular", rucCedula: "", correo: "", notas: "" },
      "Web",
      lead.createdAt || ahora, // la casilla de permiso es obligatoria en la web
    );
  }
  const o = lead.origin;
  const s: Solicitud = {
    codigo: lead.code,
    clienteId: cliente.id,
    tipo: TIPO_DESDE_WEB[lead.kind],
    canal: "Web",
    descripcion: limpiar(lead.message, LIMITES.descripcion, true) || "(sin mensaje)",
    origenWeb: [...new Set([o.source, o.medium, o.campaign].filter(Boolean))].join(" / "),
    prioridad: "Normal",
    estado: "Nueva",
    motivoCierre: "",
    recibida: ahora,
    primeraRespuesta: "",
    actualizado: ahora,
  };
  await ctx.repo.guardarSolicitud(s, true);
  await ctx.repo.registrar({ fecha: ahora, entidad: "solicitud", id: s.codigo, accion: `Solicitud recibida desde la web (${s.tipo})`, usuario: "web" });
  return { solicitud: s, cliente, duplicada: false };
}

export async function cambiarEstado(ctx: Contexto, codigo: string, to: unknown, motivo?: unknown): Promise<Solicitud> {
  const s = (await ctx.repo.listarSolicitudes()).find((x) => x.codigo === codigo);
  if (!s) throw new ErrorNegocio("La solicitud no existe.");
  if (!incluido(SOLICITUD_ESTADOS, to) || !puedeCambiar(s.estado, to)) throw new ErrorNegocio(`No se puede pasar de ${s.estado} a ${String(to)}.`);
  if (requiereMotivo(to) && !incluido(MOTIVOS_CIERRE, motivo)) throw new ErrorNegocio("Elige el motivo de cierre.", { motivo: "Elige el motivo de cierre." });
  const ahora = ahoraIso(ctx);
  const antes = s.estado;
  const n: Solicitud = {
    ...s,
    estado: to,
    motivoCierre: requiereMotivo(to) ? (motivo as MotivoCierre) : to === "Nueva" ? "" : s.motivoCierre,
    primeraRespuesta: s.primeraRespuesta || (antes === "Nueva" ? ahora : ""),
    actualizado: ahora,
  };
  await ctx.repo.guardarSolicitud(n, false);
  await ctx.repo.registrar({
    fecha: ahora,
    entidad: "solicitud",
    id: codigo,
    accion: `Estado: ${antes} → ${to}${requiereMotivo(to) ? ` (${motivo})` : ""}`,
    usuario: ctx.usuario,
  });
  return n;
}

export async function actualizarCliente(ctx: Contexto, id: string, raw: Record<string, unknown>): Promise<Cliente> {
  const clientes = await ctx.repo.listarClientes();
  const c = clientes.find((x) => x.id === id);
  if (!c) throw new ErrorNegocio("El cliente no existe.");
  const v = validarCliente(raw, { exigirConsentimiento: false });
  if (!v.ok) throw new ErrorNegocio("Revisa los datos marcados.", v.errores as Record<string, string>);
  if (v.valor.telefono && clientes.some((x) => x.id !== id && x.telefono === v.valor.telefono)) {
    throw new ErrorNegocio("Ese teléfono ya es de otro cliente.", { telefono: "Ese teléfono ya es de otro cliente." });
  }
  const ahora = ahoraIso(ctx);
  const cambios = (Object.keys(v.valor) as (keyof ClienteEntrada)[]).filter((k) => v.valor[k] !== c[k]);
  if (!cambios.length) return c;
  const n: Cliente = { ...c, ...v.valor, actualizado: ahora };
  await ctx.repo.guardarCliente(n, false);
  await ctx.repo.registrar({ fecha: ahora, entidad: "cliente", id, accion: `Datos actualizados: ${cambios.join(", ")}`, usuario: ctx.usuario });
  return n;
}

// --- Consultas para las pantallas -----------------------------------------------

export function resumenHoy(solicitudes: Solicitud[], clientes: Cliente[], hoy: Date) {
  const inicioSemana = new Date(hoy);
  inicioSemana.setDate(hoy.getDate() - 6);
  inicioSemana.setHours(0, 0, 0, 0);
  const porId = new Map(clientes.map((c) => [c.id, c]));
  const nuevas = solicitudes.filter((s) => s.estado === "Nueva").sort((a, b) => a.recibida.localeCompare(b.recibida));
  return {
    nuevas,
    abiertas: solicitudes.filter((s) => !ESTADOS_CERRADOS.includes(s.estado)).length,
    semana: solicitudes.filter((s) => new Date(s.recibida) >= inicioSemana).length,
    clientes: clientes.filter((c) => c.estado === "Activo").length,
    sinTelefono: nuevas.filter((s) => !porId.get(s.clienteId)?.telefono),
    visitas: solicitudes.filter((s) => s.estado === "Visita agendada"),
  };
}

export function buscarSolicitudes(solicitudes: Solicitud[], clientes: Cliente[], q: string, filtro: string) {
  const porId = new Map(clientes.map((c) => [c.id, c]));
  const t = q.trim().toLowerCase();
  return solicitudes
    .filter((s) =>
      filtro === "Todas" ? true : filtro === "Abiertas" || !filtro ? !ESTADOS_CERRADOS.includes(s.estado) : s.estado === filtro,
    )
    .filter((s) => {
      if (!t) return true;
      const c = porId.get(s.clienteId);
      return [s.codigo, s.tipo, s.descripcion, c?.nombre, c?.comunidad, c?.telefono].join(" ").toLowerCase().includes(t);
    })
    .sort((a, b) => b.recibida.localeCompare(a.recibida));
}

// =================================================================================
// Fase 4: cotizaciones, ítems, seguimientos y "Sigue tu pedido"
// =================================================================================

// --- Configuración -------------------------------------------------------------

export type Config = {
  /** IVA en porcentaje (15 = 15 %). Hasta 2 decimales. */
  ivaPct: number;
  /** Validez por defecto de una cotización, en días. */
  validezDias: number;
  /** Días después de enviar una cotización para el seguimiento sugerido. */
  diasSeguimiento: number;
  /** Condiciones por defecto (forma de pago, entrega). Vacío hasta que el dueño las escriba. */
  condiciones: string;
};

/** IVA general de Ecuador: 15 %. El resto, valores iniciales que el dueño puede cambiar en la hoja. */
export const CONFIG_PREDETERMINADA: Config = { ivaPct: 15, validezDias: 15, diasSeguimiento: 3, condiciones: "" };

export function configEfectiva(parcial: Partial<Config>): Config {
  const n = (v: unknown, min: number, max: number, def: number) => {
    const x = typeof v === "number" ? v : Number(String(v ?? "").replace(",", "."));
    return Number.isFinite(x) && x >= min && x <= max && String(v ?? "").trim() !== "" ? x : def;
  };
  const d = CONFIG_PREDETERMINADA;
  return {
    ivaPct: n(parcial.ivaPct, 0, 100, d.ivaPct),
    validezDias: Math.round(n(parcial.validezDias, 1, 90, d.validezDias)),
    diasSeguimiento: Math.round(n(parcial.diasSeguimiento, 1, 60, d.diasSeguimiento)),
    condiciones: limpiar(parcial.condiciones ?? d.condiciones, 1500, true),
  };
}

// --- Fechas locales (Ecuador) ---------------------------------------------------

export const ZONA = "America/Guayaquil";

/** "AAAA-MM-DD" del día en Ecuador para ese instante. */
export function diaLocal(fecha: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit" }).format(fecha);
}

/** Suma días a una fecha "AAAA-MM-DD" (calendario, sin horas). */
export function sumarDias(dia: string, n: number): string {
  const [a, m, d] = dia.split("-").map(Number);
  const f = new Date(Date.UTC(a, m - 1, d + n));
  return f.toISOString().slice(0, 10);
}

const esDia = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

// --- Dinero -----------------------------------------------------------------------

/**
 * Montos siempre en centavos enteros: nunca se suman decimales.
 * Acepta "125", "125.5", "125,50" y "$ 1.234,56" / "1,234.56" (el último separador
 * con 1 o 2 dígitos es el decimal). Devuelve null si no es un monto válido.
 */
export function aCentavos(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) && v >= 0 ? Math.round(v * 100) : null;
  if (typeof v !== "string") return null;
  let t = v.replace(/[\s$]/g, "");
  if (!t) return null;
  const m = t.match(/^(.*?)([.,](\d{1,2}))?$/);
  if (!m) return null;
  const entero = m[1].replace(/[.,](?=\d{3}(?:[.,]|$))/g, "");
  if (!/^\d+$/.test(entero || "0") || entero.length > 9) return null;
  t = `${entero || "0"}.${(m[3] ?? "0").padEnd(2, "0")}`;
  const [e, d] = t.split(".");
  return Number(e) * 100 + Number(d);
}

/** Cantidad con hasta 2 decimales (metros de cable), como centésimas enteras. */
export function aCentesimas(v: unknown): number | null {
  const s = typeof v === "number" ? String(v) : typeof v === "string" ? v.trim().replace(",", ".") : "";
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(s)) return null;
  const [e, d = ""] = s.split(".");
  const n = Number(e) * 100 + Number(d.padEnd(2, "0"));
  return n > 0 ? n : null;
}

/** División entera con redondeo de la mitad hacia arriba (montos positivos). */
const dividirRedondeando = (a: number, b: number) => Math.floor((a + b / 2) / b);

/** cantidad × precio, redondeado al centavo. */
export const totalLinea = (cantidadCentesimas: number, precioCent: number) => dividirRedondeando(cantidadCentesimas * precioCent, 100);

export function calcularTotales(items: Pick<ItemCotizacion, "cantidad" | "precioUnit">[], descuento: number, ivaPct: number) {
  const lineas = items.map((i) => totalLinea(Math.round(i.cantidad * 100), i.precioUnit));
  const subtotal = lineas.reduce((a, b) => a + b, 0);
  const base = Math.max(0, subtotal - descuento);
  const iva = dividirRedondeando(base * Math.round(ivaPct * 100), 10000);
  return { lineas, subtotal, base, iva, total: base + iva };
}

/** 12550 → "$ 125,50" (dólares, formato de Ecuador). */
export function fDinero(cent: number): string {
  const s = new Intl.NumberFormat("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(cent / 100);
  return `$ ${s}`;
}

// --- Cotizaciones -------------------------------------------------------------------

export const ITEM_TIPOS = ["Producto", "Mano de obra", "Traslado", "Otro"] as const;
export const UNIDADES = ["u", "m", "rollo", "caja", "global", "día"] as const;
export const COTIZACION_ESTADOS = ["Borrador", "Enviada", "En negociación", "Aceptada", "Rechazada", "Vencida"] as const;
export const MOTIVOS_RECHAZO = ["Precio", "Eligió otro proveedor", "Pospuso la compra", "Sin respuesta", "Otro"] as const;

export type ItemTipo = (typeof ITEM_TIPOS)[number];
export type Unidad = (typeof UNIDADES)[number];
export type CotizacionEstado = (typeof COTIZACION_ESTADOS)[number];
export type MotivoRechazo = (typeof MOTIVOS_RECHAZO)[number];

export const COTIZACION_TRANSICIONES: Record<CotizacionEstado, readonly CotizacionEstado[]> = {
  Borrador: ["Enviada"],
  Enviada: ["En negociación", "Aceptada", "Rechazada", "Vencida"],
  "En negociación": ["Aceptada", "Rechazada", "Vencida"],
  Aceptada: [],
  Rechazada: [],
  Vencida: ["Enviada"],
};
/** Estados en los que "Editar" crea una versión nueva (lo enviado no se toca). */
export const ESTADOS_CON_VERSION: readonly CotizacionEstado[] = ["Enviada", "En negociación", "Vencida"];
/** Esperan respuesta del cliente. */
export const ESTADOS_ESPERANDO: readonly CotizacionEstado[] = ["Enviada", "En negociación"];

export type ItemCotizacion = {
  orden: number;
  tipo: ItemTipo;
  descripcion: string;
  marca: string;
  /** Con hasta 2 decimales (2.5 m). */
  cantidad: number;
  unidad: Unidad;
  /** Centavos. */
  precioUnit: number;
  /** Centavos, calculado. */
  total: number;
};

export type Cotizacion = {
  id: string; // COT-2026-001
  version: number;
  solicitudCodigo: string;
  clienteId: string;
  titulo: string;
  items: ItemCotizacion[];
  subtotal: number; // centavos, calculado
  descuento: number;
  ivaPct: number;
  iva: number;
  total: number;
  validezDias: number;
  condiciones: string;
  estado: CotizacionEstado;
  motivoRechazo: MotivoRechazo | "";
  creada: string;
  enviada: string;
  respondida: string;
  /** Si hay una versión posterior: cuándo se reemplazó. Las listas muestran solo la vigente. */
  reemplazada: string;
  actualizado: string;
};

export const idCotizacion = (anio: number, n: number) => `COT-${anio}-${String(n).padStart(3, "0")}`;
export const claveCotizacion = (c: Pick<Cotizacion, "id" | "version">) => `${c.id} v${c.version}`;

export type CotizacionEntrada = Pick<Cotizacion, "titulo" | "descuento" | "ivaPct" | "validezDias" | "condiciones"> & {
  items: Omit<ItemCotizacion, "total">[];
};

/**
 * Valida lo que manda el editor. `raw.items` es una lista de filas; las filas
 * completamente vacías se ignoran. Los totales los calcula siempre el servidor.
 * Errores por fila: "item.0.descripcion", "item.2.precio", etc.
 */
export function validarCotizacion(raw: Record<string, unknown>, config: Config): Ok<CotizacionEntrada> | Falla<string> {
  const e: Record<string, string> = {};
  const titulo = limpiar(raw.titulo, 120);
  if (titulo.length < 3) e.titulo = "Escribe un título (por ejemplo, «Sistema solar aislado 1,2 kWp»).";
  const descuento = String(raw.descuento ?? "").trim() ? aCentavos(raw.descuento) : 0;
  if (descuento === null) e.descuento = "Revisa el descuento.";
  const ivaTxt = String(raw.ivaPct ?? "").trim().replace(",", ".");
  const ivaPct = ivaTxt === "" ? config.ivaPct : /^\d{1,3}(\.\d{1,2})?$/.test(ivaTxt) ? Number(ivaTxt) : NaN;
  if (!Number.isFinite(ivaPct) || ivaPct > 100) e.ivaPct = "Revisa el IVA (por ejemplo, 15).";
  const valTxt = String(raw.validezDias ?? "").trim();
  const validezDias = valTxt === "" ? config.validezDias : /^\d{1,2}$/.test(valTxt) ? Number(valTxt) : NaN;
  if (!(validezDias >= 1 && validezDias <= 90)) e.validezDias = "La validez va de 1 a 90 días.";

  const filas = Array.isArray(raw.items) ? (raw.items as Record<string, unknown>[]) : [];
  const items: Omit<ItemCotizacion, "total">[] = [];
  filas.slice(0, 60).forEach((f, i) => {
    const vacia = ["descripcion", "marca", "cantidad", "precio"].every((k) => !String(f?.[k] ?? "").trim());
    if (vacia) return;
    const descripcion = limpiar(f.descripcion, 200);
    const cantidad = aCentesimas(f.cantidad);
    const precio = aCentavos(f.precio);
    if (descripcion.length < 2) e[`item.${i}.descripcion`] = "Describe el ítem.";
    if (cantidad === null) e[`item.${i}.cantidad`] = "Cantidad mayor que 0, hasta 2 decimales.";
    if (precio === null) e[`item.${i}.precio`] = "Revisa el precio.";
    items.push({
      orden: items.length + 1,
      tipo: incluido(ITEM_TIPOS, f.tipo) ? f.tipo : "Producto",
      descripcion,
      marca: limpiar(f.marca, 60),
      cantidad: (cantidad ?? 0) / 100,
      unidad: incluido(UNIDADES, f.unidad) ? f.unidad : "u",
      precioUnit: precio ?? 0,
    });
  });
  if (filas.length > 60) e.items = "Máximo 60 ítems por cotización.";
  if (descuento !== null && !e.descuento) {
    const { subtotal } = calcularTotales(items, 0, 0);
    if (descuento > subtotal) e.descuento = "El descuento no puede ser mayor que el subtotal.";
  }
  if (Object.keys(e).length) return { ok: false, errores: e };
  return {
    ok: true,
    valor: { titulo, descuento: descuento ?? 0, ivaPct, validezDias, condiciones: limpiar(raw.condiciones, 1500, true), items },
  };
}

/** Aplica los datos validados y recalcula todos los montos. */
function conTotales(base: Cotizacion, v: CotizacionEntrada): Cotizacion {
  const t = calcularTotales(v.items, v.descuento, v.ivaPct);
  return {
    ...base,
    titulo: v.titulo,
    condiciones: v.condiciones,
    validezDias: v.validezDias,
    ivaPct: v.ivaPct,
    descuento: v.descuento,
    items: v.items.map((it, i) => ({ ...it, orden: i + 1, total: t.lineas[i] })),
    subtotal: t.subtotal,
    iva: t.iva,
    total: t.total,
  };
}

/** Versión vigente de cada cotización (la de número más alto). */
export function vigentes(cots: Cotizacion[]): Cotizacion[] {
  const m = new Map<string, Cotizacion>();
  for (const c of cots) if (!m.has(c.id) || m.get(c.id)!.version < c.version) m.set(c.id, c);
  return [...m.values()];
}

async function vigente(repo: Repositorio, id: string): Promise<Cotizacion> {
  const c = vigentes((await repo.listarCotizaciones()).filter((x) => x.id === id))[0];
  if (!c) throw new ErrorNegocio("La cotización no existe.");
  return c;
}

/** Fecha (día local) hasta la que vale una cotización enviada, o "" si no se envió. */
export function venceEl(c: Pick<Cotizacion, "enviada" | "validezDias">): string {
  return c.enviada ? sumarDias(diaLocal(new Date(c.enviada)), c.validezDias) : "";
}

/** Enviada o en negociación y pasada su validez: el panel propone marcarla vencida. */
export function pasoLaValidez(c: Cotizacion, ahora: Date): boolean {
  return ESTADOS_ESPERANDO.includes(c.estado) && !!c.enviada && venceEl(c) < diaLocal(ahora);
}

export async function crearCotizacion(ctx: Contexto, solicitudCodigo: string, raw: Record<string, unknown>): Promise<Cotizacion> {
  const s = (await ctx.repo.listarSolicitudes()).find((x) => x.codigo === solicitudCodigo);
  if (!s) throw new ErrorNegocio("La solicitud no existe.");
  if (s.estado === "Perdida" || s.estado === "Descartada") throw new ErrorNegocio(`La solicitud está ${s.estado.toLowerCase()}: reábrela antes de cotizar.`);
  const config = configEfectiva(await ctx.repo.leerConfig());
  const v = validarCotizacion(raw, config);
  if (!v.ok) throw new ErrorNegocio("Revisa los datos marcados.", v.errores as Record<string, string>);
  const ahoraD = ctx.ahora?.() ?? new Date();
  const ahora = ahoraD.toISOString();
  const anio = Number(diaLocal(ahoraD).slice(0, 4));
  const vacia: Cotizacion = {
    id: idCotizacion(anio, await ctx.repo.siguienteNumero(`COT${anio}`)),
    version: 1,
    solicitudCodigo,
    clienteId: s.clienteId,
    titulo: "",
    items: [],
    subtotal: 0,
    descuento: 0,
    ivaPct: config.ivaPct,
    iva: 0,
    total: 0,
    validezDias: config.validezDias,
    condiciones: "",
    estado: "Borrador",
    motivoRechazo: "",
    creada: ahora,
    enviada: "",
    respondida: "",
    reemplazada: "",
    actualizado: ahora,
  };
  const c = conTotales(vacia, v.valor);
  await ctx.repo.guardarCotizacion(c, true);
  await ctx.repo.registrar({ fecha: ahora, entidad: "cotizacion", id: c.id, accion: `Cotización creada (borrador) · ${fDinero(c.total)}`, usuario: ctx.usuario });
  await ctx.repo.registrar({ fecha: ahora, entidad: "solicitud", id: solicitudCodigo, accion: `Cotización ${c.id} creada`, usuario: ctx.usuario });
  return c;
}

/**
 * Editar: un borrador se corrige en el lugar. Una cotización ya enviada no se
 * toca: se crea la versión siguiente en borrador y la anterior queda como
 * registro de lo que vio el cliente.
 */
export async function editarCotizacion(ctx: Contexto, id: string, raw: Record<string, unknown>): Promise<Cotizacion> {
  const actual = await vigente(ctx.repo, id);
  if (actual.estado !== "Borrador" && !ESTADOS_CON_VERSION.includes(actual.estado)) {
    throw new ErrorNegocio(`Una cotización ${actual.estado.toLowerCase()} ya no se modifica.`);
  }
  const v = validarCotizacion(raw, configEfectiva(await ctx.repo.leerConfig()));
  if (!v.ok) throw new ErrorNegocio("Revisa los datos marcados.", v.errores as Record<string, string>);
  const ahora = ahoraIso(ctx);
  if (actual.estado === "Borrador") {
    const n = conTotales({ ...actual, actualizado: ahora }, v.valor);
    await ctx.repo.guardarCotizacion(n, false);
    await ctx.repo.registrar({ fecha: ahora, entidad: "cotizacion", id, accion: `Borrador v${n.version} editado · ${fDinero(n.total)}`, usuario: ctx.usuario });
    return n;
  }
  await ctx.repo.guardarCotizacion({ ...actual, reemplazada: ahora, actualizado: ahora }, false);
  const n = conTotales(
    {
      ...actual,
      version: actual.version + 1,
      estado: "Borrador",
      motivoRechazo: "",
      creada: ahora,
      enviada: "",
      respondida: "",
      reemplazada: "",
      actualizado: ahora,
    },
    v.valor,
  );
  await ctx.repo.guardarCotizacion(n, true);
  await ctx.repo.registrar({
    fecha: ahora,
    entidad: "cotizacion",
    id,
    accion: `Versión ${n.version} creada (la v${actual.version} queda como registro) · ${fDinero(n.total)}`,
    usuario: ctx.usuario,
  });
  return n;
}

/**
 * Cambio de estado de la cotización vigente, con sus efectos:
 * - Enviada: exige ítems y total > 0; la solicitud pasa sola a Cotizada; puede agendar el seguimiento sugerido.
 * - Aceptada: la solicitud pasa a Ganada.
 * - Rechazada: pide motivo.
 * - Vencida → Enviada (renovar): la validez vuelve a contar desde hoy.
 */
export async function cambiarEstadoCotizacion(
  ctx: Contexto,
  id: string,
  to: unknown,
  opciones: { motivo?: unknown; agendarSeguimiento?: boolean } = {},
): Promise<{ cotizacion: Cotizacion; seguimiento?: Seguimiento }> {
  const c = await vigente(ctx.repo, id);
  if (!incluido(COTIZACION_ESTADOS, to) || !COTIZACION_TRANSICIONES[c.estado].includes(to)) {
    throw new ErrorNegocio(`No se puede pasar de ${c.estado} a ${String(to)}.`);
  }
  if (to === "Enviada" && (!c.items.length || c.total <= 0)) throw new ErrorNegocio("Para enviarla, agrega al menos un ítem con precio.");
  if (to === "Rechazada" && !incluido(MOTIVOS_RECHAZO, opciones.motivo)) {
    throw new ErrorNegocio("Elige el motivo del rechazo.", { motivo: "Elige el motivo del rechazo." });
  }
  const ahora = ahoraIso(ctx);
  const n: Cotizacion = {
    ...c,
    estado: to,
    enviada: to === "Enviada" ? ahora : c.enviada,
    respondida: to === "Aceptada" || to === "Rechazada" ? ahora : c.respondida,
    motivoRechazo: to === "Rechazada" ? (opciones.motivo as MotivoRechazo) : c.motivoRechazo,
    actualizado: ahora,
  };
  await ctx.repo.guardarCotizacion(n, false);
  await ctx.repo.registrar({
    fecha: ahora,
    entidad: "cotizacion",
    id,
    accion: `v${n.version}: ${c.estado} → ${to}${to === "Rechazada" ? ` (${n.motivoRechazo})` : ""}${c.estado === "Vencida" ? " (renovada)" : ""}`,
    usuario: ctx.usuario,
  });

  // Efectos sobre la solicitud: son hechos (se envió, se aceptó), no decisiones.
  const s = (await ctx.repo.listarSolicitudes()).find((x) => x.codigo === c.solicitudCodigo);
  if (s) {
    const destino: SolicitudEstado | null =
      to === "Enviada" && ["Nueva", "En revisión", "Visita agendada"].includes(s.estado)
        ? "Cotizada"
        : to === "Aceptada" && s.estado !== "Ganada"
          ? "Ganada"
          : null;
    if (destino) {
      await ctx.repo.guardarSolicitud(
        { ...s, estado: destino, motivoCierre: "", primeraRespuesta: s.primeraRespuesta || ahora, actualizado: ahora },
        false,
      );
      await ctx.repo.registrar({
        fecha: ahora,
        entidad: "solicitud",
        id: s.codigo,
        accion: `Estado: ${s.estado} → ${destino} (cotización ${id} ${to.toLowerCase()})`,
        usuario: ctx.usuario,
      });
    }
  }

  // Los recordatorios automáticos de "¿recibió la cotización?" pierden sentido cuando el cliente
  // ya respondió o cuando se envía una versión nueva con su propio recordatorio.
  // Los que agendó el dueño a mano no se tocan.
  if ((to === "Enviada" && opciones.agendarSeguimiento) || to === "Aceptada" || to === "Rechazada") {
    const viejos = (await ctx.repo.listarSeguimientos()).filter((x) => x.sobre === id && x.origen === "Sugerido" && seguimientoAbierto(x));
    const porque = to === "Enviada" ? `se envió la versión ${n.version}` : `la cotización fue ${to.toLowerCase()}`;
    for (const x of viejos) {
      await ctx.repo.guardarSeguimiento({ ...x, estado: "Cancelado", resultado: `Ya no hace falta: ${porque}.`, cerrado: ahora, actualizado: ahora }, false);
      await ctx.repo.registrar({ fecha: ahora, entidad: "seguimiento", id: x.id, accion: `Cancelado automáticamente: ${porque}`, usuario: ctx.usuario });
    }
  }

  let seguimiento: Seguimiento | undefined;
  if (to === "Enviada" && opciones.agendarSeguimiento) {
    const config = configEfectiva(await ctx.repo.leerConfig());
    seguimiento = await crearSeguimiento(
      ctx,
      {
        sobre: id,
        fecha: sumarDias(diaLocal(new Date(ahora)), config.diasSeguimiento),
        motivo: "Confirmar cotización",
        medio: "WhatsApp",
        detalle: `¿Recibió la cotización ${id} v${n.version}? ¿Tiene dudas?`,
      },
      "Sugerido",
    );
  }
  return { cotizacion: n, seguimiento };
}

/** Texto para enviar por WhatsApp al cliente (el dueño lo revisa antes de mandar). */
export function mensajeCotizacion(c: Cotizacion, cliente: Pick<Cliente, "nombre">, negocio: string, enlaceSeguimiento?: string): string {
  const lineas = c.items.map((i) => {
    const cant = String(i.cantidad).replace(".", ",");
    return `• ${cant} ${i.unidad} ${i.descripcion}${i.marca ? ` (${i.marca})` : ""}: ${fDinero(i.total)}`;
  });
  const partes = [
    `Hola ${cliente.nombre.split(" ")[0]}, te enviamos la cotización ${c.id}${c.version > 1 ? ` (versión ${c.version})` : ""} de ${negocio}:`,
    `*${c.titulo}*`,
    "",
    ...lineas,
    "",
    `Subtotal: ${fDinero(c.subtotal)}`,
    ...(c.descuento ? [`Descuento: −${fDinero(c.descuento)}`] : []),
    `IVA ${String(c.ivaPct).replace(".", ",")} %: ${fDinero(c.iva)}`,
    `*Total: ${fDinero(c.total)}*`,
    "",
    `Válida por ${c.validezDias} días${c.enviada ? `, hasta el ${venceEl(c).split("-").reverse().join("/")}` : ""}.`,
    ...(c.condiciones ? ["", c.condiciones] : []),
    ...(enlaceSeguimiento ? ["", `Puedes ver el estado de tu pedido (código ${c.solicitudCodigo}) en ${enlaceSeguimiento}`] : []),
  ];
  return partes.join("\n");
}

// --- Seguimientos ---------------------------------------------------------------

export const SEGUIMIENTO_MOTIVOS = [
  "Confirmar cotización",
  "Pedir datos faltantes",
  "Coordinar visita",
  "Avisar llegada de material",
  "Postventa",
  "Otro",
] as const;
export const MEDIOS = ["WhatsApp", "Llamada", "Visita"] as const;
export const SEGUIMIENTO_ESTADOS = ["Pendiente", "Pospuesto", "Hecho", "Cancelado"] as const;

export type SeguimientoMotivo = (typeof SEGUIMIENTO_MOTIVOS)[number];
export type Medio = (typeof MEDIOS)[number];
export type SeguimientoEstado = (typeof SEGUIMIENTO_ESTADOS)[number];

export type Seguimiento = {
  id: string; // SEG-0001
  /** De qué se trata: un cliente (CLI-…), una solicitud (WASI-…) o una cotización (COT-…). */
  sobre: string;
  clienteId: string;
  /** Día en que hay que contactar, "AAAA-MM-DD" (hora de Ecuador). */
  fecha: string;
  motivo: SeguimientoMotivo;
  detalle: string;
  medio: Medio;
  estado: SeguimientoEstado;
  resultado: string;
  origen: "Manual" | "Sugerido";
  creado: string;
  cerrado: string;
  actualizado: string;
};

export const idSeguimiento = (n: number) => `SEG-${String(n).padStart(4, "0")}`;
/** Pendiente o pospuesto: todavía hay que hacerlo. */
export const seguimientoAbierto = (s: Pick<Seguimiento, "estado">) => s.estado === "Pendiente" || s.estado === "Pospuesto";

/** Cliente al que pertenece una referencia CLI-…, WASI-… o COT-…, o null si no existe. */
async function clienteDe(repo: Repositorio, sobre: string): Promise<string | null> {
  if (esIdCliente(sobre)) return (await repo.listarClientes()).some((c) => c.id === sobre) ? sobre : null;
  if (/^WASI-/.test(sobre)) return (await repo.listarSolicitudes()).find((s) => s.codigo === sobre)?.clienteId ?? null;
  if (/^COT-/.test(sobre)) return (await repo.listarCotizaciones()).find((c) => c.id === sobre)?.clienteId ?? null;
  return null;
}

export async function crearSeguimiento(ctx: Contexto, raw: Record<string, unknown>, origen: "Manual" | "Sugerido" = "Manual"): Promise<Seguimiento> {
  const e: Record<string, string> = {};
  const sobre = limpiar(raw.sobre, 20);
  const clienteId = await clienteDe(ctx.repo, sobre);
  if (!clienteId) e.sobre = "No se encontró el cliente, la solicitud o la cotización.";
  const hoy = diaLocal(ctx.ahora?.() ?? new Date());
  if (!esDia(raw.fecha)) e.fecha = "Elige la fecha.";
  else if (raw.fecha < hoy) e.fecha = "La fecha no puede ser anterior a hoy.";
  if (!incluido(SEGUIMIENTO_MOTIVOS, raw.motivo)) e.motivo = "Elige el motivo.";
  if (!incluido(MEDIOS, raw.medio)) e.medio = "Elige cómo vas a contactar.";
  if (Object.keys(e).length) throw new ErrorNegocio("Revisa los datos marcados.", e);
  const ahora = ahoraIso(ctx);
  const s: Seguimiento = {
    id: idSeguimiento(await ctx.repo.siguienteNumero("SEG")),
    sobre,
    clienteId: clienteId!,
    fecha: raw.fecha as string,
    motivo: raw.motivo as SeguimientoMotivo,
    detalle: limpiar(raw.detalle, 300),
    medio: raw.medio as Medio,
    estado: "Pendiente",
    resultado: "",
    origen,
    creado: ahora,
    cerrado: "",
    actualizado: ahora,
  };
  await ctx.repo.guardarSeguimiento(s, true);
  const fechaLegible = s.fecha.split("-").reverse().join("/");
  await ctx.repo.registrar({
    fecha: ahora,
    entidad: "seguimiento",
    id: s.id,
    accion: `Seguimiento ${origen === "Sugerido" ? "sugerido aceptado" : "agendado"}: ${s.motivo} el ${fechaLegible}`,
    usuario: ctx.usuario,
  });
  await ctx.repo.registrar({ fecha: ahora, entidad: s.sobre.startsWith("COT-") ? "cotizacion" : s.sobre.startsWith("WASI-") ? "solicitud" : "cliente", id: s.sobre, accion: `Seguimiento ${s.id} para el ${fechaLegible} (${s.motivo})`, usuario: ctx.usuario });
  return s;
}

/**
 * Cerrar o mover un seguimiento abierto.
 * - Hecho: pide el resultado (qué respondió el cliente).
 * - Pospuesto: pide la nueva fecha; sigue en la agenda con esa fecha.
 * - Cancelado: sale de la agenda.
 */
export async function resolverSeguimiento(ctx: Contexto, id: string, accion: unknown, raw: Record<string, unknown> = {}): Promise<Seguimiento> {
  const s = (await ctx.repo.listarSeguimientos()).find((x) => x.id === id);
  if (!s) throw new ErrorNegocio("El seguimiento no existe.");
  if (!seguimientoAbierto(s)) throw new ErrorNegocio(`Este seguimiento ya está ${s.estado.toLowerCase()}.`);
  const ahora = ahoraIso(ctx);
  const hoy = diaLocal(ctx.ahora?.() ?? new Date());
  let n: Seguimiento;
  let texto: string;
  if (accion === "Hecho") {
    const resultado = limpiar(raw.resultado, 500, true);
    if (resultado.length < 2) throw new ErrorNegocio("Anota qué respondió el cliente.", { resultado: "Anota qué respondió el cliente." });
    n = { ...s, estado: "Hecho", resultado, cerrado: ahora, actualizado: ahora };
    texto = `Hecho: ${resultado}`;
  } else if (accion === "Pospuesto") {
    if (!esDia(raw.fecha) || raw.fecha < hoy) throw new ErrorNegocio("Elige una fecha de hoy en adelante.", { fecha: "Elige una fecha de hoy en adelante." });
    n = { ...s, estado: "Pospuesto", fecha: raw.fecha, actualizado: ahora };
    texto = `Pospuesto del ${s.fecha.split("-").reverse().join("/")} al ${raw.fecha.split("-").reverse().join("/")}`;
  } else if (accion === "Cancelado") {
    n = { ...s, estado: "Cancelado", cerrado: ahora, actualizado: ahora };
    texto = "Cancelado";
  } else {
    throw new ErrorNegocio("Acción no válida.");
  }
  await ctx.repo.guardarSeguimiento(n, false);
  await ctx.repo.registrar({ fecha: ahora, entidad: "seguimiento", id, accion: texto, usuario: ctx.usuario });
  return n;
}

/** Agenda del día: vencidos, de hoy, próximos y los últimos realizados. */
export function agenda(seguimientos: Seguimiento[], ahora: Date) {
  const hoy = diaLocal(ahora);
  const abiertos = seguimientos.filter(seguimientoAbierto).sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id.localeCompare(b.id));
  return {
    hoy: hoy,
    vencidos: abiertos.filter((s) => s.fecha < hoy),
    deHoy: abiertos.filter((s) => s.fecha === hoy),
    proximos: abiertos.filter((s) => s.fecha > hoy),
    realizados: seguimientos
      .filter((s) => s.estado === "Hecho")
      .sort((a, b) => b.cerrado.localeCompare(a.cerrado))
      .slice(0, 10),
  };
}

// --- "Sigue tu pedido" (página pública) -------------------------------------------

/** Pasos que ve el cliente. Nunca nombres, teléfonos ni precios. */
export const PASOS_PUBLICOS = ["Recibido", "En revisión", "Cotización enviada", "Aceptado"] as const;
export type PasoPublico = (typeof PASOS_PUBLICOS)[number];

export type PedidoPublico = {
  codigo: string;
  tipo: SolicitudTipo;
  recibido: string; // día local AAAA-MM-DD
  paso: PasoPublico;
  cerrado: boolean;
  visita: boolean;
  cotizacion: null | { id: string; version: number; estado: "Por enviar" | "Enviada" | "Aceptada" | "No aceptada" | "Vencida"; venceEl: string };
  /** El trabajo que más le importa al cliente (sin notas ni responsable). */
  trabajo: null | { estado: "Por programar" | "Programado" | "En curso" | "Terminado"; fecha: string };
};

const CODIGO = /^WASI-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{5}$/;

/**
 * Consulta de un cliente con su código y los últimos 4 dígitos de su teléfono.
 * Devuelve null si no coincide (sin decir qué parte falló).
 */
export async function consultarPedido(repo: Repositorio, codigoRaw: unknown, digitosRaw: unknown): Promise<PedidoPublico | null> {
  const codigo = String(codigoRaw ?? "").trim().toUpperCase().replace(/\s+/g, "").replace(/^WASI(?!-)/, "WASI-");
  const digitos = String(digitosRaw ?? "").replace(/\D/g, "");
  if (!CODIGO.test(codigo) || digitos.length !== 4) return null;
  const s = (await repo.listarSolicitudes()).find((x) => x.codigo === codigo);
  if (!s) return null;
  const c = (await repo.listarClientes()).find((x) => x.id === s.clienteId);
  if (!c?.telefono || !c.telefono.endsWith(digitos)) return null;
  const cots = vigentes((await repo.listarCotizaciones()).filter((x) => x.solicitudCodigo === codigo)).sort((a, b) =>
    b.creada.localeCompare(a.creada),
  );
  const cot = cots.find((x) => x.estado === "Aceptada") ?? cots.find((x) => x.estado !== "Borrador") ?? cots[0];
  // Si hay varios trabajos, el que más le importa al cliente: en curso, luego el próximo programado,
  // luego uno por programar y por último el último terminado.
  const rango: Record<TrabajoEstado, number> = { "En curso": 0, Programado: 1, Pendiente: 2, Terminado: 3, Cancelado: 9 };
  const trb = (await repo.listarTrabajos())
    .filter((t) => t.solicitudCodigo === codigo && t.estado !== "Cancelado")
    .sort((a, b) => rango[a.estado] - rango[b.estado] || (a.estado === "Terminado" ? b.cerrado.localeCompare(a.cerrado) : a.fecha.localeCompare(b.fecha)))[0];
  const paso: PasoPublico =
    s.estado === "Ganada" ? "Aceptado" : s.estado === "Cotizada" ? "Cotización enviada" : s.estado === "Nueva" ? "Recibido" : "En revisión";
  return {
    codigo,
    tipo: s.tipo,
    recibido: diaLocal(new Date(s.recibida)),
    paso,
    cerrado: s.estado === "Perdida" || s.estado === "Descartada",
    visita: s.estado === "Visita agendada",
    cotizacion: cot
      ? {
          id: cot.id,
          version: cot.version,
          estado:
            cot.estado === "Borrador"
              ? "Por enviar"
              : cot.estado === "Aceptada"
                ? "Aceptada"
                : cot.estado === "Rechazada"
                  ? "No aceptada"
                  : cot.estado === "Vencida"
                    ? "Vencida"
                    : "Enviada",
          venceEl: venceEl(cot),
        }
      : null,
    trabajo: trb ? { estado: trb.estado === "Pendiente" ? "Por programar" : (trb.estado as "Programado" | "En curso" | "Terminado"), fecha: trb.fecha } : null,
  };
}

// =================================================================================
// Fase 5: trabajos, indicadores y exportación
// =================================================================================

// --- Trabajos ----------------------------------------------------------------------

export const TRABAJO_ESTADOS = ["Pendiente", "Programado", "En curso", "Terminado", "Cancelado"] as const;
export type TrabajoEstado = (typeof TRABAJO_ESTADOS)[number];

/** Pasos permitidos. Terminado es final; un cancelado se puede reabrir como pendiente. */
export const TRABAJO_TRANSICIONES: Record<TrabajoEstado, readonly TrabajoEstado[]> = {
  Pendiente: ["Programado", "Cancelado"],
  Programado: ["En curso", "Pendiente", "Cancelado"],
  "En curso": ["Terminado", "Programado"],
  Terminado: [],
  Cancelado: ["Pendiente"],
};

/** Días después de terminar un trabajo para el seguimiento de postventa sugerido. */
export const DIAS_POSTVENTA = 30;

export type Trabajo = {
  id: string; // TRB-0001
  cotizacionId: string;
  solicitudCodigo: string;
  clienteId: string;
  descripcion: string;
  lugar: string;
  /** Día programado "AAAA-MM-DD" (hora de Ecuador) o "" si todavía no tiene. */
  fecha: string;
  responsable: string;
  estado: TrabajoEstado;
  notas: string;
  creado: string;
  cerrado: string;
  actualizado: string;
};

export const idTrabajo = (n: number) => `TRB-${String(n).padStart(4, "0")}`;
export const trabajoAbierto = (t: Pick<Trabajo, "estado">) => t.estado !== "Terminado" && t.estado !== "Cancelado";

export type TrabajoEntrada = Pick<Trabajo, "descripcion" | "lugar" | "fecha" | "responsable" | "notas">;

export function validarTrabajo(raw: Record<string, unknown>): Ok<TrabajoEntrada> | Falla<keyof TrabajoEntrada> {
  const e: Errores<keyof TrabajoEntrada> = {};
  const descripcion = limpiar(raw.descripcion, 300);
  const lugar = limpiar(raw.lugar, LIMITES.referencia);
  const fecha = typeof raw.fecha === "string" ? raw.fecha.trim() : "";
  if (descripcion.length < 3) e.descripcion = "Describe el trabajo (al menos 3 caracteres).";
  if (lugar.length < 2) e.lugar = "Indica dónde se hace.";
  if (fecha && !esDia(fecha)) e.fecha = "Fecha no válida.";
  if (Object.keys(e).length) return { ok: false, errores: e };
  return {
    ok: true,
    valor: { descripcion, lugar, fecha, responsable: limpiar(raw.responsable, LIMITES.nombre), notas: limpiar(raw.notas, LIMITES.notas, true) },
  };
}

async function trabajoPorId(repo: Repositorio, id: string): Promise<Trabajo> {
  const t = (await repo.listarTrabajos()).find((x) => x.id === id);
  if (!t) throw new ErrorNegocio("El trabajo no existe.");
  return t;
}

/** Valores que el formulario propone al crear un trabajo desde una cotización aceptada. */
export function propuestaTrabajo(c: Pick<Cotizacion, "titulo">, cliente: Pick<Cliente, "comunidad" | "referencia"> | undefined): Pick<Trabajo, "descripcion" | "lugar"> {
  return {
    descripcion: c.titulo.replace(/\s*\(ejemplo\)$/i, ""),
    lugar: [cliente?.comunidad, cliente?.referencia].filter(Boolean).join(" · "),
  };
}

/**
 * Crea un trabajo a partir de una cotización aceptada (puede haber varios por cotización).
 * Con fecha queda Programado; sin fecha, Pendiente.
 */
export async function crearTrabajo(ctx: Contexto, cotizacionId: string, raw: Record<string, unknown>): Promise<Trabajo> {
  const c = await vigente(ctx.repo, cotizacionId);
  if (c.estado !== "Aceptada") throw new ErrorNegocio("Solo se crea un trabajo desde una cotización aceptada.");
  const v = validarTrabajo(raw);
  if (!v.ok) throw new ErrorNegocio("Revisa los datos marcados.", v.errores as Record<string, string>);
  const hoy = diaLocal(ctx.ahora?.() ?? new Date());
  if (v.valor.fecha && v.valor.fecha < hoy) throw new ErrorNegocio("Revisa los datos marcados.", { fecha: "La fecha no puede ser anterior a hoy." });
  const ahora = ahoraIso(ctx);
  const t: Trabajo = {
    id: idTrabajo(await ctx.repo.siguienteNumero("TRB")),
    cotizacionId: c.id,
    solicitudCodigo: c.solicitudCodigo,
    clienteId: c.clienteId,
    ...v.valor,
    estado: v.valor.fecha ? "Programado" : "Pendiente",
    creado: ahora,
    cerrado: "",
    actualizado: ahora,
  };
  await ctx.repo.guardarTrabajo(t, true);
  const fechaTxt = t.fecha ? ` para el ${t.fecha.split("-").reverse().join("/")}` : "";
  await ctx.repo.registrar({ fecha: ahora, entidad: "trabajo", id: t.id, accion: `Trabajo creado (${t.estado}${fechaTxt})`, usuario: ctx.usuario });
  await ctx.repo.registrar({ fecha: ahora, entidad: "cotizacion", id: c.id, accion: `Trabajo ${t.id} creado: ${t.descripcion}`, usuario: ctx.usuario });
  return t;
}

/** Corrige los datos de un trabajo abierto. La fecha nueva no puede ser pasada. */
export async function editarTrabajo(ctx: Contexto, id: string, raw: Record<string, unknown>): Promise<Trabajo> {
  const t = await trabajoPorId(ctx.repo, id);
  if (!trabajoAbierto(t)) throw new ErrorNegocio(`Un trabajo ${t.estado.toLowerCase()} ya no se modifica.`);
  const v = validarTrabajo(raw);
  if (!v.ok) throw new ErrorNegocio("Revisa los datos marcados.", v.errores as Record<string, string>);
  const hoy = diaLocal(ctx.ahora?.() ?? new Date());
  if (v.valor.fecha !== t.fecha && v.valor.fecha && v.valor.fecha < hoy) {
    throw new ErrorNegocio("Revisa los datos marcados.", { fecha: "La fecha no puede ser anterior a hoy." });
  }
  if (!v.valor.fecha && t.estado !== "Pendiente") {
    throw new ErrorNegocio("Revisa los datos marcados.", { fecha: `Un trabajo ${t.estado.toLowerCase()} necesita fecha. Para quitarla, vuélvelo a pendiente.` });
  }
  const nombres: Record<keyof TrabajoEntrada, string> = { descripcion: "descripción", lugar: "lugar", fecha: "fecha", responsable: "responsable", notas: "notas" };
  const cambios = (Object.keys(nombres) as (keyof TrabajoEntrada)[]).filter((k) => v.valor[k] !== t[k]).map((k) => nombres[k]);
  if (!cambios.length) return t;
  const ahora = ahoraIso(ctx);
  const n: Trabajo = { ...t, ...v.valor, actualizado: ahora };
  await ctx.repo.guardarTrabajo(n, false);
  await ctx.repo.registrar({ fecha: ahora, entidad: "trabajo", id, accion: `Datos actualizados: ${cambios.join(", ")}`, usuario: ctx.usuario });
  return n;
}

/**
 * Mueve un trabajo de estado.
 * - Programado pide fecha (de hoy en adelante).
 * - Volver a Pendiente quita la fecha.
 * - Cancelado pide el motivo, que queda en las notas.
 * - Terminado puede agendar un seguimiento de postventa (lo decide el dueño).
 */
export async function cambiarEstadoTrabajo(
  ctx: Contexto,
  id: string,
  to: unknown,
  opciones: { fecha?: unknown; motivo?: unknown; postventa?: boolean } = {},
): Promise<{ trabajo: Trabajo; seguimiento?: Seguimiento }> {
  const t = await trabajoPorId(ctx.repo, id);
  if (!incluido(TRABAJO_ESTADOS, to) || !TRABAJO_TRANSICIONES[t.estado].includes(to)) {
    throw new ErrorNegocio(`No se puede pasar de ${t.estado} a ${String(to)}.`);
  }
  const ahoraD = ctx.ahora?.() ?? new Date();
  const ahora = ahoraD.toISOString();
  const hoy = diaLocal(ahoraD);
  const n: Trabajo = { ...t, estado: to, actualizado: ahora };
  let detalle = "";
  if (to === "Programado") {
    const fecha = esDia(opciones.fecha) ? opciones.fecha : t.fecha;
    if (!fecha || fecha < hoy) throw new ErrorNegocio("Elige el día del trabajo, de hoy en adelante.", { fecha: "Elige el día del trabajo, de hoy en adelante." });
    n.fecha = fecha;
    detalle = ` para el ${fecha.split("-").reverse().join("/")}`;
  }
  if (to === "Pendiente") {
    n.fecha = "";
    n.cerrado = "";
  }
  if (to === "Cancelado") {
    const motivo = limpiar(opciones.motivo, 300);
    if (motivo.length < 3) throw new ErrorNegocio("Anota por qué se cancela.", { motivo: "Anota por qué se cancela." });
    n.notas = limpiar(`${t.notas ? `${t.notas}\n` : ""}Cancelado: ${motivo}`, LIMITES.notas, true);
    n.cerrado = ahora;
    detalle = ` (${motivo})`;
  }
  if (to === "Terminado") n.cerrado = ahora;
  await ctx.repo.guardarTrabajo(n, false);
  await ctx.repo.registrar({ fecha: ahora, entidad: "trabajo", id, accion: `Estado: ${t.estado} → ${to}${detalle}`, usuario: ctx.usuario });

  let seguimiento: Seguimiento | undefined;
  if (to === "Terminado" && opciones.postventa) {
    seguimiento = await crearSeguimiento(
      ctx,
      {
        sobre: t.cotizacionId,
        fecha: sumarDias(hoy, DIAS_POSTVENTA),
        motivo: "Postventa",
        medio: "WhatsApp",
        detalle: `¿Todo bien con el trabajo ${t.id} (${t.descripcion})?`.slice(0, 300),
      },
      "Sugerido",
    );
  }
  return { trabajo: n, seguimiento };
}

/** Tablero de trabajos: columnas por estado y lo que toca esta semana. */
export function tableroTrabajos(trabajos: Trabajo[], ahora: Date) {
  const hoy = diaLocal(ahora);
  const finSemana = sumarDias(hoy, 6);
  const orden = (a: Trabajo, b: Trabajo) => (a.fecha || "9999").localeCompare(b.fecha || "9999") || a.id.localeCompare(b.id);
  const columnas = Object.fromEntries(
    TRABAJO_ESTADOS.map((e) => [
      e,
      trabajos.filter((t) => t.estado === e).sort(e === "Terminado" || e === "Cancelado" ? (a, b) => b.cerrado.localeCompare(a.cerrado) : orden),
    ]),
  ) as Record<TrabajoEstado, Trabajo[]>;
  return {
    hoy,
    columnas,
    semana: trabajos.filter((t) => (t.estado === "Programado" || t.estado === "En curso") && t.fecha && t.fecha <= finSemana).sort(orden),
    atrasados: trabajos.filter((t) => t.estado === "Programado" && t.fecha && t.fecha < hoy).sort(orden),
    sinProgramar: columnas.Pendiente.length,
  };
}

// --- Indicadores -------------------------------------------------------------------

export const PERIODOS = [
  { dias: 7, nombre: "Últimos 7 días" },
  { dias: 30, nombre: "Últimos 30 días" },
  { dias: 90, nombre: "Últimos 90 días" },
  { dias: 365, nombre: "Últimos 12 meses" },
] as const;

export type Fila = { etiqueta: string; n: number };

export type DatosPanel = {
  clientes: Cliente[];
  solicitudes: Solicitud[];
  cotizaciones: Cotizacion[];
  seguimientos: Seguimiento[];
  trabajos: Trabajo[];
};

const contar = (valores: string[]): Fila[] => {
  const m = new Map<string, number>();
  for (const v of valores) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()].map(([etiqueta, n]) => ({ etiqueta, n })).sort((a, b) => b.n - a.n || a.etiqueta.localeCompare(b.etiqueta));
};

const mediana = (xs: number[]): number | null => {
  if (!xs.length) return null;
  const o = [...xs].sort((a, b) => a - b);
  const m = Math.floor(o.length / 2);
  return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2;
};

/** Fuente de una solicitud web ("facebook / social / …" → "Facebook"); fuera de la web, el canal. */
export function origenDe(s: Pick<Solicitud, "canal" | "origenWeb">): string {
  if (s.canal !== "Web") return s.canal;
  const f = s.origenWeb.split("/")[0].trim().toLowerCase();
  const nombres: Record<string, string> = { facebook: "Facebook", google: "Google", qr: "Código QR", whatsapp: "WhatsApp (estados)", instagram: "Instagram" };
  return f ? (nombres[f] ?? f.charAt(0).toUpperCase() + f.slice(1)) : "Web (directo)";
}

/**
 * Indicadores del panel para un período que termina hoy (días de Ecuador).
 * Lo "del período" se cuenta por la fecha del hecho (recibida, enviada, respondida, cerrado);
 * lo "de ahora" (sin responder, abiertas, vencidos) no depende del período.
 */
export function indicadores(d: DatosPanel, dias: number, ahora: Date) {
  const hoy = diaLocal(ahora);
  const desde = sumarDias(hoy, -(dias - 1));
  const desdeAnterior = sumarDias(desde, -dias);
  const dia = (iso: string) => (iso ? diaLocal(new Date(iso)) : "");
  const enPeriodo = (iso: string) => {
    const x = dia(iso);
    return !!x && x >= desde && x <= hoy;
  };
  const cots = vigentes(d.cotizaciones);
  const suma = (cs: Cotizacion[]) => cs.reduce((a, c) => a + c.total, 0);

  const sols = d.solicitudes.filter((s) => enPeriodo(s.recibida));
  const anteriores = d.solicitudes.filter((s) => {
    const x = dia(s.recibida);
    return !!x && x >= desdeAnterior && x < desde;
  });
  const conRespuesta = sols.filter((s) => s.primeraRespuesta).map((s) => (Date.parse(s.primeraRespuesta) - Date.parse(s.recibida)) / 36e5);
  const enviadas = cots.filter((c) => enPeriodo(c.enviada));
  const aceptadas = cots.filter((c) => c.estado === "Aceptada" && enPeriodo(c.respondida));
  const rechazadas = cots.filter((c) => c.estado === "Rechazada" && enPeriodo(c.respondida));
  const abiertas = cots.filter((c) => ESTADOS_ESPERANDO.includes(c.estado));
  const segAbiertos = d.seguimientos.filter(seguimientoAbierto);
  const codigosCotizados = new Set(cots.filter((c) => c.enviada).map((c) => c.solicitudCodigo));
  const perdidas = d.solicitudes.filter((s) => s.estado === "Perdida" && enPeriodo(s.actualizado));

  return {
    periodo: { dias, desde, hasta: hoy },
    solicitudes: { n: sols.length, anterior: anteriores.length },
    sinResponder: d.solicitudes.filter((s) => s.estado === "Nueva").length,
    /** Mediana de horas entre que llega una solicitud y la primera respuesta registrada. */
    horasRespuesta: mediana(conRespuesta.filter((h) => h >= 0)),
    seguimientos: { vencidos: segAbiertos.filter((s) => s.fecha < hoy).length, hoy: segAbiertos.filter((s) => s.fecha === hoy).length },
    abiertas: { n: abiertas.length, monto: suma(abiertas) },
    enviadas: { n: enviadas.length, monto: suma(enviadas) },
    aceptadas: { n: aceptadas.length, monto: suma(aceptadas) },
    /** Aceptadas sobre las que el cliente respondió (aceptadas + rechazadas) en el período; null si ninguna. */
    tasaAceptacion: aceptadas.length + rechazadas.length ? Math.round((aceptadas.length / (aceptadas.length + rechazadas.length)) * 100) : null,
    trabajos: {
      pendientes: d.trabajos.filter((t) => t.estado === "Pendiente").length,
      programados: d.trabajos.filter((t) => t.estado === "Programado").length,
      enCurso: d.trabajos.filter((t) => t.estado === "En curso").length,
      terminados: d.trabajos.filter((t) => t.estado === "Terminado" && enPeriodo(t.cerrado)).length,
    },
    embudo: [
      { etiqueta: "Solicitudes recibidas", n: sols.length },
      { etiqueta: "Con cotización enviada", n: sols.filter((s) => codigosCotizados.has(s.codigo)).length },
      { etiqueta: "Ganadas", n: sols.filter((s) => s.estado === "Ganada").length },
    ] as Fila[],
    porOrigen: contar(sols.map(origenDe)),
    porTipo: contar(sols.map((s) => s.tipo)),
    porCanal: contar(sols.map((s) => s.canal)),
    /** Por qué no se vendió: solicitudes perdidas y cotizaciones rechazadas en el período. */
    motivos: contar([...perdidas.map((s) => s.motivoCierre || "Sin motivo"), ...rechazadas.map((c) => c.motivoRechazo || "Sin motivo")]),
  };
}

export type Indicadores = ReturnType<typeof indicadores>;

// --- Exportación CSV ------------------------------------------------------------------

export const EXPORTABLES = ["clientes", "solicitudes", "cotizaciones", "items", "seguimientos", "trabajos"] as const;
export type Exportable = (typeof EXPORTABLES)[number];

/** Celda CSV: comillas cuando hace falta y apóstrofo delante de =, +, -, @ para que Excel no lo tome como fórmula. */
function celda(v: string | number): string {
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** CSV con BOM (para que Excel respete las tildes) y separador coma. */
export function aCsv(filas: (string | number)[][]): string {
  return "\uFEFF" + filas.map((f) => f.map(celda).join(",")).join("\r\n") + "\r\n";
}

const fechaHoraLocal = (iso: string) => {
  if (!iso) return "";
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date(iso))
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
};
const usd = (cent: number) => (cent / 100).toFixed(2);

/** Filas (con encabezado) de una entidad, en hora de Ecuador y montos en dólares con punto decimal. */
export function filasExportacion(entidad: Exportable, d: DatosPanel): (string | number)[][] {
  const nombre = new Map(d.clientes.map((c) => [c.id, c.nombre]));
  switch (entidad) {
    case "clientes":
      return [
        ["Código", "Nombre", "Teléfono", "Comunidad", "Referencia", "Tipo", "RUC/Cédula", "Correo", "Origen", "Consentimiento", "Estado", "Notas", "Creado"],
        ...d.clientes.map((c) => [c.id, c.nombre, c.telefono, c.comunidad, c.referencia, c.tipo, c.rucCedula, c.correo, c.origen, fechaHoraLocal(c.consentimiento), c.estado, c.notas, fechaHoraLocal(c.creado)]),
      ];
    case "solicitudes":
      return [
        ["Código", "Cliente", "Nombre", "Tipo", "Canal", "Origen", "Descripción", "Prioridad", "Estado", "Motivo de cierre", "Recibida", "Primera respuesta"],
        ...d.solicitudes.map((s) => [s.codigo, s.clienteId, nombre.get(s.clienteId) ?? "", s.tipo, s.canal, origenDe(s), s.descripcion, s.prioridad, s.estado, s.motivoCierre, fechaHoraLocal(s.recibida), fechaHoraLocal(s.primeraRespuesta)]),
      ];
    case "cotizaciones":
      return [
        ["Código", "Versión", "Vigente", "Solicitud", "Cliente", "Nombre", "Título", "Estado", "Motivo de rechazo", "Subtotal (USD)", "Descuento (USD)", "IVA %", "IVA (USD)", "Total (USD)", "Validez (días)", "Creada", "Enviada", "Respondida"],
        ...d.cotizaciones.map((c) => [c.id, c.version, c.reemplazada ? "No" : "Sí", c.solicitudCodigo, c.clienteId, nombre.get(c.clienteId) ?? "", c.titulo, c.estado, c.motivoRechazo, usd(c.subtotal), usd(c.descuento), c.ivaPct, usd(c.iva), usd(c.total), c.validezDias, fechaHoraLocal(c.creada), fechaHoraLocal(c.enviada), fechaHoraLocal(c.respondida)]),
      ];
    case "items":
      return [
        ["Cotización", "Versión", "N.º", "Tipo", "Descripción", "Marca", "Cantidad", "Unidad", "Precio unitario (USD)", "Total (USD)"],
        ...d.cotizaciones.flatMap((c) => c.items.map((i) => [c.id, c.version, i.orden, i.tipo, i.descripcion, i.marca, i.cantidad, i.unidad, usd(i.precioUnit), usd(i.total)])),
      ];
    case "seguimientos":
      return [
        ["Código", "Sobre", "Cliente", "Nombre", "Fecha", "Motivo", "Detalle", "Medio", "Estado", "Resultado", "Origen", "Creado", "Cerrado"],
        ...d.seguimientos.map((s) => [s.id, s.sobre, s.clienteId, nombre.get(s.clienteId) ?? "", s.fecha, s.motivo, s.detalle, s.medio, s.estado, s.resultado, s.origen, fechaHoraLocal(s.creado), fechaHoraLocal(s.cerrado)]),
      ];
    case "trabajos":
      return [
        ["Código", "Cotización", "Solicitud", "Cliente", "Nombre", "Descripción", "Lugar", "Fecha", "Responsable", "Estado", "Notas", "Creado", "Cerrado"],
        ...d.trabajos.map((t) => [t.id, t.cotizacionId, t.solicitudCodigo, t.clienteId, nombre.get(t.clienteId) ?? "", t.descripcion, t.lugar, t.fecha, t.responsable, t.estado, t.notas, fechaHoraLocal(t.creado), fechaHoraLocal(t.cerrado)]),
      ];
  }
}

// --- Productos --------------------------------------------------------------

export const LIMITES_PRODUCTO = {
  nombre: 120,
  slug: 120,
  marca: 100,
  descripcion: LIMITES.descripcion,
  foto: 2048,
  specs: 30,
  clave: 80,
  valor: 200,
} as const;

type ProductoEntrada = Omit<Producto, "id">;
type CampoProducto = keyof ProductoEntrada | "precio";
const sinTildesProducto = (texto: string) => texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const slugProducto = (texto: string) =>
  sinTildesProducto(texto).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export function validarProducto(raw: Record<string, unknown>, categorias: readonly string[]): Ok<ProductoEntrada> | Falla<CampoProducto> {
  const e: Errores<CampoProducto> = {};
  const nombre = limpiar(raw.nombre, LIMITES_PRODUCTO.nombre + 1);
  const marca = limpiar(raw.marca, LIMITES_PRODUCTO.marca + 1);
  const descripcion = limpiar(raw.descripcion, LIMITES_PRODUCTO.descripcion + 1, true);
  const categoria = typeof raw.categoria === "string" ? raw.categoria : "";
  const slug = slugProducto(limpiar(raw.slug, LIMITES_PRODUCTO.slug + 1) || nombre);
  const foto = typeof raw.foto === "string" ? raw.foto.trim() : "";

  if (!nombre || nombre.length > LIMITES_PRODUCTO.nombre) e.nombre = "Escribe un nombre de hasta 120 caracteres.";
  if (!categorias.includes(categoria)) e.categoria = "Elige una categoría del catálogo.";
  if (!slug || slug.length > LIMITES_PRODUCTO.slug) e.slug = "Usa hasta 120 letras o números, separados por guiones.";
  if (marca.length > LIMITES_PRODUCTO.marca) e.marca = "Usa hasta 100 caracteres.";
  if (descripcion.length > LIMITES_PRODUCTO.descripcion) e.descripcion = "Usa hasta 2000 caracteres.";
  if (foto) {
    const url = URL.parse(foto);
    if (foto.length > LIMITES_PRODUCTO.foto || !/^https?:\/\//i.test(foto) || !url || url.username || url.password || /\s/.test(foto)) {
      e.foto = "Ingresa una URL completa de imagen (https:// o http://).";
    }
  }

  if (raw.unidad !== undefined && !incluido(UNIDADES, raw.unidad)) e.unidad = "Elige una unidad válida.";
  const precio = typeof raw.precio === "string" ? raw.precio.trim() : "";
  const precioCentavos = precio && /^\d{1,9}([.,]\d{1,2})?$/.test(precio) ? aCentavos(precio) : null;
  if (precio && precioCentavos === null) e.precio = "Ingresa un monto en USD con hasta dos decimales, sin separador de miles.";

  const impuesto = String(raw.ivaPct ?? "").trim().replace(",", ".");
  if (impuesto && (!/^\d{1,3}(\.\d{1,2})?$/.test(impuesto) || Number(impuesto) > 100)) {
    e.ivaPct = "Usa un porcentaje de 0 a 100 con hasta dos decimales.";
  }
  const specs: Producto["specs"] = [];
  if (!Array.isArray(raw.specs) || raw.specs.length > LIMITES_PRODUCTO.specs) {
    e.specs = "Agrega hasta 30 especificaciones.";
  } else {
    for (const spec of raw.specs) {
      const clave = limpiar(spec?.clave, LIMITES_PRODUCTO.clave + 1);
      const valor = limpiar(spec?.valor, LIMITES_PRODUCTO.valor + 1);
      if (!clave || !valor || clave.length > LIMITES_PRODUCTO.clave || valor.length > LIMITES_PRODUCTO.valor) {
        e.specs = "Cada especificación necesita una clave y un valor de hasta 80 y 200 caracteres.";
        break;
      }
      specs.push({ clave, valor });
    }
  }

  if (Object.keys(e).length) return { ok: false, errores: e };
  return {
    ok: true,
    valor: {
      nombre, slug, categoria, marca, descripcion, specs, foto,
      unidad: incluido(UNIDADES, raw.unidad) ? raw.unidad : "u",
      ...(impuesto ? { ivaPct: Number(impuesto) } : {}),
      ...(precioCentavos === null ? {} : { precioCentavos }),
      visible: raw.visible === true,
      destacado: raw.destacado === true,
      porConfirmar: raw.porConfirmar === true,
    },
  };
}

export async function guardarProducto(
  repo: Repositorio,
  id: string | null,
  raw: Record<string, unknown>,
  categorias: readonly string[],
): Promise<Producto> {
  const r = validarProducto(raw, categorias);
  if (!r.ok) throw new ErrorNegocio("Revisa los datos del producto.", r.errores);
  const producto = { id: id ?? globalThis.crypto.randomUUID(), ...r.valor };
  if (!(await repo.guardarProducto(producto, id === null))) {
    throw new ErrorNegocio("Ya hay un producto con ese slug.", { slug: "Elige un slug distinto." });
  }
  return producto;
}

export function buscarProductos(productos: Producto[], consulta: string, categoria: string): Producto[] {
  const q = sinTildesProducto(consulta.trim());
  return productos
    .filter((p) => (!categoria || p.categoria === categoria) && sinTildesProducto(`${p.nombre} ${p.marca} ${p.slug}`).includes(q))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}

export function sugerirProductos(productos: Producto[], consulta: string) {
  if (!consulta.trim()) return [];
  return buscarProductos(productos, consulta, "").filter((p) => p.visible);
}

/** Copia los datos comerciales al borrador. El precio vacío requiere completarlo al cotizar. */
export function itemDeProducto(p: Producto) {
  return {
    tipo: "Producto",
    descripcion: p.nombre,
    marca: p.marca,
    cantidad: "1",
    unidad: incluido(UNIDADES, p.unidad) ? p.unidad : "u",
    precio: p.precioCentavos === undefined ? "" : (p.precioCentavos / 100).toFixed(2).replace(".", ","),
  };
}

// --- Reporte mensual --------------------------------------------------------

export function mesReporte(valor: unknown, ahora: Date) {
  return typeof valor === "string" && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(valor)
    ? valor
    : diaLocal(ahora).slice(0, 7);
}

type CatalogoReporte = {
  productos: readonly { name: string; category: string }[];
  categorias: readonly { name: string; slug: string }[];
};

// Las solicitudes del panel y de WhatsApp conservan el mensaje, sin IDs de catálogo.
function palabras(texto: string) {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function consultasCatalogo(solicitudes: Solicitud[], catalogo: CatalogoReporte) {
  const productos: string[] = [];
  const categorias: string[] = [];
  for (const s of solicitudes) {
    const texto = ` ${palabras(s.descripcion)} `;
    const menciona = (nombre: string) => texto.includes(` ${palabras(nombre)} `);
    const encontrados = catalogo.productos.filter((p) => menciona(p.name));
    productos.push(...encontrados.map((p) => p.name));
    for (const c of catalogo.categorias) {
      if (menciona(c.name) || encontrados.some((p) => p.category === c.slug)) categorias.push(c.name);
    }
  }
  return { productos: contar(productos).slice(0, 5), categorias: contar(categorias).slice(0, 5) };
}

export function reporteMensual(
  datos: Pick<DatosPanel, "solicitudes" | "cotizaciones" | "seguimientos">,
  catalogo: CatalogoReporte,
  mes: string,
  ahora: Date,
) {
  const hoy = diaLocal(ahora);
  const enMes = (iso: string) => {
    if (!iso || Number.isNaN(Date.parse(iso))) return false;
    return diaLocal(new Date(iso)).startsWith(mes + "-");
  };
  const solicitudes = datos.solicitudes.filter((s) => enMes(s.recibida));
  // Primero filtrar por fecha del envío para preservar los envíos de meses anteriores.
  const enviadas = vigentes(datos.cotizaciones.filter((c) => enMes(c.enviada)));
  const respuestas = vigentes(datos.cotizaciones.filter((c) => enMes(c.respondida)));
  const aceptadas = respuestas.filter((c) => c.estado === "Aceptada");
  const perdidas = respuestas.filter((c) => c.estado === "Rechazada").length;
  const cierres = aceptadas.length + perdidas;
  const programados = datos.seguimientos.filter((s) => esDia(s.fecha) && s.fecha.startsWith(mes + "-"));
  const vencidos = programados.filter((s) => seguimientoAbierto(s) && s.fecha < hoy);
  return {
    hayDatos: !!(solicitudes.length || enviadas.length || cierres || programados.length),
    solicitudes: solicitudes.length,
    origenes: contar(solicitudes.map((s) => s.canal === "Web" && /^directo(?:\s*\/|$)/i.test(s.origenWeb) ? "Web (directo)" : origenDe(s))),
    enviadas: enviadas.length,
    aceptadas: aceptadas.length,
    perdidas,
    tasa: cierres ? Math.round(100 * aceptadas.length / cierres) : null,
    cotizado: enviadas.reduce((total, c) => total + c.total, 0),
    ganado: aceptadas.reduce((total, c) => total + c.total, 0),
    vencidos: vencidos.length,
    ...consultasCatalogo(solicitudes, catalogo),
  };
}

// Búsqueda privada. Devolver solo los campos necesarios para cada enlace.
export function buscarPanel(q: string, clientes: Cliente[], solicitudes: Solicitud[], cotizaciones: Cotizacion[], trabajos: Trabajo[]) {
  const normal = (s: string) => sinTildesProducto(s).replace(/[^a-z0-9]/gi, "");
  const termino = normal(q.trim().slice(0,80));
  const personas = new Map(clientes.map(c => [c.id, c]));
  function resultado(tipo: string, ruta: string, id: string, titulo: string, persona: string, extra = "") {
    const c = personas.get(persona);
    const nombre = c?.nombre ?? "";
    const texto = normal([titulo, nombre, c?.comunidad, c?.telefono, c?.telefono && telefonoLegible(c.telefono), extra].join(" "));
    const prioridad = normal(id).startsWith(termino) ? 0 : texto.includes(termino) ? 1 : 2;
    return { tipo, id, titulo, nombre, href: "/panel/" + ruta + "/" + encodeURIComponent(id), prioridad };
  }
  if (termino.length < 2) return [];
  return [
    clientes.map(c => resultado("Cliente","clientes",c.id,c.nombre,c.id)),
    solicitudes.map(s => resultado("Solicitud","solicitudes",s.codigo,s.tipo,s.clienteId,s.descripcion)),
    vigentes(cotizaciones).map(c => resultado("Cotización","cotizaciones",c.id,c.titulo,c.clienteId)),
    trabajos.map(t => resultado("Trabajo","trabajos",t.id,t.descripcion,t.clienteId,t.lugar)),
  ].flatMap(grupo => grupo.filter(r => r.prioridad < 2).sort((a,b) => a.prioridad-b.prioridad).slice(0,6))
    .sort((a,b) => a.prioridad-b.prioridad);
}

/** La captación pública conserva su política internacional. En mostrador se pide el prefijo. */
export function telefonoPanel(valor: unknown) {
  const texto = String(valor ?? "").trim();
  if (!texto) return "";
  const limpio = texto.replace(/[\s().-]/g, "");
  const partes = /^(?:(?:\+|00)?593|0)?(9\d{8}|[2-7]\d{7})$/.exec(limpio);
  return partes ? "593"+partes[1] : null;
}
