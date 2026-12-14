"use client";

import { useMemo, useState } from "react";
import { Bath, BedDouble, Bird, Check, ClipboardList, CookingPot, Minus, Plus, Sofa, Store, Trees } from "lucide-react";
import { useQuote } from "@/components/catalog/QuoteProvider";
import { cn } from "@/lib/cn";

/**
 * Lista orientativa de materiales por ambiente. Cantidades TÍPICAS de referencia para una
 * instalación sencilla; el técnico confirma calibres, protecciones y metros en la visita.
 */
type Mat = "foco" | "pollo" | "interruptor" | "toma" | "caja" | "cableLuz" | "cableToma";

const rooms = [
  { id: "dormitorio", name: "Dormitorio", icon: BedDouble, m: { foco: 1, interruptor: 1, toma: 2, caja: 3, cableLuz: 8, cableToma: 10 } },
  { id: "sala", name: "Sala", icon: Sofa, m: { foco: 2, interruptor: 1, toma: 3, caja: 4, cableLuz: 12, cableToma: 14 } },
  { id: "cocina", name: "Cocina", icon: CookingPot, m: { foco: 1, interruptor: 1, toma: 3, caja: 4, cableLuz: 8, cableToma: 14 } },
  { id: "bano", name: "Baño", icon: Bath, m: { foco: 1, interruptor: 1, toma: 1, caja: 3, cableLuz: 6, cableToma: 6 } },
  { id: "exterior", name: "Patio / exterior", icon: Trees, m: { foco: 2, interruptor: 1, caja: 2, cableLuz: 15 } },
  { id: "galpon", name: "Galpón de aves", icon: Bird, m: { pollo: 2, interruptor: 1, toma: 1, caja: 2, cableLuz: 20, cableToma: 6 } },
  { id: "local", name: "Local comercial", icon: Store, m: { foco: 4, interruptor: 2, toma: 4, caja: 6, cableLuz: 20, cableToma: 20 } },
] as const satisfies readonly { id: string; name: string; icon: unknown; m: Partial<Record<Mat, number>> }[];

const mats: Record<Mat, { name: string; unit: string; slug: string }> = {
  foco: { name: "Focos LED Sylvania", unit: "u", slug: "focos-led-sylvania" },
  pollo: { name: "Foco incandescente “Pollo Pollero” 100 W", unit: "u", slug: "foco-pollo-pollero-100w" },
  interruptor: { name: "Interruptores", unit: "u", slug: "otro-interruptores" },
  toma: { name: "Tomacorrientes dobles", unit: "u", slug: "otro-tomacorrientes" },
  caja: { name: "Cajas rectangulares", unit: "u", slug: "otro-cajas" },
  cableLuz: { name: "Cable para iluminación (calibre a confirmar)", unit: "m", slug: "otro-cable-luz" },
  cableToma: { name: "Cable para tomacorrientes (calibre a confirmar)", unit: "m", slug: "otro-cable-tomas" },
};

