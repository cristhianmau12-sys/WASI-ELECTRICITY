import Link from "next/link";
import type { Cliente, Cotizacion, Solicitud } from "@/lib/electroflow/domain";
import { fDinero, telefonoLegible } from "@/lib/electroflow/domain";
import { fRelativa } from "@/lib/electroflow/formato";
import { ChipEstado, Codigo } from "./ui";

export function FilaSolicitud({ s, c }: { s: Solicitud; c?: Cliente }) {
  return (
    <li className="border-t border-line first:border-t-0">
      <Link href={`/panel/solicitudes/${s.codigo}`} className="flex items-center gap-3 rounded-lg px-1 py-3 hover:bg-paper">
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{c?.nombre ?? s.clienteId}</div>
          <div className="truncate text-sm text-ink/65">
            {s.tipo} · {c?.comunidad}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <ChipEstado estado={s.estado} />
          <div className="mt-1 text-xs text-ink/60">
            {fRelativa(s.recibida)} · <Codigo>{s.codigo}</Codigo>
          </div>
        </div>
      </Link>
    </li>
  );
}

export function FilaCliente({ c, n }: { c: Cliente; n: number }) {
  return (
    <li className="border-t border-line first:border-t-0">
      <Link href={`/panel/clientes/${c.id}`} className="flex items-center gap-3 rounded-lg px-1 py-3 hover:bg-paper">
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{c.nombre}</div>
          <div className="truncate text-sm text-ink/65">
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
      <Link href={`/panel/cotizaciones/${c.id}`} className="flex items-center gap-3 rounded-lg px-1 py-3 hover:bg-paper">
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{c.titulo}</div>
          <div className="truncate text-sm text-ink/65">
            {cliente?.nombre ?? c.clienteId} · <span className="tabular-nums">{fDinero(c.total)}</span>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <ChipEstado estado={c.estado} />
          <div className="mt-1 text-xs text-ink/60">
            {vencio && <span className="font-semibold text-[#8a5200]">Pasó la validez · </span>}
            <Codigo>{c.id}</Codigo>
            {c.version > 1 && ` v${c.version}`}
          </div>
        </div>
      </Link>
    </li>
  );
}
