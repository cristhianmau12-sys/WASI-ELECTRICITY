"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import {
  ErrorNegocio,
  actualizarCliente,
  buscarPorTelefono,
  cambiarEstado,
  cambiarEstadoCotizacion,
  cambiarEstadoTrabajo,
  crearCotizacion,
  crearTrabajo,
  editarTrabajo,
  crearSeguimiento,
  editarCotizacion,
  normalizarTelefono,
  registrarSolicitud,
  resolverSeguimiento,
} from "@/lib/electroflow/domain";
import { exigirSesion, ingresar, repositorio, salir } from "@/lib/electroflow/server";

/**
 * Acciones del panel. Cada una verifica la sesión en el servidor antes de tocar
 * datos (no basta con proxy.ts) y devuelve errores legibles para el formulario.
 * Next comprueba además que el pedido venga del mismo sitio (protección CSRF).
 */

export type Estado = { error?: string; errores?: Record<string, string>; valores?: Record<string, string> } | null;

const comoTexto = (fd: FormData) => Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;

function fallo(e: unknown, valores?: Record<string, string>): Estado {
  if (e instanceof ErrorNegocio) return { error: e.message, errores: e.errores, valores };
  console.error("[panel]", e instanceof Error ? e.message : e);
  return { error: "No se pudo guardar. Revisa la conexión e intenta de nuevo; si sigue, avisa al soporte.", valores };
}

export async function ingresarAccion(_: Estado, fd: FormData): Promise<Estado> {
  const r = await ingresar(String(fd.get("clave") ?? ""));
  if (!r.ok) return { error: r.error };
  redirect("/panel");
}

export async function salirAccion() {
  await salir();
  redirect("/panel/ingresar");
}

export async function crearSolicitudAccion(_: Estado, fd: FormData): Promise<Estado> {
  const s = await exigirSesion();
  const valores = comoTexto(fd);
  let codigo: string;
  try {
    const r = await registrarSolicitud({ repo: repositorio(), usuario: s.u }, { ...valores, consentimiento: fd.get("consentimiento") === "on" });
    codigo = r.solicitud.codigo;
  } catch (e) {
    return fallo(e, valores);
  }
  redirect(`/panel/solicitudes/${codigo}?nueva=1`);
}

export async function cambiarEstadoAccion(_: Estado, fd: FormData): Promise<Estado> {
  const s = await exigirSesion();
  try {
    await cambiarEstado({ repo: repositorio(), usuario: s.u }, String(fd.get("codigo")), fd.get("estado"), fd.get("motivo") || undefined);
  } catch (e) {
    return fallo(e);
  }
  refresh();
  return {};
}

export async function actualizarClienteAccion(_: Estado, fd: FormData): Promise<Estado> {
  const s = await exigirSesion();
  const valores = comoTexto(fd);
  try {
    await actualizarCliente({ repo: repositorio(), usuario: s.u }, String(fd.get("id")), valores);
  } catch (e) {
    return fallo(e, valores);
  }
  refresh();
  return { valores, error: undefined, errores: {} };
}

/** Para el formulario de nueva solicitud: avisa si el teléfono ya es de un cliente. */
export async function clientePorTelefono(telefono: string): Promise<{ id: string; nombre: string; comunidad: string } | null> {
  await exigirSesion();
  const t = normalizarTelefono(telefono);
  if (!t) return null;
  const c = await buscarPorTelefono(repositorio(), t);
  return c ? { id: c.id, nombre: c.nombre, comunidad: c.comunidad } : null;
}

// --- Cotizaciones y seguimientos (Fase 4) ----------------------------------------

