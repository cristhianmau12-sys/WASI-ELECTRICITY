import Link from "next/link";
import type { Cliente, Cotizacion, Solicitud, Trabajo } from "@/lib/electroflow/domain";
import { fDinero, telefonoLegible } from "@/lib/electroflow/domain";
import { fDiaRelativo, fRelativa } from "@/lib/electroflow/formato";
import { Enlace, ChipEstado, Codigo } from "./ui";

export function Contacto({ cliente }: { cliente?: Cliente }) {
  if (!cliente?.telefono) return null;
  return <a href={`https://wa.me/${cliente.telefono}`} target="_blank" rel="noopener noreferrer"
    aria-label={`WhatsApp de ${cliente.nombre}`} className="inline-flex min-h-11 items-center rounded-xl bg-ef-ok-bg px-3 text-sm font-semibold text-ef-ok hover:underline">
    WhatsApp
  </a>;
}

export function FilaSolicitud({ s, c }: { s: Solicitud; c?: Cliente }) {
  return (
    <li className="border-t border-line first:border-t-0">
      <Link href={`/panel/solicitudes/${s.codigo}`} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg px-1 py-3 hover:bg-paper">
        <div className="min-w-0 flex-[1_1_10rem]">
          <div className="font-semibold [overflow-wrap:anywhere]">{c?.nombre ?? s.clienteId}</div>
          <div className="text-sm text-ink/75 [overflow-wrap:anywhere]">
            {s.tipo} · {c?.comunidad}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 text-right sm:block">
          <ChipEstado estado={s.estado} />
          <div className="mt-1 text-xs text-ink/60">
            {fRelativa(s.recibida)} · <Codigo>{s.codigo}</Codigo>
          </div>
        </div>
      </Link>
      <div className="flex flex-wrap gap-2 pb-3">
        <Contacto cliente={c} />
        {s.estado !== "Descartada" && s.estado !== "Perdida" &&
          <Enlace href={`/panel/cotizaciones/nueva?solicitud=${s.codigo}`} chico>Cotizar</Enlace>}
      </div>
    </li>
  );
}

export function FilaCliente({ c, n }: { c: Cliente; n: number }) {
  return (
    <li className="border-t border-line first:border-t-0">
      <Link href={`/panel/clientes/${c.id}`} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg px-1 py-3 hover:bg-paper">
        <div className="min-w-0 flex-[1_1_10rem]">
          <div className="font-semibold [overflow-wrap:anywhere]">{c.nombre}</div>
          <div className="text-sm text-ink/75 [overflow-wrap:anywhere]">
            {c.comunidad} · {c.tipo}
          </div>
        </div>
        <div className="shrink-0 text-right text-sm text-ink/65">
          <div className="font-semibold text-ink">
            {n} {n === 1 ? "solicitud" : "solicitudes"}
          </div>
          {c.telefono ? telefonoLegible(c.telefono) : "Sin teléfono"}
        </div>
      </Link>
    </li>
  );
}

export function FilaCotizacion({ c, cliente, vencio }: { c: Cotizacion; cliente?: Cliente; vencio?: boolean }) {
  return (
    <li className="border-t border-line first:border-t-0">
      <Link href={`/panel/cotizaciones/${c.id}`} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg px-1 py-3 hover:bg-paper">
        <div className="min-w-0 flex-[1_1_10rem]">
          <div className="font-semibold [overflow-wrap:anywhere]">{c.titulo}</div>
          <div className="text-sm text-ink/75 [overflow-wrap:anywhere]">
            {cliente?.nombre ?? c.clienteId} · <span className="tabular-nums">{fDinero(c.total)}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 text-right sm:block">
          <ChipEstado estado={c.estado} />
          <div className="mt-1 text-xs text-ink/60">
            {vencio && <span className="font-semibold text-[#8a5200]">Pasó la validez · </span>}
            <Codigo>{c.id}</Codigo>
            {c.version > 1 && ` v${c.version}`}
          </div>
        </div>
      </Link>
      <div className="flex flex-wrap gap-2 pb-3">
        {c.estado === "Borrador" && <Enlace href={`/panel/cotizaciones/${c.id}/editar`} chico>Editar</Enlace>}
        <Contacto cliente={cliente} />
      </div>
    </li>
  );
}

/**
 * Un trabajo en una lista. En las columnas del tablero (donde el estado ya está dicho)
 * va sin la etiqueta de estado y el texto puede ocupar dos líneas.
 */
export function FilaTrabajo({ t, cliente, hoy, enColumna }: { t: Trabajo; cliente?: Cliente; hoy: string; enColumna?: boolean }) {
  const atrasado = t.estado === "Programado" && !!t.fecha && t.fecha < hoy;
  const cerrado = t.estado === "Terminado" || t.estado === "Cancelado";
  const cuando = cerrado ? `${t.estado} ${fRelativa(t.cerrado).toLowerCase()}` : t.fecha ? fDiaRelativo(t.fecha, hoy) : "Sin fecha";
  const meta = (
    <>
      {atrasado && <span className="font-semibold text-[#8a5200]">Atrasado · </span>}
      {cuando} · <Codigo>{t.id}</Codigo>
    </>
  );
  return (
    <li className="border-t border-line first:border-t-0">
      {enColumna ? (
        <Link href={`/panel/trabajos/${t.id}`} className="block rounded-lg px-1 py-3 hover:bg-paper">
          <div className="font-semibold">{t.descripcion}</div>
          <div className="text-sm text-ink/65">
            {cliente?.nombre ?? t.clienteId} · {t.lugar}
          </div>
          <div className="mt-0.5 text-xs text-ink/60">{meta}</div>
        </Link>
      ) : (
        <Link href={`/panel/trabajos/${t.id}`} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg px-1 py-3 hover:bg-paper">
          <div className="min-w-0 flex-[1_1_10rem]">
            <div className="font-semibold [overflow-wrap:anywhere]">{t.descripcion}</div>
            <div className="text-sm text-ink/75 [overflow-wrap:anywhere]">
              {cliente?.nombre ?? t.clienteId} · {t.lugar}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 text-right sm:block">
            <ChipEstado estado={t.estado} />
            <div className="mt-1 text-xs text-ink/60">{meta}</div>
          </div>
        </Link>
      )}
      {!cerrado && <div className="flex flex-wrap gap-2 pb-3">
        <Contacto cliente={cliente} />
        <Enlace href={`/panel/trabajos/${t.id}`} chico>Gestionar</Enlace>
      </div>}
    </li>
  );
}
