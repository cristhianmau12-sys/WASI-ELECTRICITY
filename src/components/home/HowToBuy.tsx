"use client";

import { ClipboardList } from "lucide-react";
import { useQuote } from "@/components/catalog/QuoteProvider";

const steps = [
  "Elige los productos y arma tu lista.",
  "Consulta por WhatsApp con nuestro equipo.",
  "Recibe asesoría y cotización sin costo.",
  "Coordina el retiro en el local o el envío.",
];

export function HowToBuy() {
  const { setOpen, count } = useQuote();
  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h2 className="home-title">Comprar en WASI</h2>
        <button onClick={() => setOpen(true)} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-wasi-deep px-6 font-semibold text-white hover:bg-wasi-deeper">
          <ClipboardList className="size-5" /> {count ? `Enviar mi lista (${count})` : "Abrir mi lista"}
        </button>
      </div>
      <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => (
          <li key={step} className="flex items-start gap-3 font-medium">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-casa-tint font-bold text-casa">{i+1}</span>
            {step}
          </li>
        ))}
      </ol>
    </section>
  );
}
