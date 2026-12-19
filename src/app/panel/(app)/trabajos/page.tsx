import type { Metadata } from "next";
import { Suspense } from "react";
import { tableroTrabajos } from "@/lib/electroflow/domain";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";
import { Aviso, Cargando, Encabezado, Tarjeta, Vacio } from "@/components/panel/ui";
import { FilaTrabajo } from "@/components/panel/Filas";

export const metadata: Metadata = { title: "Trabajos" };

export default function TrabajosPage() {
  return (
    <>
      <Encabezado titulo="Trabajos" bajada="Nacen de una cotización aceptada: ábrela y toca «Crear trabajo». Aquí los mueves según avanzan." />
      <Suspense fallback={<Cargando />}>
        <Tablero />
      </Suspense>
    </>
  );
}

async function Tablero() {
  await exigirSesion();
  const repo = repositorio();
  const [trabajos, clientes] = await Promise.all([repo.listarTrabajos(), repo.listarClientes()]);
  const tb = tableroTrabajos(trabajos, new Date());
  const porId = new Map(clientes.map((c) => [c.id, c]));
  const lista = (ts: typeof trabajos, vacio: string, enColumna = false) =>
    ts.length ? (
      <ul>
        {ts.map((t) => (
          <FilaTrabajo key={t.id} t={t} cliente={porId.get(t.clienteId)} hoy={tb.hoy} enColumna={enColumna} />
        ))}
      </ul>
    ) : (
      <Vacio>{vacio}</Vacio>
    );
  const c = tb.columnas;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {tb.atrasados.length > 0 && (
        <Aviso tono="alerta">
          {tb.atrasados.length === 1 ? "Un trabajo programado ya pasó su día" : `${tb.atrasados.length} trabajos programados ya pasaron su día`}: empiézalo o reprográmalo.
        </Aviso>
      )}
      <details className="rounded-xl border border-line bg-white px-4">
        <summary className="cursor-pointer py-3 font-semibold">Esta semana · {tb.semana.length}</summary>
        {lista(tb.semana, "Nada programado para los próximos 7 días.")}
      </details>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        <Tarjeta titulo="Por programar" extra={c.Pendiente.length}>
          {lista(c.Pendiente, "Ninguno.", true)}
        </Tarjeta>
        <Tarjeta titulo="Programados" extra={c.Programado.length}>
          {lista(c.Programado, "Ninguno.", true)}
        </Tarjeta>
        <Tarjeta titulo="En curso" extra={c["En curso"].length}>
          {lista(c["En curso"], "Ninguno.", true)}
        </Tarjeta>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        <Tarjeta titulo="Terminados" extra={c.Terminado.length}>
          {lista(c.Terminado.slice(0, 10), "Todavía no hay trabajos terminados.", true)}
        </Tarjeta>
        <Tarjeta titulo="Cancelados" extra={c.Cancelado.length}>
          {lista(c.Cancelado.slice(0, 10), "Ninguno.", true)}
        </Tarjeta>
      </div>
    </div>
  );
}
