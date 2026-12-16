import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ESTADOS_ESPERANDO, pasoLaValidez, vigentes, type Cotizacion } from "@/lib/electroflow/domain";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";
import { Cargando, Encabezado, Tarjeta, Vacio } from "@/components/panel/ui";
import { FilaCotizacion } from "@/components/panel/Filas";

export const metadata: Metadata = { title: "Cotizaciones" };

const FILTROS: Record<string, (c: Cotizacion) => boolean> = {
  "Por enviar": (c) => c.estado === "Borrador",
  "Esperando respuesta": (c) => ESTADOS_ESPERANDO.includes(c.estado),
  Aceptadas: (c) => c.estado === "Aceptada",
  Cerradas: (c) => c.estado === "Rechazada" || c.estado === "Vencida",
  Todas: () => true,
};

export default function CotizacionesPage({ searchParams }: PageProps<"/panel/cotizaciones">) {
  return (
    <>
      <Encabezado titulo="Cotizaciones" bajada="Qué falta enviar y qué espera respuesta. Para cotizar, abre la solicitud del cliente." />
      <Suspense fallback={<Cargando />}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Lista({ searchParams }: Pick<PageProps<"/panel/cotizaciones">, "searchParams">) {
  await exigirSesion();
  await connection();
  const sp = await searchParams;
  const filtro = typeof sp.ver === "string" && sp.ver in FILTROS ? sp.ver : "Esperando respuesta";
  const repo = repositorio();
  const [todas, clientes] = await Promise.all([repo.listarCotizaciones(), repo.listarClientes()]);
  const cots = vigentes(todas).sort((a, b) => b.actualizado.localeCompare(a.actualizado));
  const porId = new Map(clientes.map((c) => [c.id, c]));
  const ahora = new Date();
  const lista = cots.filter(FILTROS[filtro]);
  return (
    <>
      <nav aria-label="Filtrar cotizaciones" className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {Object.keys(FILTROS).map((f) => (
          <Link
            key={f}
            href={`/panel/cotizaciones?ver=${encodeURIComponent(f)}`}
            aria-current={f === filtro ? "page" : undefined}
            className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-sm font-medium aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white"
          >
            {f}
            <span className="opacity-60">{cots.filter(FILTROS[f]).length}</span>
          </Link>
        ))}
      </nav>
      <Tarjeta>
        {lista.length ? (
          <ul>
            {lista.map((c) => (
              <FilaCotizacion key={c.id} c={c} cliente={porId.get(c.clienteId)} vencio={pasoLaValidez(c, ahora)} />
            ))}
          </ul>
        ) : (
          <Vacio>No hay cotizaciones en «{filtro}».</Vacio>
        )}
      </Tarjeta>
    </>
  );
}
