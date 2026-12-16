import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { telefonoLegible } from "@/lib/electroflow/domain";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";
import { fFechaHora } from "@/lib/electroflow/formato";
import { Aviso, Cargando, ChipEstado, Codigo, Tarjeta } from "@/components/panel/ui";
import { CambiarEstado } from "@/components/panel/CambiarEstado";
import { Historial } from "@/components/panel/Historial";

export const metadata: Metadata = { title: "Solicitud" };

export default function SolicitudPage(props: PageProps<"/panel/solicitudes/[codigo]">) {
  return (
    <>
      <Link href="/panel/solicitudes" className="mb-3 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-casa">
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
  const [solicitudes, clientes] = await Promise.all([repo.listarSolicitudes(), repo.listarClientes()]);
  const s = solicitudes.find((x) => x.codigo === decodeURIComponent(codigo));
  if (!s) notFound();
  const c = clientes.find((x) => x.id === s.clienteId);
  const eventos = await repo.historial([s.codigo]);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        {nueva && <Aviso tono="ok">Solicitud registrada con el código {s.codigo}.</Aviso>}
        <header>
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
        <Tarjeta titulo="Cambiar estado">
          <CambiarEstado codigo={s.codigo} estado={s.estado} />
        </Tarjeta>
        <Tarjeta titulo="Historial">
          <Historial eventos={eventos} />
        </Tarjeta>
      </div>
      <aside className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        <Tarjeta titulo="Cliente">
          {c ? (
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
              <dt className="text-ink/60">Nombre</dt>
              <dd>
                <Link href={`/panel/clientes/${c.id}`} className="font-semibold text-casa underline-offset-2 hover:underline">
                  {c.nombre}
                </Link>
              </dd>
              <dt className="text-ink/60">Comunidad</dt>
              <dd>{c.comunidad}</dd>
              <dt className="text-ink/60">Teléfono</dt>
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
