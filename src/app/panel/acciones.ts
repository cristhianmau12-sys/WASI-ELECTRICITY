"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import {
  ErrorNegocio,
  actualizarCliente,
  buscarPorTelefono,
  cambiarEstado,
  normalizarTelefono,
  registrarSolicitud,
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
