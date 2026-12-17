import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { venceEl, vigentes } from "@/lib/electroflow/domain";
import { business } from "@/data/business";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";
import { fDia, fFecha } from "@/lib/electroflow/formato";
import { Cargando } from "@/components/panel/ui";
import { WasiHouse } from "@/components/ui/Logo";
import { TablaItems } from "@/components/panel/TablaItems";
import { BotonImprimir } from "@/components/panel/BotonImprimir";

export const metadata: Metadata = { title: "Imprimir cotización" };

/**
 * Hoja para imprimir o guardar como PDF desde el navegador (sin servicios externos).
 * El menú del panel se oculta al imprimir (print:hidden en el layout).
 */
export default function ImprimirPage(props: PageProps<"/panel/cotizaciones/[id]/imprimir">) {
  return (
    <Suspense fallback={<Cargando filas={3} />}>
      <Hoja {...props} />
    </Suspense>
  );
}

async function Hoja({ params, searchParams }: PageProps<"/panel/cotizaciones/[id]/imprimir">) {
  await exigirSesion();
  const id = decodeURIComponent((await params).id);
  const v = Number((await searchParams).v);
  const repo = repositorio();
  const [todas, clientes] = await Promise.all([repo.listarCotizaciones(), repo.listarClientes()]);
  const versiones = todas.filter((x) => x.id === id);
  const c = versiones.find((x) => x.version === v) ?? vigentes(versiones)[0];
  if (!c) notFound();
  const cli = clientes.find((x) => x.id === c.clienteId);
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Link href={`/panel/cotizaciones/${id}`} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-casa">
          <ArrowLeft className="size-4" aria-hidden /> Volver
        </Link>
        <BotonImprimir />
      </div>
      {c.estado === "Borrador" && (
        <p className="mb-3 rounded-xl bg-[#fdf0d5] px-4 py-2 text-sm text-[#6b4000] print:hidden">Es un borrador: revísalo antes de mandarlo.</p>
      )}
      <article className="rounded-2xl border border-line bg-white p-6 shadow-rest sm:p-10 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-casa pb-5">
          <div className="flex items-center gap-3">
            <WasiHouse className="h-12 w-auto" />
            <div>
              <div className="font-wide text-2xl font-extrabold text-wasi-deep">{business.name}</div>
              <div className="text-sm text-ink/70">
                {business.address.street}, {business.address.city}
              </div>
              <div className="text-sm text-ink/70">
                {business.phoneDisplay} · {business.email}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-wide text-xl font-extrabold">Cotización</div>
            <div className="font-mono text-sm font-semibold text-casa">
              {c.id}
              {c.version > 1 && ` · v${c.version}`}
            </div>
            <div className="text-sm text-ink/70">Fecha: {fFecha(c.enviada || c.creada)}</div>
          </div>
        </header>
        <section className="grid gap-1 py-5 text-sm sm:grid-cols-2">
          <div>
            <div className="text-[0.78rem] font-semibold uppercase tracking-wide text-ink/55">Cliente</div>
            <div className="font-semibold">{cli?.nombre ?? c.clienteId}</div>
            {cli?.comunidad && <div className="text-ink/75">{cli.comunidad}</div>}
            {cli?.rucCedula && <div className="text-ink/75">RUC/Cédula: {cli.rucCedula}</div>}
          </div>
          <div className="sm:text-right">
            <div className="text-[0.78rem] font-semibold uppercase tracking-wide text-ink/55">Referencia</div>
            <div className="font-mono font-semibold">{c.solicitudCodigo}</div>
          </div>
        </section>
        <h1 className="mb-3 font-wide text-xl font-bold">{c.titulo}</h1>
        <TablaItems c={c} />
        <section className="mt-6 grid gap-3 border-t border-line pt-4 text-sm">
          <p>
            <strong>Validez:</strong> {c.validezDias} días
            {c.enviada && ` (hasta el ${fDia(venceEl(c))})`}. Precios en dólares de los Estados Unidos.
          </p>
          {c.condiciones && (
            <div>
              <strong>Condiciones:</strong>
              <p className="mt-1 whitespace-pre-wrap">{c.condiciones}</p>
            </div>
          )}
          <p className="text-[0.78rem] text-ink/60">
            Las instalaciones eléctricas las realiza personal calificado. Esta cotización no es una factura.
          </p>
        </section>
      </article>
    </div>
  );
}
