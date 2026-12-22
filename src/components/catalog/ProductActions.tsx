"use client";

import { useState } from "react";
import { Check, ClipboardList, FileText } from "lucide-react";
import { useQuote } from "./QuoteProvider";
import { productInquiry, quoteRequest } from "@/lib/whatsapp";
import type { Product } from "@/data/catalog";
import { cn } from "@/lib/cn";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

export function ProductActions({ slug: base, name: nombreBase, opciones }: { slug: string; name: string; opciones?: Product["opciones"] }) {
  const { add, setOpen } = useQuote();
  const [added, setAdded] = useState(false);
  const [watts, setWatts] = useState<number | null>(null);
  const name = opciones && watts ? `${opciones.nombre} ${watts} W` : nombreBase;
  const slug = watts ? `${base}-${watts}w` : base;
  return (
    <div className="space-y-3">
      {opciones && (
        <fieldset className="pb-2">
          <legend className="font-semibold">¿De qué potencia?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[...opciones.potencias, null].map((w) => (
              <button
                key={w ?? "no"}
                type="button"
                aria-pressed={watts === w}
                onClick={() => { setWatts(w); setAdded(false); }}
                className={cn("min-h-11 rounded-full border px-4 font-semibold transition-colors", watts === w ? "border-ink bg-ink text-white" : "border-ink/20 bg-white hover:border-ink")}
              >
                {w ? `${w} W` : "Otra o no sé"}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <a
          href={productInquiry(name)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-whatsapp px-6 font-semibold text-ink transition hover:brightness-105"
        >
          <WhatsAppIcon className="size-5" />
          Consultar disponibilidad
        </a>
        <a
          href={quoteRequest(name)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-ink px-6 font-semibold text-white transition hover:bg-wasi-deep"
        >
          <FileText className="size-5" />
          Solicitar cotización
        </a>
      </div>
      <button
        onClick={() => {
          if (added) return setOpen(true);
          add({ slug, name });
          setAdded(true);
        }}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-ink/15 font-semibold transition hover:border-wasi hover:text-wasi"
      >
        {added ? <Check className="size-5" /> : <ClipboardList className="size-5" />}
        {added ? "Agregado. Ver mi lista de cotización" : "Agregar a mi lista de cotización"}
      </button>
    </div>
  );
}
