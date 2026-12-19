"use client";

import { useAccion } from "./useAccion";

import { useState } from "react";
import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { MEDIOS, SEGUIMIENTO_MOTIVOS, seguimientoAbierto, type Seguimiento } from "@/lib/electroflow/domain";
import { crearSeguimientoAccion, resolverSeguimientoAccion, type Estado } from "@/app/panel/acciones";
import { fDia, fDiaRelativo } from "@/lib/electroflow/formato";
import { Aviso, Boton, Campo, ChipEstado, Codigo, campoBase } from "./ui";
import { cn } from "@/lib/cn";

/** Formulario plegable "Agendar seguimiento" para un cliente, una solicitud o una cotización. */
export function NuevoSeguimiento({ sobre, hoy, motivo, abierto = false }: { sobre: string; hoy: string; motivo?: string; abierto?: boolean }) {
  const [res, accion, guardando] = useAccion(crearSeguimientoAccion, null);
  const [visto, setVisto] = useState<Estado>(null);
  const [open, setOpen] = useState(abierto);
  const [n, setN] = useState(0);
  if (res !== visto) {
    setVisto(res);
    if (res && !res.error) {
      setOpen(false);
      setN((x) => x + 1); // limpia el formulario
    }
  }
  const e = res?.errores ?? {};
  if (!open)
    return (
      <div className="grid gap-2">
        {res && !res.error && <Aviso tono="ok">Seguimiento agendado.</Aviso>}
        <Boton type="button" chico onClick={() => setOpen(true)} className="justify-self-start">
          <CalendarPlus className="size-4" aria-hidden /> Agendar seguimiento
        </Boton>
      </div>
    );
  return (
    <form key={n} action={accion} className="grid gap-3 rounded-xl border border-line bg-paper p-3" noValidate>
      <input type="hidden" name="sobre" value={sobre} />
      {res?.error && <Aviso tono="error">{res.error}</Aviso>}
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo etiqueta="Fecha" error={e.fecha}>
          <input type="date" name="fecha" min={hoy} defaultValue={res?.valores?.fecha || hoy} required aria-invalid={!!e.fecha} className={campoBase} />
        </Campo>
        <Campo etiqueta="Medio" error={e.medio}>
          <select name="medio" defaultValue={res?.valores?.medio ?? "WhatsApp"} className={campoBase}>
            {MEDIOS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Campo>
      </div>
      <Campo etiqueta="Motivo" error={e.motivo}>
        <select name="motivo" defaultValue={res?.valores?.motivo ?? motivo ?? (sobre.startsWith("COT-") ? "Confirmar cotización" : "Pedir datos faltantes")} required aria-invalid={!!e.motivo} className={campoBase}>
          <option value="" disabled>
            Elige un motivo
          </option>
          {SEGUIMIENTO_MOTIVOS.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </Campo>
      <Campo etiqueta="Nota" opcional>
        <input name="detalle" maxLength={300} defaultValue={res?.valores?.detalle} className={campoBase} />
      </Campo>
      <div className="flex flex-wrap gap-2">
        <Boton variante="primario" chico disabled={guardando}>
          Agendar
        </Boton>
        <Boton type="button" variante="suave" chico onClick={() => setOpen(false)}>
          Cancelar
        </Boton>
      </div>
    </form>
  );
}

/** Un seguimiento con sus acciones: Hecho (pide el resultado), Posponer (pide fecha), Cancelar. */
export function FilaSeguimiento({
  s,
  hoy,
  cliente,
  mostrarSobre = true,
}: {
  s: Seguimiento;
  hoy: string;
  cliente?: { nombre: string; telefono: string };
  mostrarSobre?: boolean;
}) {
  const [res, accion, guardando] = useAccion(resolverSeguimientoAccion, null);
  const [modo, setModo] = useState<"Hecho" | "Pospuesto" | null>(null);
  const [visto, setVisto] = useState<Estado>(null);
  if (res !== visto) {
    setVisto(res);
    if (res && !res.error) setModo(null);
  }
  const abierto = seguimientoAbierto(s);
  const vencido = abierto && s.fecha < hoy;
  const enlace = s.sobre.startsWith("COT-") ? `/panel/cotizaciones/${s.sobre}` : s.sobre.startsWith("WASI-") ? `/panel/solicitudes/${s.sobre}` : `/panel/clientes/${s.sobre}`;
  return (
    <li className="@container grid content-start gap-3 py-4">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="min-w-0 flex-[1_1_12rem] [overflow-wrap:anywhere]">
          <p className="font-semibold">
            {cliente?.nombre ?? s.sobre}
            <span className="block text-sm font-medium text-casa">{s.motivo}</span>
          </p>
          {s.detalle && <p className="mt-1 text-sm text-ink/75">{s.detalle}</p>}
          <p className="mt-2 flex flex-wrap items-center gap-x-2 text-[0.8rem] text-ink/75">
            <span className={cn(vencido && "font-semibold text-[#b42318]")}>
              {abierto ? `${fDiaRelativo(s.fecha, hoy)}${vencido ? " (vencido)" : ""}` : fDia(s.fecha)}
            </span>
            <span>· {s.medio}</span>
            {s.origen === "Sugerido" && <span>· sugerido</span>}
            {mostrarSobre && (
              <Link href={enlace} className="inline-flex min-h-11 items-center underline-offset-2 hover:underline">
                · <Codigo>{s.sobre}</Codigo>
              </Link>
            )}
          </p>
        </div>
        <ChipEstado estado={s.estado} />
      </div>
      {s.resultado && <p className="rounded-lg bg-paper px-3 py-2 text-sm">{s.resultado}</p>}
      {res?.error && <Aviso tono="error">{res.error}</Aviso>}
      {abierto &&
        (modo ? (
          <form action={accion} className="grid gap-2 rounded-xl border border-line bg-paper p-3">
            <input type="hidden" name="id" value={s.id} />
            <input type="hidden" name="accion" value={modo} />
            {modo === "Hecho" ? (
              <Campo etiqueta="¿Qué respondió el cliente?" error={res?.errores?.resultado}>
                <textarea name="resultado" defaultValue={res?.valores?.resultado} rows={2} maxLength={500} required className={campoBase} />
              </Campo>
            ) : (
              <Campo etiqueta="Nueva fecha" error={res?.errores?.fecha}>
                <input type="date" name="fecha" min={hoy} defaultValue={res?.valores?.fecha} required className={cn(campoBase, "max-w-52")} />
              </Campo>
            )}
            <div className="flex flex-wrap gap-2">
              <Boton variante="primario" chico disabled={guardando}>
                Guardar
              </Boton>
              <Boton type="button" variante="suave" chico onClick={() => setModo(null)}>
                Cancelar
              </Boton>
            </div>
          </form>
        ) : (
          <form action={accion} className="flex flex-wrap gap-2">
            <input type="hidden" name="id" value={s.id} />
            <Boton type="button" variante="primario" chico onClick={() => setModo("Hecho")}>
              Hecho
            </Boton>
            <Boton type="button" chico onClick={() => setModo("Pospuesto")}>
              Posponer
            </Boton>
            {cliente?.telefono && (
              <a
                href={`https://wa.me/${cliente.telefono}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center rounded-xl bg-ef-ok-bg px-3 text-sm font-semibold text-ef-ok hover:brightness-105"
              >
                WhatsApp
              </a>
            )}
            <Boton className="@lg:ml-auto" name="accion" value="Cancelado" variante="suave" chico disabled={guardando}>
              Cancelar seguimiento
            </Boton>
          </form>
        ))}
    </li>
  );
}
