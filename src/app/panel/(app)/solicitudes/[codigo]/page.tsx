import { Circuito } from "@/components/panel/Marca";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, FilePlus2 } from "lucide-react";
import { diaLocal, pasoLaValidez, seguimientoAbierto, telefonoLegible, vigentes } from "@/lib/electroflow/domain";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";
import { fFechaHora } from "@/lib/electroflow/formato";
import { Aviso, Cargando, ChipEstado, Codigo, Enlace, Tarjeta } from "@/components/panel/ui";
import { FilaCotizacion } from "@/components/panel/Filas";
import { FilaSeguimiento, NuevoSeguimiento } from "@/components/panel/Seguimientos";
import { CambiarEstado } from "@/components/panel/CambiarEstado";
import { Historial } from "@/components/panel/Historial";

export const metadata: Metadata = { title: "Solicitud" };

export default function SolicitudPage(props: PageProps<"/panel/solicitudes/[codigo]">) {
  return (
    <>
      <Link href="/panel/solicitudes" className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-casa">
        <ArrowLeft className="size-4" aria-hidden /> Solicitudes
      </Link>
      <Suspense fallback={<Cargando filas={3} />}>
        <Detalle {...props} />
      </Suspense>
    </>
  );
}

async function Detalle({ params, searchParams }: PageProps<"/panel/solicitudes/[codigo]">) {
  await exigirSesion();
  const { codigo } = await params;
  const { nueva } = await searchParams;
  const repo = repositorio();
  const [solicitudes, clientes, todas, seguimientos] = await Promise.all([
    repo.listarSolicitudes(),
    repo.listarClientes(),
    repo.listarCotizaciones(),
    repo.listarSeguimientos(),
  ]);
  const s = solicitudes.find((x) => x.codigo === decodeURIComponent(codigo));
  if (!s) notFound();
  const c = clientes.find((x) => x.id === s.clienteId);
  const eventos = await repo.historial([s.codigo]);
  const ahora = new Date();
  const hoy = diaLocal(ahora);
  const cots = vigentes(todas.filter((x) => x.solicitudCodigo === s.codigo)).sort((a, b) => a.creada.localeCompare(b.creada));
  const ids = new Set([s.codigo, ...cots.map((x) => x.id)]);
  const segs = seguimientos
    .filter((x) => ids.has(x.sobre))
    .sort((a, b) => Number(seguimientoAbierto(b)) - Number(seguimientoAbierto(a)) || a.fecha.localeCompare(b.fecha));
  const cerrada = s.estado === "Perdida" || s.estado === "Descartada";
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        {nueva && <Aviso tono="ok">Solicitud registrada con el código {s.codigo}.</Aviso>}
        <header className="ef-banda">
          <Circuito />
          <div className="flex flex-wrap items-center gap-2">
            <ChipEstado estado={s.estado} />
            {s.prioridad === "Urgente" && <span className="rounded-full bg-[#fde4e1] px-2.5 py-0.5 text-[0.8rem] font-semibold text-[#8f1c12]">Urgente</span>}
            <Codigo>{s.codigo}</Codigo>
          </div>
          <h1 className="mt-2 font-wide text-2xl font-extrabold sm:text-3xl">{s.tipo}</h1>
          <p className="mt-1 text-sm text-ink/65">
            Recibida el {fFechaHora(s.recibida)} por {s.canal}
            {s.origenWeb && ` · llegó por ${s.origenWeb}`}
          </p>
        </header>
        <Tarjeta titulo="Qué necesita">
          <p className="whitespace-pre-wrap">{s.descripcion}</p>
          {s.motivoCierre && <p className="mt-3 text-sm text-ink/65">Motivo de cierre: <strong>{s.motivoCierre}</strong></p>}
        </Tarjeta>
        <Tarjeta titulo="Cotizaciones" extra={cots.length || undefined}>
          {cots.length > 0 && (
            <ul className="mb-3">
              {cots.map((x) => (
                <FilaCotizacion key={x.id} c={x} cliente={c} vencio={pasoLaValidez(x, ahora)} />
              ))}
            </ul>
          )}
          {cerrada ? (
            <p className="text-sm text-ink/65">Para cotizar, primero reabre la solicitud.</p>
          ) : (
            <Enlace href={`/panel/cotizaciones/nueva?solicitud=${s.codigo}`} chico variante={cots.length ? "normal" : "primario"}>
              <FilePlus2 className="size-4" aria-hidden /> {cots.length ? "Otra cotización" : "Crear cotización"}
            </Enlace>
          )}
        </Tarjeta>
        <Tarjeta titulo="Cambiar estado">
          <CambiarEstado codigo={s.codigo} estado={s.estado} />
        </Tarjeta>
        <Tarjeta titulo="Seguimientos" extra={segs.filter(seguimientoAbierto).length ? `${segs.filter(seguimientoAbierto).length} pendientes` : undefined}>
          {segs.length > 0 && (
            <ul className="mb-3 divide-y divide-line">
              {segs.map((x) => (
                <FilaSeguimiento key={x.id} s={x} hoy={hoy} cliente={c} mostrarSobre={x.sobre !== s.codigo} />
              ))}
            </ul>
          )}
          <NuevoSeguimiento sobre={s.codigo} hoy={hoy} motivo={s.estado === "Visita agendada" ? "Coordinar visita" : undefined} />
        </Tarjeta>
        <Tarjeta titulo="Historial">
          <Historial eventos={eventos} />
        </Tarjeta>
      </div>
      <aside className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        <Tarjeta titulo="Cliente">
          {c ? (
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
              <dt className="text-ink/70">Nombre</dt>
              <dd>
                <Link href={`/panel/clientes/${c.id}`} className="inline-flex min-h-11 items-center font-semibold text-casa underline-offset-2 hover:underline">
                  {c.nombre}
                </Link>
              </dd>
              <dt className="text-ink/70">Comunidad</dt>
              <dd>{c.comunidad}</dd>
              <dt className="text-ink/70">Teléfono</dt>
              <dd>{c.telefono ? telefonoLegible(c.telefono) : "No dejó teléfono"}</dd>
            </dl>
          ) : (
            <p className="text-sm text-ink/65">Cliente {s.clienteId} no encontrado en la hoja.</p>
          )}
          {c?.telefono && (
            <a
              href={`https://wa.me/${c.telefono}?text=${encodeURIComponent(`Hola ${c.nombre}, te escribimos de WASI Electricidad por tu solicitud ${s.codigo}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-whatsapp px-4 font-semibold text-ink hover:brightness-105"
            >
              Escribir por WhatsApp
            </a>
          )}
        </Tarjeta>
      </aside>
    </div>
  );
}