export function RoomPlanner() {
  const { addMany, setOpen } = useQuote();
  const [qty, setQty] = useState<Record<string, number>>({ dormitorio: 2, sala: 1, cocina: 1, bano: 1 });
  const [done, setDone] = useState(false);

  const totals = useMemo(() => {
    const t: Partial<Record<Mat, number>> = {};
    for (const r of rooms) {
      const n = qty[r.id] ?? 0;
      for (const [k, v] of Object.entries(r.m) as [Mat, number][]) t[k] = (t[k] ?? 0) + v * n;
    }
    return (Object.keys(mats) as Mat[]).filter((k) => t[k]).map((k) => ({ k, n: t[k]! }));
  }, [qty]);

  const roomsCount = Object.values(qty).reduce((a, b) => a + b, 0);
  const set = (id: string, d: number) => {
    setDone(false);
    setQty((q) => ({ ...q, [id]: Math.max(0, Math.min(12, (q[id] ?? 0) + d)) }));
  };

  const addAll = () => {
    addMany([
      ...totals.map(({ k, n }) => ({
        slug: mats[k].slug,
        name: mats[k].unit === "m" ? `${mats[k].name}, metros` : mats[k].name,
        qty: n,
      })),
      { slug: "otro-breakers", name: "Breakers para el tablero (a definir con el técnico)", qty: 1 },
    ]);
    setDone(true);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Ambientes */}
      <div className="lg:col-span-7">
        <p className="text-sm font-semibold text-white/70">1. ¿Qué ambientes vas a instalar?</p>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {rooms.map((r) => {
            const n = qty[r.id] ?? 0;
            const Icon = r.icon;
            return (
              <li
                key={r.id}
                className={cn(
                  "group relative overflow-hidden rounded-2xl border p-4 transition-all duration-500",
                  n ? "border-wasi/60 bg-wasi/[0.08]" : "border-white/10 bg-white/[0.03]",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-[radial-gradient(circle,rgba(255,200,120,0.55),transparent_65%)] transition-opacity duration-700",
                    n ? "opacity-100" : "opacity-0",
                  )}
                />
                <Icon className={cn("relative size-7 transition-colors duration-500", n ? "text-[#ffd28a]" : "text-white/60")} />
                <p className="relative mt-3 font-semibold leading-tight">{r.name}</p>
                <div className="relative mt-3 flex items-center justify-between">
                  <button type="button" onClick={() => set(r.id, -1)} disabled={!n} aria-label={`Quitar ${r.name}`} className="grid size-9 place-items-center rounded-full border border-white/15 transition hover:border-white/40 disabled:opacity-25">
                    <Minus className="size-4" />
                  </button>
                  <span className="font-wide text-2xl font-black tabular-nums" aria-live="polite">{n}</span>
                  <button type="button" onClick={() => set(r.id, 1)} aria-label={`Agregar ${r.name}`} className="grid size-9 place-items-center rounded-full bg-white text-ink transition hover:bg-wasi-deep hover:text-white">
                    <Plus className="size-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Lista resultante */}
      <div className="lg:col-span-5">
        <p className="text-sm font-semibold text-white/70">2. Tu lista de materiales</p>
        <div className="mt-3 overflow-hidden rounded-2xl bg-white text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]">
          <div className="flex items-center justify-between border-b border-dashed border-ink/20 px-5 py-4">
            <div>
              <p className="font-mono text-[0.65rem] uppercase tracking-widest text-ink/65">Lista sugerida · WASI</p>
              <p className="font-wide text-lg font-extrabold">{roomsCount} {roomsCount === 1 ? "ambiente" : "ambientes"}</p>
            </div>
            <ClipboardList className="size-7 text-wasi" />
          </div>
          <ul className="divide-y divide-ink/[0.07] px-5">
            {totals.length === 0 && <li className="py-6 text-center text-sm text-ink/65">Agrega al menos un ambiente.</li>}
            {totals.map(({ k, n }) => (
              <li key={k} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span>{mats[k].name}</span>
                <span key={n} className="animate-[fadeUp_0.35s_ease-out_both] font-mono font-semibold tabular-nums">
                  {n} {mats[k].unit}
                </span>
              </li>
            ))}
            {totals.length > 0 && (
              <li className="flex items-center justify-between gap-3 py-2.5 text-sm text-ink/60">
                <span>Breakers para el tablero</span>
                <span className="font-mono text-xs">a definir</span>
              </li>
            )}
          </ul>
          <div className="space-y-2 bg-ink/[0.03] p-5">
            <button
              type="button"
              onClick={done ? () => setOpen(true) : addAll}
              disabled={!totals.length}
              className={cn(
                "flex min-h-12 w-full items-center justify-center gap-2 rounded-full font-semibold transition disabled:opacity-40",
                done ? "bg-whatsapp text-ink" : "bg-wasi-deep text-white hover:bg-wasi-deep",
              )}
            >
              {done ? <Check className="size-5" /> : <Plus className="size-5" />}
              {done ? "Agregado · ver mi lista" : "Agregar todo a mi lista"}
            </button>
            <p className="text-center text-xs text-ink/65">
              Cantidades orientativas para una instalación sencilla. El técnico confirma calibres, protecciones y metros.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
