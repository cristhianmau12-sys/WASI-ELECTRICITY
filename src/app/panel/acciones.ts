"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { categories } from "@/data/catalog";
import {
  ErrorNegocio,
  buscarPanel, agenda, vigentes,
  actualizarCliente,
  buscarPorTelefono,
  cambiarEstado,
  cambiarEstadoCotizacion,
  cambiarEstadoTrabajo,
  crearCotizacion,
  crearTrabajo,
  guardarProducto,
  editarTrabajo,
  crearSeguimiento,
  editarCotizacion,
  telefonoPanel,
  registrarSolicitud,
  resolverSeguimiento,
} from "@/lib/electroflow/domain";
import { enlaceCotizacion, exigirSesion, ingresar, repositorio, salir } from "@/lib/electroflow/server";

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
  const telefono = telefonoPanel(valores.telefono);
  if (telefono === null) return { error: "Revisa el teléfono.", errores: {telefono: "Usa 09 y ocho dígitos, o el código de área y siete dígitos."}, valores };
  valores.telefono = telefono;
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
  const telefono = telefonoPanel(valores.telefono);
  if (telefono === null) return { error: "Revisa el teléfono.", errores: {telefono: "Usa 09 y ocho dígitos, o el código de área y siete dígitos."}, valores };
  valores.telefono = telefono;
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
  const t = telefonoPanel(telefono);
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
    if (fd.get("destino") === "whatsapp") {
      // Una falla preparando el enlace no debe provocar que se cree otro borrador.
      const cliente = await ctx.repo.listarClientes().then(cs => cs.find(x => x.id === c.clienteId)).catch(() => undefined);
      if (cliente?.telefono) destino = await enlaceCotizacion(c, cliente).catch(() => destino);
    }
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

// --- Productos --------------------------------------------------------------

export async function guardarProductoAccion(id: string | null, _: Estado, fd: FormData): Promise<Estado> {
  await exigirSesion();
  const valores = comoTexto(fd);
  const specs = (valores.specs ?? "").split(/\r?\n/).filter((linea) => linea.trim()).map((linea) => {
    const i = linea.indexOf(":");
    return i < 0 ? { clave: linea, valor: "" } : { clave: linea.slice(0, i), valor: linea.slice(i + 1) };
  });
  try {
    await guardarProducto(repositorio(), id, {
      ...valores,
      specs,
      visible: fd.get("visible") === "on",
      destacado: fd.get("destacado") === "on",
      porConfirmar: fd.get("porConfirmar") === "on",
    }, categories.map((c) => c.slug));
  } catch (e) {
    return fallo(e);
  }
  redirect("/panel/productos?resultado=guardado");
}

export async function eliminarProductoAccion(id: string, _: Estado, fd: FormData): Promise<Estado> {
  await exigirSesion();
  if (fd.get("confirmar") !== "si") return { error: "Confirma que quieres eliminar el producto." };
  try {
    await repositorio().eliminarProducto(id);
  } catch (e) {
    console.error("[panel] eliminar producto", e instanceof Error ? e.message : e);
    return { error: "No se pudo eliminar el producto. Revisa la conexión e intenta de nuevo." };
  }
  redirect("/panel/productos?resultado=eliminado");
}

export async function guardarItemComoProducto(datos: {
  descripcion: string;
  marca: string;
  unidad: string;
  precio: string;
  categoria: string;
  ivaPct: string;
}) {
  await exigirSesion();
  try {
    if (typeof datos.precio !== "string") return { error: "Revisa el precio unitario." };
    const producto = await guardarProducto(repositorio(), null, {
      nombre: datos.descripcion,
      marca: datos.marca,
      unidad: datos.unidad,
      precio: datos.precio,
      ivaPct: datos.ivaPct,
      categoria: datos.categoria,
      specs: [],
      visible: true,
      porConfirmar: true,
    }, categories.map((c) => c.slug));
    return { producto };
  } catch (e) {
    const estado = fallo(e);
    if (estado?.errores?.slug) return { error: "Revisa el nombre. Debe generar un slug válido y distinto de los guardados." };
    return { error: Object.values(estado?.errores ?? {})[0] ?? estado?.error ?? "No se pudo guardar." };
  }
}

export async function consultarPanel(consulta: string) {
  await exigirSesion();
  const repo = repositorio();
  const [clientes, solicitudes, cotizaciones, trabajos, tareas] = await Promise.all([
    repo.listarClientes(), repo.listarSolicitudes(), repo.listarCotizaciones(), repo.listarTrabajos(), repo.listarSeguimientos(),
  ]);
  const ag = agenda(tareas, new Date());
  return {
    resultados: buscarPanel(consulta, clientes, solicitudes, cotizaciones, trabajos),
    cuentas: {
      Solicitudes: solicitudes.filter(s => s.estado === "Nueva").length,
      Agenda: ag.deHoy.length + ag.vencidos.length,
      Cotizaciones: vigentes(cotizaciones).filter(c => c.estado === "Borrador").length,
      Trabajos: trabajos.filter(t => t.estado !== "Terminado" && t.estado !== "Cancelado").length,
    },
  };
}

export async function visibilidadProducto(id: string, visible: boolean) {
  await exigirSesion();
  if (typeof visible !== "boolean" || typeof id !== "string") return false;
  const repo = repositorio();
  const ficha = (await repo.listarProductos()).find(p => p.id === id);
  if (!ficha) return false;
  const ok = await repo.guardarProducto({ ...ficha, visible }, false);
  if (ok) refresh();
  return ok;
}
