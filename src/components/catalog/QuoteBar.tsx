"use client";

import { useEffect, useState } from "react";
import { Check, ClipboardList } from "lucide-react";
import { useQuote } from "./QuoteProvider";
import { cn } from "@/lib/cn";

/** Barra flotante "Mi lista": aparece al agregar algo y avisa qué se agregó. */
export function QuoteBar() {
  const { count, setOpen, open, lastAdded } = useQuote();
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    if (!lastAdded) return;
    setFlash(lastAdded.name);
    const t = window.setTimeout(() => setFlash(null), 2200);
    return () => window.clearTimeout(t);
  }, [lastAdded]);

  const show = count > 0 && !open;
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      // Oculta (lista vacía o panel abierto): fuera del orden de tabulación y de los lectores de pantalla.
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      aria-label={`Mi lista de pedido, ${count} ${count === 1 ? "producto" : "productos"}`}
      className={cn(
        "fixed bottom-5 left-5 right-24 z-[60] flex max-w-sm items-center gap-3 rounded-full bg-ink py-2 pl-2 pr-5 text-left text-white shadow-[0_18px_40px_-12px_rgba(10,12,15,0.6)] ring-1 ring-white/10 transition-all duration-500 ease-[var(--ease-out-expo)] sm:bottom-7 sm:left-7 sm:right-auto",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-8 opacity-0",
      )}
    >
      <span className={cn("relative grid size-10 shrink-0 place-items-center rounded-full transition-colors", flash ? "bg-whatsapp text-ink" : "bg-wasi")}>
        {flash ? <Check className="size-5" /> : <ClipboardList className="size-5" />}
        {!flash && (
          <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-white px-1 font-mono text-[0.65rem] font-bold text-ink">
            {count}
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{flash ? `Agregado: ${flash}` : "Mi lista de pedido"}</span>
        <span className="block text-xs text-white/60">
          {count} {count === 1 ? "producto" : "productos"} · enviar por WhatsApp
        </span>
      </span>
    </button>
  );
}
