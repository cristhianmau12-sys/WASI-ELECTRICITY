"use client";

import { ClipboardList, Store, Truck } from "lucide-react";
import { useQuote } from "@/components/catalog/QuoteProvider";
import { ResponsePromise } from "@/components/ui/ResponsePromise";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

const steps = [
  { t: "Arma tu lista", d: "Toca “A mi lista” en cada producto, o escribe lo que necesites." },
  { t: "Envíala por WhatsApp", d: "Va en un solo mensaje, con productos y cantidades." },
  { t: "Retira o recibe", d: "Te confirmamos precio y disponibilidad, y coordinamos la entrega." },
];

/** Cómo comprar: lista en 2 toques, promesa de respuesta y formas de recibir el pedido. */
export function HowToBuy() {
  const { setOpen, count } = useQuote();
  return (
    <section className="bg-paper pb-[clamp(3.5rem,7vw,6rem)]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-4 rounded-[28px] bg-ink p-6 text-white shadow-float sm:p-8 lg:grid-cols-12 lg:gap-8 lg:p-10">
          <div className="lg:col-span-5">
            <p className="inline-flex items-center gap-2.5 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-white/60"><span aria-hidden="true" className="h-[2px] w-5 rounded-full bg-wasi" />Cómo comprar</p>
            <h2 className="mt-3 font-wide text-[clamp(1.8rem,3.6vw,2.8rem)] font-extrabold tracking-[-0.03em] leading-[1]">
              Pide en <span className="text-wasi">dos toques</span>
            </h2>
            <ol className="mt-6 space-y-3">
              {steps.map((s, i) => (
                <li key={s.t} className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-wasi-deep font-mono text-xs font-bold">{i + 1}</span>
                  <div>
                    <p className="font-semibold">{s.t}</p>
                    <p className="text-sm text-white/60">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-whatsapp px-6 font-semibold text-ink transition hover:brightness-105"
            >
              {count > 0 ? <WhatsAppIcon className="size-5" /> : <ClipboardList className="size-5" />}
              {count > 0 ? `Enviar mi lista (${count})` : "Abrir mi lista"}
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7 lg:content-center">
            <div className="rounded-2xl bg-white/[0.06] p-5">
              <Store className="size-7 text-wasi" />
              <p className="mt-3 font-wide text-lg font-bold">Retiro en el local</p>
              <p className="mt-1 text-sm text-white/65">
                Envías tu lista, te confirmamos y pasas a retirar en Av. 11 de Julio y Río Aguarico, Shushufindi.
              </p>
            </div>
            <div className="rounded-2xl bg-white/[0.06] p-5">
              <div className="flex items-start justify-between gap-2">
                <Truck className="size-7 text-wasi" />
                <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-widest text-white/55">
                  Condiciones por confirmar
                </span>
              </div>
              <p className="mt-3 font-wide text-lg font-bold">Envío a tu comunidad</p>
              <p className="mt-1 text-sm text-white/65">
                Dinos tu comunidad o sector y te confirmamos si llegamos y en qué condiciones.
              </p>
            </div>
            <ResponsePromise tone="dark" className="sm:col-span-2 rounded-2xl bg-white/[0.04] p-4" />
          </div>
        </div>
      </div>
    </section>
  );
}
