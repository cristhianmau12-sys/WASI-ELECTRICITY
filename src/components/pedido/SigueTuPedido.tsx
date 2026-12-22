"use client";

import { useEffect, useId, useState } from "react";
import { CalendarCheck, Check, CircleAlert, Search, Wrench } from "lucide-react";
import { destinoWhatsApp, waLink } from "@/lib/whatsapp";
import { fDia } from "@/lib/electroflow/formato";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import type { RespuestaPedido } from "@/lib/electroflow/server";
import type { PedidoPublico } from "@/lib/electroflow/domain";

/** Mismos pasos que PASOS_PUBLICOS en domain.ts (copiados para no cargar el dominio en el navegador). */
const PASOS = ["Recibido", "En revisión", "Cotización enviada", "Aceptado"] as const;
const VISTA_PREVIA = process.env.NEXT_PUBLIC_VISTA_PREVIA === "1";

/** Solo para la vista previa estática, que no tiene servidor: un pedido de ejemplo. */
const EJEMPLO: PedidoPublico = {
  codigo: "WASI-R2C8F",
  tipo: "Energía solar",
  recibido: "2026-12-04",
  paso: "Cotización enviada",
  cerrado: false,
  visita: false,
  cotizacion: { id: "COT-2026-004", version: 2, estado: "Enviada", venceEl: "2026-12-26" },
  trabajo: null,
};

type Estado =
  | { tipo: "inicio" }
  | { tipo: "buscando" }
  | { tipo: "listo"; pedido: PedidoPublico; ejemplo?: boolean }
  | { tipo: "error"; mensaje: string };

const normalizar = (v: string) => v.toUpperCase().replace(/\s+/g, "");

