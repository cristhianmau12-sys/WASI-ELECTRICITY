/**
 * Repositorio en memoria: para pruebas y para el modo demostración.
 * Los datos se pierden al reiniciar el servidor, por eso en producción solo se
 * usa si se pide de forma explícita (ELECTROFLOW_DEMO=1). Ver store/index.ts.
 *
 * Solo `import type`: las pruebas lo cargan con Node sin compilar.
 */
import type { Cliente, Config, Cotizacion, Evento, Producto, Repositorio, Seguimiento, Solicitud, Trabajo } from "../domain";

export type Datos = {
  clientes: Cliente[];
  solicitudes: Solicitud[];
  historial: Evento[];
  cotizaciones: Cotizacion[];
  seguimientos: Seguimiento[];
  trabajos: Trabajo[];
  productos: Producto[];
  config: Partial<Config>;
  contadores: Record<string, number>;
};

export function repositorioEnMemoria(inicial?: Partial<Datos>): Repositorio & { datos: Datos } {
  const datos: Datos = {
    clientes: structuredClone(inicial?.clientes ?? []),
    solicitudes: structuredClone(inicial?.solicitudes ?? []),
    historial: structuredClone(inicial?.historial ?? []),
    cotizaciones: structuredClone(inicial?.cotizaciones ?? []),
    seguimientos: structuredClone(inicial?.seguimientos ?? []),
    trabajos: structuredClone(inicial?.trabajos ?? []),
    productos: structuredClone(inicial?.productos ?? []),
    config: { ...(inicial?.config ?? {}) },
    contadores: { ...(inicial?.contadores ?? {}) },
  };
  const reemplazar = <T>(lista: T[], i: number, v: T, nuevo: boolean, clave: string) => {
    if (nuevo && i >= 0) throw new Error(`Ya existe ${clave}`);
    if (!nuevo && i < 0) throw new Error(`No existe ${clave}`);
    if (nuevo) lista.push(structuredClone(v));
    else lista[i] = structuredClone(v);
  };
  return {
    datos,
    async listarClientes() {
      return structuredClone(datos.clientes);
    },
    async listarSolicitudes() {
      return structuredClone(datos.solicitudes);
    },
    async historial(ids) {
      const set = new Set(ids);
      return structuredClone(datos.historial.filter((e) => set.has(e.id)));
    },
    async siguienteNumero(prefijo) {
      // Además del contador, mira los códigos existentes por si se cargaron datos a mano.
      const existentes =
        prefijo === "CLI"
          ? datos.clientes.map((c) => c.id)
          : prefijo === "SEG"
            ? datos.seguimientos.map((s) => s.id)
            : prefijo === "TRB"
              ? datos.trabajos.map((t) => t.id)
              : datos.cotizaciones.filter((c) => c.id.startsWith(`COT-${prefijo.slice(3)}-`)).map((c) => c.id);
      const usado = Math.max(datos.contadores[prefijo] ?? 0, ...existentes.map((id) => Number(id.split("-").pop()) || 0));
      datos.contadores[prefijo] = usado + 1;
      return usado + 1;
    },
    async guardarCliente(c, nuevo) {
      reemplazar(datos.clientes, datos.clientes.findIndex((x) => x.id === c.id), c, nuevo, c.id);
    },
    async guardarSolicitud(s, nueva) {
      reemplazar(datos.solicitudes, datos.solicitudes.findIndex((x) => x.codigo === s.codigo), s, nueva, s.codigo);
    },
    async registrar(e) {
      datos.historial.push(structuredClone(e));
    },
    async listarCotizaciones() {
      return structuredClone(datos.cotizaciones);
    },
    async guardarCotizacion(c, nueva) {
      const i = datos.cotizaciones.findIndex((x) => x.id === c.id && x.version === c.version);
      reemplazar(datos.cotizaciones, i, c, nueva, `${c.id} v${c.version}`);
    },
    async listarSeguimientos() {
      return structuredClone(datos.seguimientos);
    },
    async guardarSeguimiento(s, nuevo) {
      reemplazar(datos.seguimientos, datos.seguimientos.findIndex((x) => x.id === s.id), s, nuevo, s.id);
    },
    async listarTrabajos() {
      return structuredClone(datos.trabajos);
    },
    async guardarTrabajo(t, nuevo) {
      reemplazar(datos.trabajos, datos.trabajos.findIndex((x) => x.id === t.id), t, nuevo, t.id);
    },
    async listarProductos() {
      return structuredClone(datos.productos);
    },
    async guardarProducto(p, nuevo) {
      if (datos.productos.some((x) => x.slug === p.slug && x.id !== p.id)) return false;
      reemplazar(datos.productos, datos.productos.findIndex((x) => x.id === p.id), p, nuevo, p.id);
      return true;
    },
    async eliminarProducto(id) {
      const i = datos.productos.findIndex((p) => p.id === id);
      if (i >= 0) datos.productos.splice(i, 1);
    },
    async leerConfig() {
      return { ...datos.config };
    },
  };
}
