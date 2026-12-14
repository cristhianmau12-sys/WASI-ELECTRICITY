"use client";

import { useRef } from "react";
import { ClipboardList } from "lucide-react";
import { useQuote } from "./QuoteProvider";
import { useDialog } from "@/lib/useDialog";

/** Aviso cuando alguien abre un enlace con una lista compartida. */
export function SharedListPrompt() {
  const { shared, acceptShared, dismissShared } = useQuote();
  const ref = useRef<HTMLDivElement>(null);
  const acceptRef = useRef<HTMLButtonElement>(null);
  useDialog(!!shared, ref, dismissShared, acceptRef);
  if (!shared) return null;
  const total = shared.reduce((n, i) => n + i.qty, 0);
  return (
    <div className="fixed inset-0 z-[80] grid place-items-end bg-ink/50 p-4 backdrop-blur-sm sm:place-items-center" role="dialog" aria-modal="true" aria-label="Lista compartida" ref={ref}>
      <div className="w-full max-w-md animate-[fadeUp_0.5s_ease-out_both] overflow-hidden rounded-3xl bg-paper shadow-2xl">
        <div className="bg-ink p-6 text-white">
          <span className="grid size-12 place-items-center rounded-2xl bg-wasi">
            <ClipboardList className="size-6" />
          </span>
          <p className="mt-4 font-wide text-2xl font-extrabold leading-tight">Te compartieron una lista</p>
          <p className="text-sm text-white/60">
            {shared.length} {shared.length === 1 ? "producto" : "productos"} · {total} unidades
          </p>
        </div>
        <ul className="max-h-56 divide-y divide-ink/10 overflow-y-auto px-6" data-lenis-prevent>
          {shared.map((i, n) => (
            <li key={`${i.slug}-${n}`} className="flex justify-between gap-3 py-3 text-sm">
              <span>{i.name}</span>
              <span className="font-mono text-ink/60">x{i.qty}</span>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 gap-2 border-t border-ink/10 p-5">
          <button type="button" onClick={dismissShared} className="min-h-12 rounded-full border border-ink/15 font-semibold">
            Ahora no
          </button>
          <button type="button" ref={acceptRef} onClick={acceptShared} className="min-h-12 rounded-full bg-wasi-deep font-semibold text-white hover:bg-wasi-deeper">
            Agregar a mi lista
          </button>
        </div>
      </div>
    </div>
  );
}
