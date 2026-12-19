"use client";

import { useAccion } from "./useAccion";

import { useState } from "react";
import { MOTIVOS_RECHAZO, type CotizacionEstado } from "@/lib/electroflow/domain";
import { estadoCotizacionAccion, type Estado } from "@/app/panel/acciones";
import { Aviso, Boton, campoBase } from "./ui";

const TEXTO: Partial<Record<CotizacionEstado, string>> = {
  "En negociación": "En negociación",
  Aceptada: "Aceptada",
  Vencida: "Marcar vencida",
};

/**
 * Pasos permitidos para la versión vigente. Enviar ofrece agendar el seguimiento
 * sugerido; rechazar pide el motivo. Lo que pasa con la solicitud lo explica el texto.
 */
export function AccionesCotizacion({
  id,
  estado,
  pasos,
  diasSeguimiento,
  vencioSugerido,
}: {
  id: string;
  estado: CotizacionEstado;
  pasos: readonly CotizacionEstado[];
  diasSeguimiento: number;
  vencioSugerido: boolean;
}) {
  const [res, accion, enviando] = useAccion(estadoCotizacionAccion, null);
  const [abierto, setAbierto] = useState<"Enviada" | "Rechazada" | null>(null);
  const [visto, setVisto] = useState<Estado>(null);
  if (res !== visto) {
    setVisto(res);
    if (!res?.error) setAbierto(null);
  }
  if (!pasos.length) return <p className="text-sm text-ink/65">Estado final: esta versión ya no cambia.</p>;

  return (
    <div className="grid gap-3">
      {res?.error && <Aviso tono="error">{res.error}</Aviso>}
      {vencioSugerido && <Aviso tono="alerta">Pasó su fecha de validez. Si el cliente no respondió, márcala como vencida; después puedes renovarla.</Aviso>}
      {abierto === "Enviada" ? (
        <form action={accion} className="grid gap-3 rounded-xl border border-line bg-paper p-3">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="estado" value="Enviada" />
          <p className="text-sm">
            {estado === "Vencida" ? "La validez vuelve a contar desde hoy." : "Ya no se podrá editar: los cambios crearán una versión nueva."} Si la solicitud estaba abierta, pasa a{" "}
            <strong>Cotizada</strong>.
          </p>
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
            <input type="checkbox" name="seguimiento" defaultChecked className="size-5 accent-[var(--color-wasi-deep)]" />
            Recordarme contactar al cliente en {diasSeguimiento} días
          </label>
          <div className="flex flex-wrap gap-2">
            <Boton variante="primario" chico disabled={enviando}>
              {estado === "Vencida" ? "Renovar y marcar enviada" : "Marcar como enviada"}
            </Boton>
            <Boton type="button" variante="suave" chico onClick={() => setAbierto(null)}>
              Cancelar
            </Boton>
          </div>
        </form>
      ) : abierto === "Rechazada" ? (
        <form action={accion} className="grid gap-3 rounded-xl border border-line bg-paper p-3">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="estado" value="Rechazada" />
          <label className="grid gap-1.5 text-sm font-semibold">
            Motivo del rechazo
            <select name="motivo" required defaultValue="" className={campoBase}>
              <option value="" disabled>
                Elige un motivo
              </option>
              {MOTIVOS_RECHAZO.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            <Boton variante="primario" chico disabled={enviando}>
              Confirmar rechazo
            </Boton>
            <Boton type="button" variante="suave" chico onClick={() => setAbierto(null)}>
              Cancelar
            </Boton>
          </div>
        </form>
      ) : (
        <form action={accion} className="flex flex-wrap gap-2">
          <input type="hidden" name="id" value={id} />
          {pasos.map((p) =>
            p === "Enviada" ? (
              <Boton key={p} type="button" variante="primario" chico onClick={() => setAbierto("Enviada")}>
                {estado === "Vencida" ? "Renovar" : "Marcar como enviada"}
              </Boton>
            ) : p === "Rechazada" ? (
              <Boton key={p} type="button" chico onClick={() => setAbierto("Rechazada")}>
                Rechazada
              </Boton>
            ) : (
              <Boton key={p} name="estado" value={p} chico variante={p === "Aceptada" ? "primario" : "normal"} disabled={enviando}>
                {TEXTO[p] ?? p}
              </Boton>
            ),
          )}
        </form>
      )}
      {pasos.includes("Aceptada") && <p className="text-[0.8rem] text-ink/70">Al aceptarla, la solicitud pasa a Ganada.</p>}
    </div>
  );
}
