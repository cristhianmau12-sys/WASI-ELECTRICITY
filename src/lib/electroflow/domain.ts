/**
 * ElectroFlow: reglas del negocio (clientes y solicitudes).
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

export type Evento = {
  fecha: string;
  entidad: "cliente" | "solicitud";
  id: string;
  accion: string; // texto legible: "Estado: Nueva → En revisión"
  usuario: string;
};

/** Acceso a los datos. Lo implementan el adaptador en memoria y el de Google Sheets. */
export interface Repositorio {
  listarClientes(): Promise<Cliente[]>;
  listarSolicitudes(): Promise<Solicitud[]>;
  historial(ids: string[]): Promise<Evento[]>;
  /** Siguiente número correlativo para el prefijo (CLI). Debe ser atómico en el adaptador. */
  siguienteNumero(prefijo: "CLI"): Promise<number>;
  guardarCliente(c: Cliente, nuevo: boolean): Promise<void>;
  guardarSolicitud(s: Solicitud, nueva: boolean): Promise<void>;
  registrar(e: Evento): Promise<void>;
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
