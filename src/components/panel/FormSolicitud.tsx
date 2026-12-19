"use client";

import { useAccion } from "./useAccion";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { telefonoPanel, CANALES, CLIENTE_TIPOS, SOLICITUD_TIPOS } from "@/lib/electroflow/domain";
import { clientePorTelefono, crearSolicitudAccion, type Estado } from "@/app/panel/acciones";
import { Aviso, Boton, Campo, campoBase } from "./ui";

type Existente = Awaited<ReturnType<typeof clientePorTelefono>>;

export function FormSolicitud({ inicial }: { inicial?: { canal?: string; tipo?: string; descripcion?: string } }) {
  const [estado, accion, enviando] = useAccion(crearSolicitudAccion, null);
  const [existente, setExistente] = useState<Existente>(null);

  const e = estado?.errores ?? {};
  const v: Record<string, string | undefined> = estado?.valores ?? inicial ?? {};

  const [tel, setTel] = useState(v.telefono ?? "");
  const numero = telefonoPanel(tel);
  const telefono = useRef<HTMLInputElement>(null);
  useEffect(() => { telefono.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (!numero) return;
    let activo = true;
    const timer = setTimeout(() => {
      clientePorTelefono(numero).then(c => { if (activo) setExistente(c); }).catch(() => {});
    }, 180);
    return () => { activo = false; clearTimeout(timer); };
  }, [numero]);

  return (
    <form action={accion} className="grid gap-4" noValidate>
      {estado?.error && <Aviso tono="error">{estado.error}</Aviso>}
      <fieldset className="grid gap-4 rounded-2xl border border-line bg-white p-4 shadow-rest sm:p-5">
        <legend className="px-1 font-wide text-lg font-bold">Cliente</legend>
        <Campo etiqueta="Teléfono" opcional error={e.telefono} ayuda="Celular 09… o fijo con código de área. También admite +593.">
          <input
            name="telefono"
            inputMode="tel"
            autoComplete="off"
            ref={telefono}
            value={tel}
            onChange={ev => {
              if (telefonoPanel(ev.target.value) !== numero) setExistente(null);
              setTel(ev.target.value);
            }}
            aria-invalid={!!e.telefono}
            className={campoBase}
          />
        </Campo>
        {existente && (
          <Aviso>
            Este teléfono ya es de <strong>{existente.nombre}</strong> ({existente.comunidad}). La solicitud se sumará a su ficha.{" "}
            <Link href={`/panel/clientes/${existente.id}`} className="underline">
              Ver ficha
            </Link>
          </Aviso>
        )}
        {!existente && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Nombre" error={e.nombre}>
                <input name="nombre" autoComplete="off" required maxLength={80} defaultValue={v.nombre} aria-invalid={!!e.nombre} className={campoBase} />
              </Campo>
              <Campo etiqueta="Comunidad o sector" error={e.comunidad}>
                <input name="comunidad" autoComplete="off" required maxLength={80} defaultValue={v.comunidad} aria-invalid={!!e.comunidad} className={campoBase} />
              </Campo>
            </div>
            <Campo etiqueta="Tipo de cliente">
              <select name="tipoCliente" defaultValue={v.tipoCliente ?? "Particular"} className={campoBase}>
                {CLIENTE_TIPOS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Campo>
          </>
        )}
      </fieldset>
      <fieldset className="grid gap-4 rounded-2xl border border-line bg-white p-4 shadow-rest sm:p-5">
        <legend className="px-1 font-wide text-lg font-bold">Solicitud</legend>
        <Campo etiqueta="Qué necesita" error={e.descripcion}>
          <textarea name="descripcion" rows={2} maxLength={2000} defaultValue={v.descripcion} aria-invalid={!!e.descripcion} className={campoBase} />
        </Campo>
        <div className="grid gap-4 sm:grid-cols-3">
          <Campo etiqueta="Tipo" error={e.tipo}>
            <select name="tipo" defaultValue={v.tipo ?? "Cotización"} className={campoBase}>
              {SOLICITUD_TIPOS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Llegó por" error={e.canal}>
            <select name="canal" defaultValue={v.canal ?? "Local"} className={campoBase}>
              {CANALES.filter((c) => c !== "Web").map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Prioridad">
            <select name="prioridad" defaultValue={v.prioridad ?? "Normal"} className={campoBase}>
              <option>Normal</option>
              <option>Urgente</option>
            </select>
          </Campo>
        </div>
        {!existente && (
          <>
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" name="consentimiento" defaultChecked={v.consentimiento === "on"} className="mt-0.5 size-5 shrink-0 accent-wasi-deep" aria-invalid={!!e.consentimiento} />
              <span>El cliente aceptó que registremos sus datos para atender esta solicitud.</span>
            </label>
            {e.consentimiento && <p className="-mt-2 text-[0.8rem] font-medium text-[#b42318]">{e.consentimiento}</p>}
          </>
        )}
      </fieldset>
      <div className="flex flex-wrap justify-end gap-2">
        <Link href="/panel/solicitudes" className="inline-flex min-h-11 items-center rounded-xl px-4 font-semibold text-casa hover:bg-casa-tint">
          Cancelar
        </Link>
        <Boton variante="primario" disabled={enviando}>
          {enviando ? "Guardando…" : "Registrar solicitud"}
        </Boton>
      </div>
    </form>
  );
}
