import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { diaLocal, fDinero, pasoLaValidez, posiblesDuplicados, seguimientoAbierto, telefonoLegible, vigentes } from "@/lib/electroflow/domain";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";
import { fFecha } from "@/lib/electroflow/formato";
import { Aviso, Cargando, Codigo, Tarjeta, Vacio } from "@/components/panel/ui";
import { FilaCotizacion, FilaSolicitud, FilaTrabajo } from "@/components/panel/Filas";
import { FilaSeguimiento, NuevoSeguimiento } from "@/components/panel/Seguimientos";
import { FormCliente } from "@/components/panel/FormCliente";
import { Historial } from "@/components/panel/Historial";

export const metadata: Metadata = { title: "Cliente" };

export default function ClientePage(props: PageProps<"/panel/clientes/[id]">) {
  return (
    <>
      <Link href="/panel/clientes" className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-casa">
        <ArrowLeft className="size-4" aria-hidden /> Clientes
      </Link>
      <Suspense fallback={<Cargando filas={3} />}>
        <Ficha {...props} />
      </Suspense>
    </>
  );
}

async function Ficha({ params }: PageProps<"/panel/clientes/[id]">) {
  await exigirSesion();
  const { id } = await params;
  const repo = repositorio();
  const [clientes, solicitudes, todas, seguimientos, todosTrabajos] = await Promise.all([
    repo.listarClientes(),
    repo.listarSolicitudes(),
    repo.listarCotizaciones(),
    repo.listarSeguimientos(),
    repo.listarTrabajos(),
  ]);
  const c = clientes.find((x) => x.id === decodeURIComponent(id));
  if (!c) notFound();
  const suyas = solicitudes.filter((s) => s.clienteId === c.id).sort((a, b) => b.recibida.localeCompare(a.recibida));
  const cots = vigentes(todas.filter((x) => x.clienteId === c.id)).sort((a, b) => b.creada.localeCompare(a.creada));
  const aceptado = cots.filter((x) => x.estado === "Aceptada").reduce((a, x) => a + x.total, 0);
  const segs = seguimientos
    .filter((x) => x.clienteId === c.id)
    .sort((a, b) => Number(seguimientoAbierto(b)) - Number(seguimientoAbierto(a)) || a.fecha.localeCompare(b.fecha))
    .slice(0, 12);
  const ahora = new Date();
  const hoy = diaLocal(ahora);
  const trabajos = todosTrabajos.filter((t) => t.clienteId === c.id).sort((a, b) => b.creado.localeCompare(a.creado));
  const eventos = await repo.historial([c.id, ...suyas.map((s) => s.codigo), ...cots.map((x) => x.id), ...trabajos.map((t) => t.id)]);
  const parecidos = c.telefono ? [] : posiblesDuplicados(clientes, c);
  const datos: [string, string][] = [
    ["Código", c.id],
    ["Teléfono", c.telefono ? telefonoLegible(c.telefono) : "Sin teléfono"],
    ["Comunidad", c.comunidad],
    ["Referencia", c.referencia],
    ["Tipo", c.tipo],
    ["Correo", c.correo],
    ["RUC o cédula", c.rucCedula],
    ["Origen", c.origen],
    ["Cliente desde", fFecha(c.creado)],
    ["Consentimiento", fFecha(c.consentimiento)],
  ];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        <h1 className="ef-banda font-wide text-2xl font-extrabold sm:text-3xl">{c.nombre}</h1>
        {parecidos.length > 0 && (
          <Aviso tono="alerta">
            Puede ser la misma persona que{" "}
            {parecidos.map((p, i) => (
              <span key={p.id}>
                {i > 0 && ", "}
                <Link href={`/panel/clientes/${p.id}`} className="font-semibold underline">
                  {p.nombre} ({p.id})
                </Link>
              </span>
            ))}
            . Si lo es, agrega el teléfono para unificar las próximas solicitudes.
          </Aviso>
        )}
        <Tarjeta titulo="Solicitudes" extra={suyas.length}>
          {suyas.length ? (
            <ul>
              {suyas.map((s) => (
                <FilaSolicitud key={s.codigo} s={s} c={c} />
              ))}
            </ul>
          ) : (
            <Vacio>Sin solicitudes.</Vacio>
          )}
        </Tarjeta>
        <Tarjeta titulo="Cotizaciones" extra={aceptado ? `Aceptado: ${fDinero(aceptado)}` : cots.length || undefined}>
          {cots.length ? (
            <ul>
              {cots.map((x) => (
                <FilaCotizacion key={x.id} c={x} cliente={c} vencio={pasoLaValidez(x, ahora)} />
              ))}
            </ul>
          ) : (
            <Vacio>Sin cotizaciones. Se crean desde una solicitud.</Vacio>
          )}
        </Tarjeta>
        {trabajos.length > 0 && (
          <Tarjeta titulo="Trabajos" extra={trabajos.length}>
            <ul>
              {trabajos.map((t) => (
                <FilaTrabajo key={t.id} t={t} cliente={c} hoy={hoy} />
              ))}
            </ul>
          </Tarjeta>
        )}
        <Tarjeta titulo="Seguimientos">
          {segs.length > 0 && (
            <ul className="mb-3 divide-y divide-line">
              {segs.map((x) => (
                <FilaSeguimiento key={x.id} s={x} hoy={hoy} cliente={c} mostrarSobre={x.sobre !== c.id} />
              ))}
            </ul>
          )}
          <NuevoSeguimiento sobre={c.id} hoy={hoy} />
        </Tarjeta>
        <Tarjeta titulo="Historial">
          <Historial eventos={eventos} conCodigo />
        </Tarjeta>
      </div>
      <aside className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        <Tarjeta titulo="Datos">
          <dl className="mb-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
            {datos
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-ink/70">{k}</dt>
                  <dd className="break-words">{k === "Código" ? <Codigo>{v}</Codigo> : v}</dd>
                </div>
              ))}
          </dl>
          {c.notas && <p className="mb-4 whitespace-pre-wrap rounded-xl bg-paper p-3 text-sm">{c.notas}</p>}
          <FormCliente c={c} />
        </Tarjeta>
        <p className="px-1 text-[0.8rem] text-ink/70">
          Datos personales: el cliente puede pedir ver, corregir o eliminar sus datos (LOPDP). Por ahora la eliminación se hace en la hoja; el botón llega con la Fase 6.
        </p>
      </aside>
    </div>
  );
}
