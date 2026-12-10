"use client";

import { useEffect, useRef, useState } from "react";
import { Minus, Plus, Trash2, X, ClipboardList } from "lucide-react";
import Link from "next/link";
import { useQuote } from "./QuoteProvider";
import { quoteListMessage } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

export function QuoteDrawer() {
  const { items, open, setOpen, setQty, remove, clear } = useQuote();
  const [note, setNote] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open, setOpen]);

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
        role="dialog"
        aria-modal="true"
        aria-label="Lista de cotización"
        data-lenis-prevent
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper shadow-2xl transition-transform duration-500 ease-[var(--ease-out-expo)] ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <header className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-wasi">Sin pagos, sin compromiso</p>
            <h2 className="font-wide text-xl font-extrabold">Tu lista de cotización</h2>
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

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <ClipboardList className="size-12 text-ink/25" />
            <p className="text-ink/70">
              Agrega productos del catálogo y envíanos la lista completa por WhatsApp en un solo mensaje.
            </p>
            <Link
              href="/catalogo"
              onClick={() => setOpen(false)}
              className="rounded-full bg-ink px-6 py-3 font-semibold text-white hover:bg-wasi"
            >
              Ver catálogo
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6">
              {items.map((i) => (
                <li key={i.slug} className="flex items-center gap-3 py-4">
                  <p className="flex-1 font-medium leading-snug">{i.name}</p>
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
                    className="grid size-10 place-items-center rounded-full text-ink/50 hover:bg-ink/5 hover:text-wasi-deep"
                    aria-label={`Eliminar ${i.name}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
            <footer className="space-y-3 border-t border-ink/10 p-6">
              <label className="block text-sm font-medium" htmlFor="quote-note">
                Detalles adicionales (opcional)
              </label>
              <textarea
                id="quote-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                placeholder="Ej.: potencia, cantidad de metros, para qué lo necesitas"
                className="w-full resize-none rounded-xl border border-ink/15 bg-white px-4 py-3 text-base outline-none focus:border-wasi"
              />
              <a
                href={quoteListMessage(items, note.trim() || undefined)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-4 font-semibold text-ink transition hover:brightness-105"
              >
                <WhatsAppIcon className="size-5" />
                Enviar lista por WhatsApp
              </a>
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