export function SigueTuPedido() {
  const id = useId();
  const [codigo, setCodigo] = useState("");
  const [digitos, setDigitos] = useState("");
  const [errores, setErrores] = useState<{ codigo?: string; digitos?: string }>({});
  const [estado, setEstado] = useState<Estado>({ tipo: "inicio" });

  // Enlace directo /pedido?c=WASI-XXXXX (por ejemplo, desde el aviso al enviar la solicitud).
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("c");
    if (c) setCodigo(normalizar(c).slice(0, 12));
  }, []);

  async function consultar(e: React.FormEvent) {
    e.preventDefault();
    const c = normalizar(codigo).replace(/^WASI(?!-)/, "WASI-");
    const d = digitos.replace(/\D/g, "");
    const errs: typeof errores = {};
    if (!/^WASI-[A-Z0-9]{5}$/.test(c)) errs.codigo = "Escribe el código completo, por ejemplo WASI-7KQ2M.";
    if (d.length !== 4) errs.digitos = "Escribe solo los últimos 4 números de tu teléfono.";
    setErrores(errs);
    if (Object.keys(errs).length) return;
    setCodigo(c);

    if (VISTA_PREVIA) {
      setEstado({ tipo: "listo", pedido: { ...EJEMPLO, codigo: c }, ejemplo: true });
      return;
    }
    setEstado({ tipo: "buscando" });
    try {
      const r = await fetch("/api/pedido", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo: c, digitos: d }),
      });
      const datos = (await r.json()) as RespuestaPedido;
      if (datos.ok) return setEstado({ tipo: "listo", pedido: datos.pedido });
      setEstado({
        tipo: "error",
        mensaje:
          datos.motivo === "espera"
            ? `Hiciste varias consultas seguidas. Vuelve a intentar en ${datos.minutos ?? 15} minutos o escríbenos por WhatsApp.`
            : datos.motivo === "sin-servicio"
              ? "La consulta no está disponible en este momento. Escríbenos por WhatsApp con tu código y te contamos cómo va."
              : "No encontramos una solicitud con ese código y esos números. Revisa el código, o escríbenos por WhatsApp si no dejaste tu teléfono al consultar.",
      });
    } catch {
      setEstado({ tipo: "error", mensaje: "No pudimos conectarnos. Revisa tu conexión e intenta de nuevo." });
    }
  }

  const campo = "mt-2 w-full rounded-xl border bg-white px-4 py-3.5 text-base outline-none transition focus:border-wasi";
  const ayuda = destinoWhatsApp(waLink(`Hola WASI Electricidad, quisiera saber cómo va mi solicitud${/^WASI-/.test(codigo) ? ` ${codigo}` : ""}.`));

  return (
    <div className="space-y-6">
      <form noValidate onSubmit={consultar} className="space-y-5 rounded-[2rem] bg-white p-6 shadow-rest sm:p-10">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-c`} className="font-medium">
              Código de tu solicitud
            </label>
            <input
              id={`${id}-c`}
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              placeholder="WASI-XXXXX"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={12}
              aria-invalid={!!errores.codigo}
              aria-describedby={errores.codigo ? `${id}-ce` : undefined}
              className={`${campo} font-mono uppercase ${errores.codigo ? "border-red-500" : "border-ink/15"}`}
            />
            {errores.codigo && (
              <p id={`${id}-ce`} className="mt-1.5 text-sm text-red-600">
                {errores.codigo}
              </p>
            )}
          </div>
          <div>
            <label htmlFor={`${id}-d`} className="font-medium">
              Últimos 4 dígitos del teléfono
            </label>
            <input
              id={`${id}-d`}
              value={digitos}
              onChange={(e) => setDigitos(e.target.value.replace(/\D/g, "").slice(0, 4))}
              inputMode="numeric"
              autoComplete="off"
              placeholder="0000"
              maxLength={4}
              aria-invalid={!!errores.digitos}
              aria-describedby={errores.digitos ? `${id}-de` : undefined}
              className={`${campo} font-mono tracking-[0.3em] ${errores.digitos ? "border-red-500" : "border-ink/15"}`}
            />
            {errores.digitos && (
              <p id={`${id}-de`} className="mt-1.5 text-sm text-red-600">
                {errores.digitos}
              </p>
            )}
          </div>
        </div>
        <button
          type="submit"
          disabled={estado.tipo === "buscando"}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-wasi-deep px-6 font-semibold text-white shadow-cta transition hover:bg-wasi-deeper disabled:opacity-60 sm:w-auto"
        >
          <Search className="size-4" aria-hidden />
          {estado.tipo === "buscando" ? "Consultando…" : "Ver el avance"}
        </button>
        <p className="text-sm text-ink/65">
          El código aparece al inicio del mensaje que nos enviaste por WhatsApp. Solo mostramos el avance: ningún dato personal ni precios.
        </p>
      </form>

      <div aria-live="polite">
        {estado.tipo === "error" && (
          <div className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900">
            <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
            <p>{estado.mensaje}</p>
          </div>
        )}
        {estado.tipo === "listo" && <Avance pedido={estado.pedido} ejemplo={estado.ejemplo} />}
      </div>

      <a
        href={ayuda}
        target="_blank"
        rel="noopener noreferrer"
        data-lead="off"
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-whatsapp px-5 font-semibold text-ink"
      >
        <WhatsAppIcon className="size-5" />
        Preguntar por WhatsApp
      </a>
    </div>
  );
}

function Avance({ pedido, ejemplo }: { pedido: PedidoPublico; ejemplo?: boolean }) {
  const actual = PASOS.indexOf(pedido.paso);
  const cot = pedido.cotizacion;
  return (
    <section aria-label="Avance de tu solicitud" className="rounded-[2rem] bg-white p-6 shadow-rest sm:p-10">
      {ejemplo && (
        <p className="mb-5 rounded-xl bg-sun/25 px-4 py-2 text-sm font-medium text-ink">
          Ejemplo: en esta vista previa la consulta no está conectada al registro, así que mostramos un avance ficticio.
        </p>
      )}
      <p className="font-mono text-sm text-ink/65">{pedido.codigo}</p>
      <h2 className="mt-1 font-heading text-2xl font-bold">{pedido.tipo}</h2>
      <p className="mt-1 text-ink/70">Recibida el {fDia(pedido.recibido)}</p>

      {pedido.cerrado ? (
        <p className="mt-6 rounded-xl bg-ink/5 p-4">
          Esta solicitud está cerrada. Si todavía necesitas el producto o el servicio, escríbenos por WhatsApp y la retomamos.
        </p>
      ) : (
        <ol className="mt-8 grid gap-4 sm:grid-cols-4 sm:gap-2">
          {PASOS.map((p, i) => {
            const hecho = i <= actual;
            return (
              <li key={p} className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2" aria-current={i === actual ? "step" : undefined}>
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                    hecho ? "bg-casa text-white" : "border-2 border-ink/15 text-ink/65"
                  }`}
                >
                  {hecho ? <Check className="size-4" aria-hidden /> : i + 1}
                </span>
                <span className={hecho ? "font-semibold" : "text-ink/65"}>
                  {p}
                  <span className="sr-only">{hecho ? " (hecho)" : " (pendiente)"}</span>
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {pedido.visita && !pedido.cerrado && (
        <p className="mt-6 flex gap-2 rounded-xl bg-casa-tint p-4">
          <CalendarCheck className="mt-0.5 size-5 shrink-0 text-casa" aria-hidden />
          Tenemos una visita técnica agendada para tu solicitud. Te confirmamos el día por WhatsApp.
        </p>
      )}

      {cot && cot.estado !== "Por enviar" && !pedido.cerrado && (
        <div className="mt-6 rounded-xl border border-ink/10 p-4">
          <p className="font-semibold">
            Cotización {cot.id}
            {cot.version > 1 ? ` (versión ${cot.version})` : ""}: {cot.estado.toLowerCase()}
          </p>
          <p className="mt-1 text-sm text-ink/70">
            {cot.estado === "Enviada" && cot.venceEl
              ? `Te la enviamos por WhatsApp. Es válida hasta el ${fDia(cot.venceEl)}.`
              : cot.estado === "Vencida"
                ? "Pasó su fecha de validez. Escríbenos y la actualizamos con precios vigentes."
                : cot.estado === "Aceptada"
                  ? "Gracias por confirmar. Te avisamos por WhatsApp los siguientes pasos."
                  : "Si quieres revisarla de nuevo, escríbenos por WhatsApp."}
          </p>
        </div>
      )}
      {pedido.trabajo && !pedido.cerrado && (
        <div className="mt-4 flex gap-2 rounded-xl bg-casa-tint p-4">
          <Wrench className="mt-0.5 size-5 shrink-0 text-casa" aria-hidden />
          <p>
            {pedido.trabajo.estado === "Terminado"
              ? "El trabajo está terminado. Si algo no quedó bien, escríbenos."
              : pedido.trabajo.estado === "En curso"
                ? "Estamos trabajando en tu pedido."
                : pedido.trabajo.estado === "Programado" && pedido.trabajo.fecha
                  ? `El trabajo está programado para el ${fDia(pedido.trabajo.fecha)}. Si necesitas cambiar el día, escríbenos.`
                  : "Estamos por programar el trabajo. Te confirmamos el día por WhatsApp."}
          </p>
        </div>
      )}
    </section>
  );
}
