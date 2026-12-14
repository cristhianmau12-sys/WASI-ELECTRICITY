"use client";

import { useState } from "react";
import { Check, ClipboardList, FileText } from "lucide-react";
import { useQuote } from "./QuoteProvider";
import { productInquiry, quoteRequest } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

export function ProductActions({ slug, name }: { slug: string; name: string }) {
  const { add, setOpen } = useQuote();
  const [added, setAdded] = useState(false);
  return (
    <div className="space-y-3">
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
