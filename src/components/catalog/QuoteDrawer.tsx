"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Minus, Plus, Trash2, X, ClipboardList } from "lucide-react";
import Link from "next/link";
import { useQuote } from "./QuoteProvider";
import { quoteListMessage } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { ShareList } from "./ShareList";
import { ResponsePromise } from "@/components/ui/ResponsePromise";
import { useLeadGate } from "@/components/leads/LeadGate";
import { loadProfile } from "@/lib/leads/profile";
import { useDialog } from "@/lib/useDialog";

export function QuoteDrawer() {
  const { items, open, setOpen, setQty, remove, clear, addCustom, delivery, setDelivery } = useQuote();
  const [extra, setExtra] = useState("");
  const [note, setNote] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const close = useCallback(() => setOpen(false), [setOpen]);
  const { openLead } = useLeadGate();
  // Si ya dejó su comunidad en un pedido anterior, no se la volvemos a preguntar.
  useEffect(() => {
    const comunidad = open && delivery.mode === "envio" && !delivery.place ? loadProfile()?.community : "";
    if (comunidad) setDelivery({ mode: "envio", place: comunidad });
    // Solo al abrir o al elegir envío: después el cliente puede borrar o cambiar el lugar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, delivery.mode]);
  const enviar = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const texto = new URL(e.currentTarget.href).searchParams.get("text") ?? "";
    openLead(texto, { kind: "pedido", prefill: { community: delivery.mode === "envio" ? delivery.place.trim() : "" }, onSent: close });
  };
  useDialog(open, panelRef, close, closeRef);

  return (
    <div
      className={`fixed inset-0 z-[70] transition-[visibility] ${open ? "visible" : "invisible delay-500"}`}
      aria-hidden={!open}
    >
      <div
        className={`absolute inset-0 bg-ink/60 backdrop-blur-sm transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={() => setOpen(false)}
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Lista de cotización"
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper shadow-2xl transition-transform duration-500 ease-[var(--ease-out-expo)] ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <header className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-wasi">Sin pagos, sin compromiso</p>
            <h2 className="font-wide text-xl font-extrabold">Tu lista de pedido</h2>
          </div>
          <button
            ref={closeRef}
            onClick={() => setOpen(false)}
            className="grid size-11 place-items-center rounded-full hover:bg-ink/5"
            aria-label="Cerrar lista"
          >
            <X className="size-5" />
          </button>
        </header>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            addCustom(extra);
            setExtra("");
          }}
          className="flex gap-2 border-b border-ink/10 px-6 py-4"
        >
          <label htmlFor="quote-extra" className="sr-only">
            Agregar otro producto
          </label>
          <input
            id="quote-extra"
            value={extra}
            onChange={(e) => setExtra(e.target.value)}
            placeholder="¿Algo más? Ej.: 20 m de cable 12, breaker 20 A"
            className="min-w-0 flex-1 rounded-full border border-ink/15 bg-white px-4 py-2.5 text-base outline-none focus:border-wasi"
          />
          <button type="submit" disabled={!extra.trim()} className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-white transition hover:bg-wasi-deep disabled:opacity-30" aria-label="Agregar a la lista">
            <Plus className="size-5" />
          </button>
        </form>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <ClipboardList className="size-12 text-ink/25" />
            <p className="text-ink/70">
              Agrega productos del catálogo, o escribe arriba lo que necesites, y envíanos la lista completa por WhatsApp en un solo mensaje.
            </p>
            <Link
              href="/catalogo"
              onClick={() => setOpen(false)}
              className="rounded-full bg-ink px-6 py-3 font-semibold text-white hover:bg-wasi-deep"
            >
              Ver catálogo
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6">
              {items.map((i) => (
                <li key={i.slug} className="flex items-center gap-3 py-4">
                  <p className="flex-1 font-medium leading-snug">{i.name.replace(/ (?=W$)/, "\u00a0")}</p>
                  <div className="flex items-center rounded-full border border-ink/15">
                    <button
                      onClick={() => setQty(i.slug, i.qty - 1)}
                      className="grid size-10 place-items-center"
                      aria-label={`Quitar una unidad de ${i.name}`}
                    >
                      <Minus className="size-4" />
                    </button>
                    <span className="w-6 text-center font-mono text-sm" aria-live="polite">
                      {i.qty}
                    </span>
                    <button
                      onClick={() => setQty(i.slug, i.qty + 1)}
                      className="grid size-10 place-items-center"
                      aria-label={`Agregar una unidad de ${i.name}`}
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                  <button
                    onClick={() => remove(i.slug)}
                    className="grid size-10 place-items-center rounded-full text-ink/65 hover:bg-ink/5 hover:text-wasi-deep"
                    aria-label={`Eliminar ${i.name}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
            <footer className="space-y-3 border-t border-ink/10 p-6">
              <fieldset>
                <legend className="text-sm font-medium">¿Cómo lo recibes?</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {([
                    ["retiro", "Retiro en el local"],
                    ["envio", "Envío a mi comunidad"],
                  ] as const).map(([v, l]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setDelivery({ ...delivery, mode: v })}
                      aria-pressed={delivery.mode === v}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${delivery.mode === v ? "border-ink bg-ink text-white" : "border-ink/15 bg-white"}`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                {delivery.mode === "envio" && (
                  <input
                    value={delivery.place}
                    onChange={(e) => setDelivery({ ...delivery, place: e.target.value })}
                    placeholder="Comunidad o sector"
                    aria-label="Comunidad o sector para el envío"
                    className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-base outline-none focus:border-wasi"
                  />
                )}
                <p className="mt-1.5 text-xs text-ink/65">
                  {delivery.mode === "retiro"
                    ? "Te confirmamos por WhatsApp cuándo puedes pasar a retirarlo."
                    : "Te confirmamos por WhatsApp si llegamos a tu sector y en qué condiciones."}
                </p>
              </fieldset>
              <label className="block text-sm font-medium" htmlFor="quote-note">
                Detalles adicionales (opcional)
              </label>
              <textarea
                id="quote-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={1}
                placeholder="Ej.: potencia, cantidad de metros, para qué lo necesitas"
                className="w-full resize-none rounded-xl border border-ink/15 bg-white px-4 py-3 text-base outline-none focus:border-wasi"
              />
              <a
                href={quoteListMessage(items, note.trim() || undefined, delivery)}
                data-lead="off"
                onClick={enviar}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-4 font-semibold text-ink transition hover:brightness-105"
              >
                <WhatsAppIcon className="size-5" />
                Enviar lista por WhatsApp
              </a>
              <ShareList />
              <ResponsePromise className="justify-center text-xs" />
              <button onClick={clear} className="w-full py-2 text-sm text-ink/60 hover:text-ink">
                Vaciar lista
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
