import type { Evento } from "@/lib/electroflow/domain";
import { fFechaHora } from "@/lib/electroflow/formato";
import { Codigo, Vacio } from "./ui";

/** Línea de tiempo: lo más reciente arriba. */
export function Historial({ eventos, conCodigo }: { eventos: Evento[]; conCodigo?: boolean }) {
  if (!eventos.length) return <Vacio>Sin movimientos registrados.</Vacio>;
  const orden = [...eventos].sort((a, b) => b.fecha.localeCompare(a.fecha));
  return (
    <ol className="ml-1.5 border-l-2 border-line">
      {orden.map((e, i) => (
        <li key={`${e.fecha}-${i}`} className="relative pb-3 pl-4 text-sm last:pb-0">
          <span aria-hidden className="absolute -left-[7px] top-1.5 size-3 rounded-full border-2 border-white bg-casa" />
          {e.accion}
          <div className="text-[0.8rem] text-ink/60">
            {fFechaHora(e.fecha)} · {e.usuario}
            {conCodigo && (
              <>
                {" · "}
                <Codigo>{e.id}</Codigo>
              </>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
