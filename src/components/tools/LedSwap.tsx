"use client";

import { useMemo, useState } from "react";
import { Check, Plus } from "lucide-react";
import { useQuote } from "@/components/catalog/QuoteProvider";
import { cn } from "@/lib/cn";

/**
 * Equivalencias por flujo luminoso (valores típicos de referencia):
 * incandescente 40 W ≈ 450 lm, 60 W ≈ 800 lm, 75 W ≈ 1100 lm, 100 W ≈ 1600 lm, 150 W ≈ 2600 lm.
 * La potencia LED sugerida se redondea a la línea Sylvania confirmada (9 W a 80 W).
 */
const olds = [
  { w: 40, lm: 450, led: 9, note: "El LED de 9 W es el más pequeño de la línea: da un poco más de luz." },
  { w: 60, lm: 800, led: 9 },
  { w: 75, lm: 1100, led: 12 },
  { w: 100, lm: 1600, led: 15 },
  { w: 150, lm: 2600, led: 25 },
] as const;

export function LedSwap() {
  const { add, setOpen } = useQuote();
  const [sel, setSel] = useState(3);
  const [count, setCount] = useState(5);
  const [hours, setHours] = useState(5);
  const [rate, setRate] = useState("");
  const [added, setAdded] = useState(false);
  const o = olds[sel];

  const r = useMemo(() => {
    const oldKwh = (o.w * hours * 30 * count) / 1000;
    const newKwh = (o.led * hours * 30 * count) / 1000;
    const saved = oldKwh - newKwh;
    const pct = Math.round((saved / oldKwh) * 100);
    const price = parseFloat(rate.replace(",", "."));
    return { oldKwh, newKwh, saved, pct, money: price > 0 ? saved * price : null };
  }, [o, hours, count, rate]);

  const fmt = (n: number, d = 0) => n.toLocaleString("es-EC", { maximumFractionDigits: d, minimumFractionDigits: d });

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Visual: foco viejo vs LED */}
      <div className="relative overflow-hidden rounded-3xl bg-[#0b0e12] p-6 lg:col-span-6">
        <div className="grid grid-cols-2 items-end gap-4">
          {[
            { label: `Incandescente ${o.w} W`, w: o.w, warm: true },
            { label: `LED ${o.led} W`, w: o.led, warm: false },
          ].map((b) => (
            <div key={b.label} className="flex flex-col items-center text-center">
              <div className="relative grid h-56 w-full place-items-center">
                <span
                  aria-hidden
                  className="absolute size-44 rounded-full blur-2xl transition-all duration-700"
                  style={{
                    background: b.warm ? "radial-gradient(circle, rgba(255,140,40,0.75), transparent 70%)" : "radial-gradient(circle, rgba(255,246,220,0.8), transparent 70%)",
                    transform: `scale(${0.75 + o.lm / 5200})`,
                  }}
                />
                {b.warm && (
                  <span aria-hidden className="absolute top-2 flex gap-3">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="block h-10 w-1 animate-[heat_1.8s_ease-in-out_infinite] rounded-full bg-gradient-to-t from-orange-400/0 via-orange-300/50 to-orange-200/0" style={{ animationDelay: `${i * 0.3}s` }} />
                    ))}
                  </span>
                )}
                <svg viewBox="0 0 120 200" className="relative h-44 w-auto drop-shadow-[0_0_25px_rgba(255,220,160,0.5)]">
                  <path d="M60 8c-28 0-48 21-48 47 0 18 9 30 18 40 6 7 10 14 10 22v8h40v-8c0-8 4-15 10-22 9-10 18-22 18-40 0-26-20-47-48-47Z" fill={b.warm ? "#ffb066" : "#fff8e6"} />
                  {b.warm ? (
                    <path d="M50 118V86l5-10 5 10 5-10 5 10v32" stroke="#b5470f" strokeWidth="2.5" fill="none" />
                  ) : (
                    <path d="M44 100h32M48 108h24" stroke="#d9c79a" strokeWidth="3" strokeLinecap="round" />
                  )}
                  <rect x="38" y="125" width="44" height="34" rx="5" fill="#9aa3ad" />
                  <path d="M38 134h44M38 143h44M38 152h44" stroke="#6b737d" strokeWidth="2.5" />
                  <path d="M46 159h28l-6 12h-16Z" fill="#3a414c" />
                </svg>
              </div>
              <p className="mt-2 font-wide text-lg font-bold text-white">{b.label}</p>
              <p className="font-mono text-xs text-white/60">≈ {fmt(o.lm)} lúmenes</p>
            </div>
          ))}
        </div>
        <div className="mt-6 rounded-2xl bg-white/[0.06] p-4 text-center">
          <p className="font-mono text-[0.65rem] uppercase tracking-widest text-white/60">Misma luz, menos consumo</p>
          <p key={r.pct} className="mt-1 animate-[fadeUp_0.4s_ease-out_both] font-wide text-5xl font-black text-[#ffd28a]">−{r.pct}%</p>
        </div>
      </div>

      {/* Controles + resultado */}
      <div className="flex flex-col gap-5 lg:col-span-6">
        <div>
          <p className="text-sm font-semibold text-white/70">¿Qué foco tienes hoy?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {olds.map((x, i) => (
              <button key={x.w} type="button" onClick={() => { setSel(i); setAdded(false); }} className={cn("rounded-full border px-4 py-2 text-sm font-semibold transition", sel === i ? "border-wasi bg-wasi-deep text-white" : "border-white/15 text-white/80 hover:border-white/40")}>
                {x.w} W
              </button>
            ))}
          </div>
          {"note" in o && <p className="mt-2 text-xs text-white/60">{o.note}</p>}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-white/70">
            Cantidad de focos: <span className="font-mono text-white">{count}</span>
            <input type="range" min={1} max={40} value={count} onChange={(e) => setCount(+e.target.value)} className="mt-3 w-full accent-[#ec6631]" />
          </label>
          <label className="block text-sm font-semibold text-white/70">
            Horas encendidos al día: <span className="font-mono text-white">{hours}</span>
            <input type="range" min={1} max={24} value={hours} onChange={(e) => setHours(+e.target.value)} className="mt-3 w-full accent-[#ec6631]" />
          </label>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { k: "Hoy gastas", v: `${fmt(r.oldKwh, 1)} kWh` },
            { k: "Con LED", v: `${fmt(r.newKwh, 1)} kWh` },
            { k: "Ahorras al mes", v: `${fmt(r.saved, 1)} kWh`, hi: true },
          ].map((s) => (
            <div key={s.k} className={cn("rounded-2xl p-4", s.hi ? "bg-wasi-deep text-white" : "bg-white/[0.06]")}>
              <p className="font-mono text-[0.6rem] uppercase tracking-widest opacity-95">{s.k}</p>
              <p className="mt-1 font-wide text-xl font-black tabular-nums sm:text-2xl">{s.v}</p>
            </div>
          ))}
        </div>
        <label className="block text-sm font-semibold text-white/70">
          ¿Cuánto pagas por kWh? <span className="font-normal text-white/60">(opcional, está en tu planilla)</span>
          <div className="mt-2 flex items-center gap-3">
            <span className="text-white/60">$</span>
            <input inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value.replace(/[^\d.,]/g, ""))} placeholder="0,10" className="w-28 rounded-xl border border-white/15 bg-transparent px-3 py-2 text-white outline-none focus:border-wasi" />
            {r.money !== null && (
              <span className="animate-[fadeUp_0.4s_ease-out_both] text-white">
                ≈ <b className="font-wide text-xl">${fmt(r.money, 2)}</b> menos al mes
              </span>
            )}
          </div>
        </label>
        <button
          type="button"
          onClick={() => {
            if (added) return setOpen(true);
            add({ slug: `focos-led-sylvania-${o.led}w`, name: `Foco LED Sylvania ${o.led} W (reemplazo de ${o.w} W)` });
            setAdded(true);
          }}
          className={cn("mt-auto flex min-h-12 items-center justify-center gap-2 rounded-full font-semibold transition", added ? "bg-whatsapp text-ink" : "bg-white text-ink hover:bg-wasi-deep hover:text-white")}
        >
          {added ? <Check className="size-5" /> : <Plus className="size-5" />}
          {added ? "Agregado · ver mi lista" : `Agregar LED ${o.led} W a mi lista`}
        </button>
        <p className="text-xs text-white/60">Cálculo orientativo con equivalencias típicas de luz. Para criaderos de aves, el foco incandescente sí se usa por el calor que da.</p>
      </div>
    </div>
  );
}
