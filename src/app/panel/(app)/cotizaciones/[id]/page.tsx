import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Pencil, Printer, Wrench } from "lucide-react";
import {
  COTIZACION_TRANSICIONES,
  ESTADOS_CON_VERSION,
  diaLocal,
  fDinero,
  mensajeCotizacion,
  pasoLaValidez,
  seguimientoAbierto,
  telefonoLegible,
  venceEl,
} from "@/lib/electroflow/domain";
import { business } from "@/data/business";
import { config, exigirSesion, repositorio } from "@/lib/electroflow/server";
import { fDia, fFechaHora } from "@/lib/electroflow/formato";
import { Aviso, Cargando, ChipEstado, Codigo, Enlace, Tarjeta } from "@/components/panel/ui";
import { AccionesCotizacion } from "@/components/panel/AccionesCotizacion";
import { FilaSeguimiento, NuevoSeguimiento } from "@/components/panel/Seguimientos";
import { Historial } from "@/components/panel/Historial";
import { TablaItems } from "@/components/panel/TablaItems";
import { FilaTrabajo } from "@/components/panel/Filas";

export const metadata: Metadata = { title: "Cotización" };

export default function CotizacionPage(props: PageProps<"/panel/cotizaciones/[id]">) {
  return (
    <>
      <Link href="/panel/cotizaciones" className="mb-3 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-casa">
        <ArrowLeft className="size-4" aria-hidden /> Cotizaciones
      </Link>
      <Suspense fallback={<Cargando filas={3} />}>
        <Detalle {...props} />
      </Suspense>
    </>
  );
}

