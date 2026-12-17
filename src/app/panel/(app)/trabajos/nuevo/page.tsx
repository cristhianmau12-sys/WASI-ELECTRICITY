import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { diaLocal, propuestaTrabajo, vigentes } from "@/lib/electroflow/domain";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";
import { Aviso, Cargando, Codigo, Encabezado, Tarjeta } from "@/components/panel/ui";
import { FormTrabajo } from "@/components/panel/Trabajos";

export const metadata: Metadata = { title: "Nuevo trabajo" };

export default function NuevoTrabajoPage({ searchParams }: PageProps<"/panel/trabajos/nuevo">) {
  return (
    <Suspense fallback={<Cargando filas={3} />}>
      <Contenido searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/panel/trabajos/nuevo">, "searchParams">) {
  await exigirSesion();
  const sp = await searchParams;
  const id = typeof sp.cotizacion === "string" ? sp.cotizacion : "";
  const repo = repositorio();
  const [cotizaciones, clientes] = await Promise.all([repo.listarCotizaciones(), repo.listarClientes()]);
  const c = vigentes(cotizaciones.filter((x) => x.id === id))[0];
  if (!c) notFound();
  const cliente = clientes.find((x) => x.id === c.clienteId);
  return (
    <div className="mx-auto max-w-2xl">
      <Link href={`/panel/cotizaciones/${c.id}`} className="mb-3 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-casa">
        <ArrowLeft className="size-4" aria-hidden /> Volver a la cotización
      </Link>
      <Encabezado
        titulo="Nuevo trabajo"
        bajada={
          <>
            Para {cliente?.nombre ?? c.clienteId} · cotización <Codigo>{c.id}</Codigo>
          </>
        }
      />
      {c.estado !== "Aceptada" ? (
        <Aviso tono="alerta">Solo se crea un trabajo cuando la cotización está aceptada. Esta está {c.estado.toLowerCase()}.</Aviso>
      ) : (
        <Tarjeta>
          <FormTrabajo cotizacion={c.id} hoy={diaLocal(new Date())} inicial={{ ...propuestaTrabajo(c, cliente), fecha: "", responsable: "", notas: "" }} />
        </Tarjeta>
      )}
    </div>
  );
}
