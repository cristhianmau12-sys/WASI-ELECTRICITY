import { Circuito } from "@/components/panel/Marca";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { TRABAJO_TRANSICIONES, diaLocal, fDinero, telefonoLegible, trabajoAbierto, vigentes } from "@/lib/electroflow/domain";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";
import { fDia, fDiaRelativo, fFechaHora } from "@/lib/electroflow/formato";
import { Aviso, Cargando, ChipEstado, Codigo, Tarjeta } from "@/components/panel/ui";
import { AccionesTrabajo, EditarTrabajo } from "@/components/panel/Trabajos";
import { Historial } from "@/components/panel/Historial";

export const metadata: Metadata = { title: "Trabajo" };

export default function TrabajoPage(props: PageProps<"/panel/trabajos/[id]">) {
  return (
    <>
      <Link href="/panel/trabajos" className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-casa">
        <ArrowLeft className="size-4" aria-hidden /> Trabajos
      </Link>
      <Suspense fallback={<Cargando filas={3} />}>
        <Detalle {...props} />
      </Suspense>
    </>
  );
}

async function Detalle({ params, searchParams }: PageProps<"/panel/trabajos/[id]">) {
  await exigirSesion();
  const id = decodeURIComponent((await params).id);
  const sp = await searchParams;
  const repo = repositorio();
  const [trabajos, clientes, cotizaciones] = await Promise.all([repo.listarTrabajos(), repo.listarClientes(), repo.listarCotizaciones()]);
  const t = trabajos.find((x) => x.id === id);
  if (!t) notFound();
  const cliente = clientes.find((x) => x.id === t.clienteId);
  const cot = vigentes(cotizaciones.filter((x) => x.id === t.cotizacionId))[0];
  const hoy = diaLocal(new Date());
  const eventos = await repo.historial([id]);
  const atrasado = t.estado === "Programado" && !!t.fecha && t.fecha < hoy;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        {sp.creado && <Aviso tono="ok">Trabajo creado{t.estado === "Programado" ? " y programado" : ""}.</Aviso>}
        {atrasado && <Aviso tono="alerta">Estaba programado para el {fDia(t.fecha)}. Empiézalo o elige otro día.</Aviso>}
        <header className="ef-banda">
          <Circuito />
          <div className="flex flex-wrap items-center gap-2">
            <ChipEstado estado={t.estado} />
            <Codigo>{t.id}</Codigo>
          </div>
          <h1 className="mt-2 font-wide text-2xl font-extrabold sm:text-3xl">{t.descripcion}</h1>
          <p className="mt-1 text-sm text-ink/65">
            {t.lugar}
            {t.fecha ? ` · ${fDiaRelativo(t.fecha, hoy)} (${fDia(t.fecha)})` : " · sin fecha"}
            {t.responsable && ` · ${t.responsable}`}
          </p>
        </header>

        <Tarjeta titulo="Estado">
          <AccionesTrabajo id={t.id} estado={t.estado} pasos={TRABAJO_TRANSICIONES[t.estado]} fecha={t.fecha} hoy={hoy} />
          {t.cerrado && <p className="mt-3 text-sm text-ink/65">Cerrado el {fFechaHora(t.cerrado)}.</p>}
        </Tarjeta>

        <Tarjeta titulo="Datos">
          <dl className="mb-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
            <dt className="text-ink/70">Responsable</dt>
            <dd>{t.responsable || "Sin asignar"}</dd>
            <dt className="text-ink/70">Notas</dt>
            <dd className="whitespace-pre-wrap">{t.notas || "Sin notas"}</dd>
          </dl>
          {trabajoAbierto(t) && (
            <EditarTrabajo id={t.id} hoy={hoy} estado={t.estado} inicial={{ descripcion: t.descripcion, lugar: t.lugar, fecha: t.fecha, responsable: t.responsable, notas: t.notas }} />
          )}
        </Tarjeta>

        <Tarjeta titulo="Historial">
          <Historial eventos={eventos} />
        </Tarjeta>
      </div>

      <aside className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        <Tarjeta titulo="Cliente">
          {cliente ? (
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
              <dt className="text-ink/70">Nombre</dt>
              <dd>
                <Link href={`/panel/clientes/${cliente.id}`} className="inline-flex min-h-11 items-center font-semibold text-casa underline-offset-2 hover:underline">
                  {cliente.nombre}
                </Link>
              </dd>
              <dt className="text-ink/70">Comunidad</dt>
              <dd>{cliente.comunidad}</dd>
              {cliente.referencia && (
                <>
                  <dt className="text-ink/70">Referencia</dt>
                  <dd>{cliente.referencia}</dd>
                </>
              )}
              <dt className="text-ink/70">Teléfono</dt>
              <dd>{cliente.telefono ? telefonoLegible(cliente.telefono) : "No dejó teléfono"}</dd>
            </dl>
          ) : (
            <p className="text-sm text-ink/65">Cliente {t.clienteId} no encontrado.</p>
          )}
          {cliente?.telefono && (
            <a
              href={`https://wa.me/${cliente.telefono}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-whatsapp px-3 text-sm font-semibold text-ink hover:brightness-105"
            >
              Escribir por WhatsApp
            </a>
          )}
        </Tarjeta>
        <Tarjeta titulo="Cotización">
          <Link href={`/panel/cotizaciones/${t.cotizacionId}`} className="flex items-center justify-between gap-2 text-sm">
            <span className="min-w-0">
              <span className="block truncate font-semibold">{cot?.titulo ?? "Cotización"}</span>
              <Codigo>{t.cotizacionId}</Codigo>
            </span>
            {cot && <span className="shrink-0 font-semibold tabular-nums">{fDinero(cot.total)}</span>}
          </Link>
          <Link href={`/panel/solicitudes/${t.solicitudCodigo}`} className="mt-3 block text-sm text-casa underline-offset-2 hover:underline">
            Ver la solicitud {t.solicitudCodigo}
          </Link>
        </Tarjeta>
      </aside>
    </div>
  );
}
