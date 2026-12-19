import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { exigirSesion, config, repositorio } from "@/lib/electroflow/server";
import { Aviso, Cargando, Codigo, Encabezado } from "@/components/panel/ui";
import { categories } from "@/data/catalog";
import { EditorCotizacion } from "@/components/panel/EditorCotizacion";

export const metadata: Metadata = { title: "Nueva cotización" };

export default function NuevaCotizacionPage({ searchParams }: PageProps<"/panel/cotizaciones/nueva">) {
  return (
    <Suspense fallback={<Cargando filas={3} />}>
      <Contenido searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/panel/cotizaciones/nueva">, "searchParams">) {
  await exigirSesion();
  const sp = await searchParams;
  const codigo = typeof sp.solicitud === "string" ? sp.solicitud : "";
  const repo = repositorio();
  const [solicitudes, clientes, cfg] = await Promise.all([repo.listarSolicitudes(), repo.listarClientes(), config()]);
  const s = solicitudes.find((x) => x.codigo === codigo);
  if (!s) notFound();
  const c = clientes.find((x) => x.id === s.clienteId);
  const cerrada = s.estado === "Perdida" || s.estado === "Descartada";
  return (
    <div className="mx-auto max-w-6xl">
      <Encabezado
        titulo="Nueva cotización"
        bajada={
          <>
            Para {c?.nombre ?? s.clienteId} · solicitud <Codigo>{s.codigo}</Codigo> ({s.tipo})
          </>
        }
      />
      {cerrada ? (
        <Aviso tono="alerta">La solicitud está {s.estado.toLowerCase()}. Reábrela antes de cotizar.</Aviso>
      ) : (
        <>
          <details className="mb-4 rounded-2xl border border-line bg-white p-4 text-sm shadow-rest">
            <summary className="cursor-pointer font-semibold">Ver lo que pidió el cliente</summary>
            <p className="mt-2 whitespace-pre-wrap text-ink/80">{s.descripcion}</p>
          </details>
          <EditorCotizacion
            productos={await repositorio().listarProductos()}
            categorias={categories.map(({ slug, name }) => ({ slug, name }))}
            whatsapp={!!c?.telefono}
            solicitud={s.codigo}
            volver={`/panel/solicitudes/${s.codigo}`}
            inicial={{ titulo: "", items: [], descuento: "", ivaPct: String(cfg.ivaPct), validezDias: String(cfg.validezDias), condiciones: cfg.condiciones }}
          />
        </>
      )}
    </div>
  );
}
