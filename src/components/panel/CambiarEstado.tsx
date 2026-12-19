"use client";

import { useAccion } from "./useAccion";

import { useState } from "react";
import { MOTIVOS_CIERRE, SOLICITUD_TRANSICIONES, requiereMotivo, type SolicitudEstado } from "@/lib/electroflow/domain";
import { cambiarEstadoAccion, type Estado } from "@/app/panel/acciones";
import { Aviso, Boton, campoBase } from "./ui";

/** Botones con los pasos permitidos desde el estado actual; cerrar pide el motivo. */
export function CambiarEstado({ codigo, estado }: { codigo: string; estado: SolicitudEstado }) {
  const [res, accion, enviando] = useAccion(cambiarEstadoAccion, null);
  const [cerrando, setCerrando] = useState<SolicitudEstado | null>(null);
  const [visto, setVisto] = useState<Estado>(null);
  if (res !== visto) {
    setVisto(res);
    if (!res?.error) setCerrando(null);
  }
  const pasos = SOLICITUD_TRANSICIONES[estado];

  if (!pasos.length) return <p className="text-sm text-ink/65">Estado final: no admite más cambios.</p>;

  return (
    <div className="grid gap-3">
      {res?.error && <Aviso tono="error">{res.error}</Aviso>}
      {cerrando ? (
        <form action={accion} className="grid gap-3 rounded-xl border border-line bg-paper p-3">
          <input type="hidden" name="codigo" value={codigo} />
          <input type="hidden" name="estado" value={cerrando} />
          <label className="grid gap-1.5 text-sm font-semibold">
            Motivo para marcar como {cerrando.toLowerCase()}
            <select name="motivo" required defaultValue="" className={campoBase}>
              <option value="" disabled>
                Elige un motivo
              </option>
              {MOTIVOS_CIERRE.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            <Boton variante="primario" chico disabled={enviando}>
              Confirmar
            </Boton>
            <Boton type="button" variante="suave" chico onClick={() => setCerrando(null)}>
              Cancelar
            </Boton>
          </div>
        </form>
      ) : (
        <form action={accion} className="flex flex-wrap gap-2">
          <input type="hidden" name="codigo" value={codigo} />
          {pasos.map((p) =>
            requiereMotivo(p) ? (
              <Boton key={p} type="button" chico onClick={() => setCerrando(p)}>
                {p === "Perdida" ? "Marcar perdida" : "Descartar"}
              </Boton>
            ) : (
              <Boton key={p} name="estado" value={p} chico variante={p === "En revisión" ? "primario" : "normal"} disabled={enviando}>
                {p === "Nueva" ? "Reabrir" : `→ ${p}`}
              </Boton>
            ),
          )}
        </form>
      )}
      {estado === "Cotizada" && <p className="text-[0.8rem] text-ink/60">Pasa sola a Ganada cuando el cliente acepta una de sus cotizaciones.</p>}
      {(estado === "Nueva" || estado === "En revisión" || estado === "Visita agendada") && (
        <p className="text-[0.8rem] text-ink/60">Pasa sola a Cotizada cuando marcas una cotización como enviada.</p>
      )}
    </div>
  );
}