/** El editor manda cada columna de ítems repetida (item_descripcion, item_precio…): se arman las filas. */
function cotizacionDesdeForm(fd: FormData) {
  const col = (k: string) => fd.getAll(`item_${k}`).map(String);
  const descripcion = col("descripcion");
  const [tipo, marca, cantidad, unidad, precio] = ["tipo", "marca", "cantidad", "unidad", "precio"].map(col);
  const items = descripcion.map((d, i) => ({
    tipo: tipo[i],
    descripcion: d,
    marca: marca[i],
    cantidad: cantidad[i],
    unidad: unidad[i],
    precio: precio[i],
  }));
  const valores = comoTexto(fd);
  return { raw: { ...valores, items }, valores: { ...valores, items: JSON.stringify(items) } };
}

export async function guardarCotizacionAccion(_: Estado, fd: FormData): Promise<Estado> {
  const s = await exigirSesion();
  const ctx = { repo: repositorio(), usuario: s.u };
  const { raw, valores } = cotizacionDesdeForm(fd);
  const id = String(fd.get("id") ?? "");
  let destino: string;
  try {
    const c = id ? await editarCotizacion(ctx, id, raw) : await crearCotizacion(ctx, String(fd.get("solicitud") ?? ""), raw);
    destino = `/panel/cotizaciones/${c.id}?guardada=${c.version}`;
  } catch (e) {
    return fallo(e, valores);
  }
  redirect(destino);
}

export async function estadoCotizacionAccion(_: Estado, fd: FormData): Promise<Estado> {
  const s = await exigirSesion();
  try {
    await cambiarEstadoCotizacion({ repo: repositorio(), usuario: s.u }, String(fd.get("id")), fd.get("estado"), {
      motivo: fd.get("motivo") || undefined,
      agendarSeguimiento: fd.get("seguimiento") === "on",
    });
  } catch (e) {
    return fallo(e);
  }
  refresh();
  return {};
}

export async function crearSeguimientoAccion(_: Estado, fd: FormData): Promise<Estado> {
  const s = await exigirSesion();
  const valores = comoTexto(fd);
  try {
    await crearSeguimiento({ repo: repositorio(), usuario: s.u }, valores);
  } catch (e) {
    return fallo(e, valores);
  }
  refresh();
  return { valores: {}, errores: {} };
}

export async function resolverSeguimientoAccion(_: Estado, fd: FormData): Promise<Estado> {
  const s = await exigirSesion();
  const valores = comoTexto(fd);
  try {
    await resolverSeguimiento({ repo: repositorio(), usuario: s.u }, String(fd.get("id")), fd.get("accion"), valores);
  } catch (e) {
    return fallo(e, valores);
  }
  refresh();
  return {};
}

// --- Trabajos (Fase 5) --------------------------------------------------------------

export async function crearTrabajoAccion(_: Estado, fd: FormData): Promise<Estado> {
  const s = await exigirSesion();
  const valores = comoTexto(fd);
  let id: string;
  try {
    id = (await crearTrabajo({ repo: repositorio(), usuario: s.u }, String(fd.get("cotizacion") ?? ""), valores)).id;
  } catch (e) {
    return fallo(e, valores);
  }
  redirect(`/panel/trabajos/${id}?creado=1`);
}

export async function editarTrabajoAccion(_: Estado, fd: FormData): Promise<Estado> {
  const s = await exigirSesion();
  const valores = comoTexto(fd);
  try {
    await editarTrabajo({ repo: repositorio(), usuario: s.u }, String(fd.get("id")), valores);
  } catch (e) {
    return fallo(e, valores);
  }
  refresh();
  return { valores, errores: {} };
}

export async function estadoTrabajoAccion(_: Estado, fd: FormData): Promise<Estado> {
  const s = await exigirSesion();
  const valores = comoTexto(fd);
  try {
    await cambiarEstadoTrabajo({ repo: repositorio(), usuario: s.u }, String(fd.get("id")), fd.get("estado"), {
      fecha: fd.get("fecha") || undefined,
      motivo: fd.get("motivo") || undefined,
      postventa: fd.get("postventa") === "on",
    });
  } catch (e) {
    return fallo(e, valores);
  }
  refresh();
  return {};
}
