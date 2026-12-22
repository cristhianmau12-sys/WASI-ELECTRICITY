"use client";

import { ArrowRight, ClipboardList, HardHat, House, Link2 } from "lucide-react";
import { useQuote } from "@/components/catalog/QuoteProvider";
import { ShareList } from "@/components/catalog/ShareList";

/** Explica y ofrece compartir la lista: electricista ↔ cliente. */
export function ShareDemo() {
  const { items, count, setOpen } = useQuote();
  return (
    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div className="relative grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-6">
          {[
            { icon: HardHat, t: "Electricista", d: "Arma la lista con lo que hace falta." },
            { icon: House, t: "Cliente", d: "La recibe completa y la envía a WASI." },
          ].map(({ icon: Icon, t, d }, i) => (
            <div key={t} className={i ? "col-start-3" : ""}>
              <div className="rounded-3xl bg-white/[0.05] px-2 py-5 text-center sm:p-5 ring-1 ring-white/10">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-wasi/15 text-wasi">
                  <Icon className="size-7" />
                </span>
                <p className="mt-3 font-wide font-bold sm:text-lg">{t}</p>
                <p className="text-sm text-white/60">{d}</p>
              </div>
            </div>
          )).reduce<React.ReactNode[]>((acc, el, i) => {
            acc.push(el);
            if (i === 0)
              acc.push(
                <div key="link" className="relative flex flex-col items-center">
                  <span className="relative grid size-14 place-items-center rounded-full bg-wasi-deep text-white shadow-[0_0_40px_rgba(236,102,49,0.7)]">
                    <Link2 className="size-6" />
                  </span>
                  <span className="absolute top-1/2 -z-10 h-0.5 w-[220%] -translate-y-1/2 bg-[repeating-linear-gradient(90deg,#ec6631_0_8px,transparent_8px_14px)] bg-[length:28px_2px] animate-[slide_1s_linear_infinite]" />
                </div>,
              );
            return acc;
          }, [])}
        </div>
        <p className="mt-6 flex items-center gap-2 text-sm text-white/65">
          <ArrowRight className="size-4 text-wasi" /> Funciona también al revés: el cliente arma la lista y se la pasa al electricista para que la revise.
        </p>
      </div>
      <div className="lg:col-span-5">
        <div className="rounded-3xl bg-white p-6 text-ink">
          <div className="flex items-center gap-3">
            <ClipboardList className="size-7 text-wasi" />
            <div>
              <p className="font-wide text-lg font-extrabold">Tu lista de pedido</p>
              <p className="text-sm text-ink/65">{count ? `${items.length} productos · ${count} unidades` : "Todavía está vacía"}</p>
            </div>
          </div>
          <div className="mt-5 space-y-2">
            {count ? (
              <ShareList />
            ) : (
              <a href="/herramientas#arma-tu-instalacion" className="flex min-h-11 items-center justify-center rounded-full bg-ink px-4 text-sm font-semibold text-white">
                Arma una lista arriba
              </a>
            )}
            <button type="button" onClick={() => setOpen(true)} className="w-full py-2 text-sm text-ink/60 hover:text-ink">
              Ver mi lista
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
