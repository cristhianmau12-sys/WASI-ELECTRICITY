import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { agenda } from "@/lib/electroflow/domain";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";
import { Cargando, Encabezado, Tarjeta, Vacio } from "@/components/panel/ui";
import { FilaSeguimiento } from "@/components/panel/Seguimientos";

export const metadata: Metadata = { title: "Agenda" };

export default function AgendaPage() {
  return (
    <>
      <Encabezado
        titulo="Agenda"
        bajada="A quién contactar, cuándo y por qué. Para agendar uno nuevo, abre la solicitud, la cotización o la ficha del cliente."
      />
      <Suspense fallback={<Cargando />}>
        <Lista />
      </Suspense>
    </>
  );
}

async function Lista() {
  await exigirSesion();
  await connection();
  const repo = repositorio();
  const [seguimientos, clientes] = await Promise.all([repo.listarSeguimientos(), repo.listarClientes()]);
  const ag = agenda(seguimientos, new Date());
  const porId = new Map(clientes.map((c) => [c.id, c]));
  const grupos = [
    { titulo: "Atrasados", lista: ag.vencidos, vacio: "Nada atrasado." },
    { titulo: "Hoy", lista: ag.deHoy, vacio: "Nada para hoy." },
    { titulo: "Próximos", lista: ag.proximos, vacio: "No hay seguimientos agendados." },
    { titulo: "Últimos realizados", lista: ag.realizados, vacio: "Todavía no hay seguimientos realizados." },
  ];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
      {grupos.map((g) => (
        <Tarjeta key={g.titulo} titulo={g.titulo} extra={g.lista.length}>
          {g.lista.length ? (
            <ul className="divide-y divide-line">
              {g.lista.map((s) => (
                <FilaSeguimiento key={s.id} s={s} hoy={ag.hoy} cliente={porId.get(s.clienteId)} />
              ))}
            </ul>
          ) : (
            <Vacio>{g.vacio}</Vacio>
          )}
        </Tarjeta>
      ))}
    </div>
  );
}
