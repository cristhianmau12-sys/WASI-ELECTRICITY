/**
 * Repositorio en memoria: para pruebas y para el modo demostración.
 * Los datos se pierden al reiniciar el servidor, por eso en producción solo se
 * usa si se pide de forma explícita (ELECTROFLOW_DEMO=1). Ver store/index.ts.
 *
 * Solo `import type`: las pruebas lo cargan con Node sin compilar.
 */
import type { Cliente, Evento, Repositorio, Solicitud } from "../domain";

export type Datos = { clientes: Cliente[]; solicitudes: Solicitud[]; historial: Evento[]; contadores: Record<string, number> };

export function repositorioEnMemoria(inicial?: Partial<Datos>): Repositorio & { datos: Datos } {
  const datos: Datos = {
    clientes: structuredClone(inicial?.clientes ?? []),
    solicitudes: structuredClone(inicial?.solicitudes ?? []),
    historial: structuredClone(inicial?.historial ?? []),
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
      const usado = Math.max(
        datos.contadores[prefijo] ?? 0,
        ...datos.clientes.map((c) => Number(c.id.slice(prefijo.length + 1)) || 0),
      );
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
  };
}
