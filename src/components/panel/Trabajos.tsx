"use client";

import { useAccion } from "./useAccion";

import { useState } from "react";
import { crearTrabajoAccion, editarTrabajoAccion, estadoTrabajoAccion, type Estado } from "@/app/panel/acciones";
import { DIAS_POSTVENTA, type Trabajo, type TrabajoEstado } from "@/lib/electroflow/domain";
import { Aviso, Boton, Campo, campoBase } from "./ui";

type Datos = Pick<Trabajo, "descripcion" | "lugar" | "fecha" | "responsable" | "notas">;

/**
 * Alta o edición de un trabajo. El panel no genera listas técnicas ni procedimientos:
 * las notas son lo que el dueño quiera anotar.
 */
export function FormTrabajo({
  cotizacion,
  id,
  inicial,
  hoy,
  estado,
  alGuardar,
}: {
  cotizacion?: string;
  id?: string;
  inicial: Datos;
  hoy: string;
  estado?: TrabajoEstado;
  alGuardar?: () => void;
}) {
  const [res, accion, guardando] = useAccion(id ? editarTrabajoAccion : crearTrabajoAccion, null);
  const [visto, setVisto] = useState<Estado>(null);
  if (res !== visto) {
    setVisto(res);
    if (res && !res.error) alGuardar?.();
  }
  const e = res?.errores ?? {};
  const v = { ...inicial, ...(res?.error ? res.valores : {}) };
  const necesitaFecha = !!estado && estado !== "Pendiente";
  return (
    <form action={accion} className="grid gap-4" noValidate>
      {cotizacion && <input type="hidden" name="cotizacion" value={cotizacion} />}
      {id && <input type="hidden" name="id" value={id} />}
      {res?.error && <Aviso tono="error">{res.error}</Aviso>}
      <Campo etiqueta="Qué se hace" error={e.descripcion}>
        <input name="descripcion" defaultValue={v.descripcion} maxLength={300} required aria-invalid={!!e.descripcion} className={campoBase} />
      </Campo>
      <Campo etiqueta="Dónde" error={e.lugar} ayuda="Comunidad, sector o una referencia para llegar.">
        <input name="lugar" defaultValue={v.lugar} maxLength={200} required aria-invalid={!!e.lugar} className={campoBase} />
      </Campo>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo
          etiqueta="Día"
          opcional={!necesitaFecha}
          error={e.fecha}
          ayuda={id ? undefined : "Con fecha queda programado; sin fecha, pendiente."}
        >
          <input type="date" name="fecha" min={v.fecha && v.fecha < hoy ? v.fecha : hoy} defaultValue={v.fecha} aria-invalid={!!e.fecha} className={campoBase} />
        </Campo>
        <Campo etiqueta="Responsable" opcional>
          <input name="responsable" defaultValue={v.responsable} maxLength={80} className={campoBase} />
        </Campo>
      </div>
      <Campo etiqueta="Notas" opcional>
        <textarea name="notas" rows={3} defaultValue={v.notas} maxLength={2000} className={campoBase} />
      </Campo>
      <div>
        <Boton variante="primario" disabled={guardando}>
          {guardando ? "Guardando…" : id ? "Guardar cambios" : "Crear trabajo"}
        </Boton>
      </div>
    </form>
  );
}

/** Edición plegable en el detalle del trabajo. */
export function EditarTrabajo(props: { id: string; inicial: Datos; hoy: string; estado: TrabajoEstado }) {
  const [abierto, setAbierto] = useState(false);
  const [guardado, setGuardado] = useState(false);
  if (!abierto)
    return (
      <div className="grid gap-2">
        {guardado && <Aviso tono="ok">Cambios guardados.</Aviso>}
        <Boton type="button" chico className="justify-self-start" onClick={() => setAbierto(true)}>
          Editar datos
        </Boton>
      </div>
    );
  return (
    <div className="grid gap-3">
      <FormTrabajo
        {...props}
        alGuardar={() => {
          setAbierto(false);
          setGuardado(true);
        }}
      />
      <Boton type="button" variante="suave" chico className="justify-self-start" onClick={() => setAbierto(false)}>
        Cancelar
      </Boton>
    </div>
  );
}