async function Detalle({ params, searchParams }: PageProps<"/panel/cotizaciones/[id]">) {
  await exigirSesion();
  await connection();
  const { id: idRaw } = await params;
  const sp = await searchParams;
  const id = decodeURIComponent(idRaw);
  const repo = repositorio();
  const [todas, clientes, solicitudes, seguimientos, trabajosTodos, cfg] = await Promise.all([
    repo.listarCotizaciones(),
    repo.listarClientes(),
    repo.listarSolicitudes(),
    repo.listarSeguimientos(),
    repo.listarTrabajos(),
    config(),
  ]);
  const versiones = todas.filter((x) => x.id === id).sort((a, b) => b.version - a.version);
  if (!versiones.length) notFound();
  const vigente = versiones[0];
  const pedida = Number(sp.v);
  const c = versiones.find((x) => x.version === pedida) ?? vigente;
  const esVigente = c.version === vigente.version;
  const cliente = clientes.find((x) => x.id === c.clienteId);
  const solicitud = solicitudes.find((x) => x.codigo === c.solicitudCodigo);
  const ahora = new Date();
  const hoy = diaLocal(ahora);
  const segs = seguimientos.filter((s) => s.sobre === id).sort((a, b) => Number(seguimientoAbierto(b)) - Number(seguimientoAbierto(a)) || a.fecha.localeCompare(b.fecha));
  const eventos = await repo.historial([id]);
  const trabajos = trabajosTodos.filter((t) => t.cotizacionId === id);
  const editable = esVigente && (c.estado === "Borrador" || ESTADOS_CON_VERSION.includes(c.estado));
  const guardada = Number(sp.guardada);
  // El enlace a "Sigue tu pedido" usa la dirección real donde corre el panel (el dominio definitivo está pendiente).
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const origen = host ? `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}` : "";
  const mensaje = cliente ? mensajeCotizacion(c, cliente, business.name, origen ? `${origen}/pedido` : undefined) : "";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        {guardada > 0 && esVigente && <Aviso tono="ok">Borrador guardado (versión {guardada}). Revísalo y márcalo como enviado cuando se lo mandes al cliente.</Aviso>}
        {!esVigente && (
          <Aviso tono="alerta">
            Estás viendo la versión {c.version}, que quedó como registro de lo que vio el cliente.{" "}
            <Link href={`/panel/cotizaciones/${id}`} className="font-semibold underline">
              Ir a la versión vigente (v{vigente.version})
            </Link>
          </Aviso>
        )}
        <header>
          <div className="flex flex-wrap items-center gap-2">
            <ChipEstado estado={c.estado} />
            <Codigo>{c.id}</Codigo>
            <span className="text-sm text-ink/60">versión {c.version}</span>
          </div>
          <h1 className="mt-2 font-wide text-2xl font-extrabold sm:text-3xl">{c.titulo}</h1>
          <p className="mt-1 text-sm text-ink/65">
            Creada el {fFechaHora(c.creada)}
            {c.enviada && ` · enviada el ${fFechaHora(c.enviada)} · válida hasta el ${fDia(venceEl(c))}`}
            {c.motivoRechazo && ` · motivo: ${c.motivoRechazo}`}
          </p>
        </header>

        <Tarjeta titulo="Detalle" extra={`${c.items.length} ${c.items.length === 1 ? "ítem" : "ítems"}`}>
          <TablaItems c={c} />
          {c.condiciones && (
            <div className="mt-4 border-t border-line pt-3 text-sm">
              <p className="font-semibold">Condiciones</p>
              <p className="mt-1 whitespace-pre-wrap text-ink/80">{c.condiciones}</p>
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
            {editable && (
              <Enlace href={`/panel/cotizaciones/${id}/editar`} chico variante={c.estado === "Borrador" ? "primario" : "normal"}>
                <Pencil className="size-4" aria-hidden /> {c.estado === "Borrador" ? "Editar borrador" : `Crear versión ${c.version + 1}`}
              </Enlace>
            )}
            <Enlace href={`/panel/cotizaciones/${id}/imprimir${esVigente ? "" : `?v=${c.version}`}`} chico>
              <Printer className="size-4" aria-hidden /> Imprimir o guardar PDF
            </Enlace>
            {esVigente && cliente?.telefono && c.items.length > 0 && (
              <a
                href={`https://wa.me/${cliente.telefono}?text=${encodeURIComponent(mensaje)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center rounded-xl bg-whatsapp px-3 text-sm font-semibold text-ink hover:brightness-105"
              >
                Enviar por WhatsApp
              </a>
            )}
          </div>
          {esVigente && c.estado === "Borrador" && c.items.length > 0 && (
            <p className="mt-2 text-[0.8rem] text-ink/60">WhatsApp se abre con el resumen listo para revisar. Después de mandarlo, márcala como enviada.</p>
          )}
        </Tarjeta>

        {esVigente && (
          <Tarjeta titulo="Estado">
            <AccionesCotizacion
              id={id}
              estado={c.estado}
              pasos={COTIZACION_TRANSICIONES[c.estado]}
              diasSeguimiento={cfg.diasSeguimiento}
              vencioSugerido={pasoLaValidez(c, ahora)}
            />
          </Tarjeta>
        )}

        {(trabajos.length > 0 || (esVigente && c.estado === "Aceptada")) && (
          <Tarjeta titulo="Trabajos" extra={trabajos.length || undefined}>
            {trabajos.length > 0 && (
              <ul className="mb-3">
                {trabajos.map((t) => (
                  <FilaTrabajo key={t.id} t={t} cliente={cliente} hoy={hoy} />
                ))}
              </ul>
            )}
            {esVigente && c.estado === "Aceptada" && (
              <Enlace href={`/panel/trabajos/nuevo?cotizacion=${id}`} chico variante={trabajos.length ? "normal" : "primario"}>
                <Wrench className="size-4" aria-hidden /> {trabajos.length ? "Otro trabajo" : "Crear trabajo"}
              </Enlace>
            )}
          </Tarjeta>
        )}

        <Tarjeta titulo="Seguimientos" extra={segs.filter(seguimientoAbierto).length ? `${segs.filter(seguimientoAbierto).length} pendientes` : undefined}>
          {segs.length > 0 && (
            <ul className="mb-3 divide-y divide-line">
              {segs.map((s) => (
                <FilaSeguimiento key={s.id} s={s} hoy={hoy} cliente={cliente} mostrarSobre={false} />
              ))}
            </ul>
          )}
          <NuevoSeguimiento sobre={id} hoy={hoy} motivo="Confirmar cotización" />
        </Tarjeta>

        <Tarjeta titulo="Historial">
          <Historial eventos={eventos} />
        </Tarjeta>
      </div>

      <aside className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        <Tarjeta titulo="Cliente">
          {cliente ? (
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
              <dt className="text-ink/60">Nombre</dt>
              <dd>
                <Link href={`/panel/clientes/${cliente.id}`} className="font-semibold text-casa underline-offset-2 hover:underline">
                  {cliente.nombre}
                </Link>
              </dd>
              <dt className="text-ink/60">Comunidad</dt>
              <dd>{cliente.comunidad}</dd>
              <dt className="text-ink/60">Teléfono</dt>
              <dd>{cliente.telefono ? telefonoLegible(cliente.telefono) : "No dejó teléfono"}</dd>
            </dl>
          ) : (
            <p className="text-sm text-ink/65">Cliente {c.clienteId} no encontrado.</p>
          )}
        </Tarjeta>
        <Tarjeta titulo="Solicitud">
          <Link href={`/panel/solicitudes/${c.solicitudCodigo}`} className="flex items-center justify-between gap-2 text-sm">
            <span className="min-w-0">
              <span className="block font-semibold">{solicitud?.tipo ?? "Solicitud"}</span>
              <Codigo>{c.solicitudCodigo}</Codigo>
            </span>
            {solicitud && <ChipEstado estado={solicitud.estado} />}
          </Link>
        </Tarjeta>
        {versiones.length > 1 && (
          <Tarjeta titulo="Versiones">
            <ul className="grid gap-1 text-sm">
              {versiones.map((v) => (
                <li key={v.version}>
                  <Link
                    href={`/panel/cotizaciones/${id}${v.version === vigente.version ? "" : `?v=${v.version}`}`}
                    aria-current={v.version === c.version ? "page" : undefined}
                    className="flex min-h-10 items-center justify-between gap-2 rounded-lg px-2 hover:bg-paper aria-[current=page]:bg-casa-tint"
                  >
                    <span>
                      v{v.version} · {v.estado}
                    </span>
                    <span className="tabular-nums text-ink/70">{fDinero(v.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Tarjeta>
        )}
      </aside>
    </div>
  );
}