const TEXTO: Record<TrabajoEstado, string> = {
  Pendiente: "Volver a pendiente",
  Programado: "Programar",
  "En curso": "Empezar",
  Terminado: "Terminar",
  Cancelado: "Cancelar trabajo",
};

/**
 * Pasos permitidos. Programar pide el día; terminar ofrece el seguimiento de postventa;
 * cancelar pide el motivo. Lo demás es un solo toque.
 */
export function AccionesTrabajo({ id, estado, pasos, fecha, hoy }: { id: string; estado: TrabajoEstado; pasos: readonly TrabajoEstado[]; fecha: string; hoy: string }) {
  const [res, accion, enviando] = useAccion(estadoTrabajoAccion, null);
  const [abierto, setAbierto] = useState<"Programado" | "Terminado" | "Cancelado" | null>(null);
  const [visto, setVisto] = useState<Estado>(null);
  if (res !== visto) {
    setVisto(res);
    if (!res?.error) setAbierto(null);
  }
  if (!pasos.length) return <p className="text-sm text-ink/65">Estado final: este trabajo ya no cambia.</p>;
  const e = res?.errores ?? {};
  const cerrar = (
    <Boton type="button" variante="suave" chico onClick={() => setAbierto(null)}>
      Volver
    </Boton>
  );

  return (
    <div className="grid gap-3">
      {res?.error && <Aviso tono="error">{res.error}</Aviso>}
      {abierto === "Programado" ? (
        <form action={accion} className="grid gap-3 rounded-xl border border-line bg-paper p-3" noValidate>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="estado" value="Programado" />
          <Campo etiqueta="Día del trabajo" error={e.fecha}>
            <input type="date" name="fecha" min={hoy} defaultValue={fecha && fecha >= hoy ? fecha : ""} required aria-invalid={!!e.fecha} className={`${campoBase} max-w-52`} />
          </Campo>
          <div className="flex flex-wrap gap-2">
            <Boton variante="primario" chico disabled={enviando}>
              {estado === "En curso" ? "Reprogramar" : "Programar"}
            </Boton>
            {cerrar}
          </div>
        </form>
      ) : abierto === "Terminado" ? (
        <form action={accion} className="grid gap-3 rounded-xl border border-line bg-paper p-3">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="estado" value="Terminado" />
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="postventa" defaultChecked className="mt-0.5 size-5 accent-[var(--color-wasi-deep)]" />
            <span>Agendar un seguimiento de postventa en {DIAS_POSTVENTA} días para preguntar si todo está bien.</span>
          </label>
          <div className="flex flex-wrap gap-2">
            <Boton variante="primario" chico disabled={enviando}>
              Marcar terminado
            </Boton>
            {cerrar}
          </div>
        </form>
      ) : abierto === "Cancelado" ? (
        <form action={accion} className="grid gap-3 rounded-xl border border-line bg-paper p-3" noValidate>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="estado" value="Cancelado" />
          <Campo etiqueta="Por qué se cancela" error={e.motivo}>
            <input name="motivo" defaultValue={res?.valores?.motivo} maxLength={300} required aria-invalid={!!e.motivo} className={campoBase} />
          </Campo>
          <div className="flex flex-wrap gap-2">
            <Boton variante="primario" chico disabled={enviando}>
              Confirmar cancelación
            </Boton>
            {cerrar}
          </div>
        </form>
      ) : (
        <form action={accion} className="flex flex-wrap gap-2">
          <input type="hidden" name="id" value={id} />
          {pasos.map((p) =>
            p === "Programado" || p === "Terminado" || p === "Cancelado" ? (
              <Boton key={p} type="button" chico variante={p === "Cancelado" ? "suave" : "primario"} onClick={() => setAbierto(p)}>
                {p === "Programado" && estado === "En curso" ? "Reprogramar" : TEXTO[p]}
              </Boton>
            ) : (
              <Boton key={p} name="estado" value={p} chico variante={p === "En curso" ? "primario" : "normal"} disabled={enviando}>
                {estado === "Cancelado" && p === "Pendiente" ? "Reabrir" : TEXTO[p]}
              </Boton>
            ),
          )}
        </form>
      )}
      {estado === "Programado" && pasos.includes("Pendiente") && !abierto && (
        <p className="text-[0.8rem] text-ink/70">Volver a pendiente le quita la fecha.</p>
      )}
    </div>
  );
}
