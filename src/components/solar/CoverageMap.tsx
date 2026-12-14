"use client";

import { useState } from "react";
import { Car, Footprints, Sailboat, Store } from "lucide-react";
import { Eyebrow, Button } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { installs, totalHours, type Leg } from "@/data/installs";
import { quoteRequest } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";

const legIcon = { carro: Car, canoa: Sailboat, "a pie": Footprints } as const;
const fmt = (h: number) => (h < 1 ? `${Math.round(h * 60)} min` : `${String(h).replace(".", ",")} h`);

/** Mapa ilustrado (no geográfico): desde el local, por la vía, el río y a pie, hasta cada instalación. */
export function CoverageMap() {
  const [sel, setSel] = useState(installs.length - 1);
  const it = installs[sel];
  const anyExample = installs.some((i) => i.example);

  return (
    <section className="relative overflow-hidden bg-ink py-[clamp(3.5rem,7vw,6rem)] text-white">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow className="text-white/60">Hasta dónde llegamos</Eyebrow>
            <h2 className="mt-4 max-w-2xl font-wide text-[clamp(2rem,4.4vw,3.4rem)] font-extrabold tracking-[-0.03em] leading-[0.98]">
              Donde termina la vía, <span className="text-wasi">seguimos por el río.</span>
            </h2>
          </div>
          <p className="max-w-sm text-white/65">
            Instalamos en comunidades a 4 o 5 horas del último pueblo con carretera. Toca un punto para ver el trayecto.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          {/* Mapa */}
          <div className="relative flex items-center overflow-hidden rounded-[1.75rem] bg-[#0f2a1d] lg:col-span-7">
            <div className="relative w-full">
            <svg viewBox="0 0 100 75" className="block w-full" role="img" aria-label="Mapa ilustrado del trayecto desde el local hasta las comunidades">
              <defs>
                <pattern id="trees" width="6" height="6" patternUnits="userSpaceOnUse">
                  <circle cx="1.5" cy="1.5" r="1.1" fill="#16402a" />
                  <circle cx="4.5" cy="4.5" r="1.3" fill="#123622" />
                </pattern>
              </defs>
              <rect width="100" height="75" fill="url(#trees)" />
              {/* Río */}
              <path d="M58 -2 C 54 14, 68 22, 62 36 S 72 56, 80 62 S 96 70, 104 70" stroke="#2c6e8f" strokeWidth="4.5" fill="none" strokeLinecap="round" />
              <path d="M58 -2 C 54 14, 68 22, 62 36 S 72 56, 80 62 S 96 70, 104 70" stroke="#7fc3e0" strokeWidth="0.4" strokeDasharray="1.5 2.5" fill="none" className="animate-[dash_1.6s_linear_infinite]" />
              {/* Vía */}
              <path d="M8 18 L24 30 L44 52 L60 56" stroke="#d9c79a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <path d="M8 18 L24 30 L44 52 L60 56" stroke="#0b1220" strokeWidth="0.35" strokeDasharray="1.4 1.4" fill="none" />
              <g transform="translate(60 56)">
                <rect x="-9" y="2.4" width="18" height="4.2" rx="2.1" fill="#0b1220" fillOpacity="0.75" />
                <text y="5.4" textAnchor="middle" fontSize="2.4" fill="#fff" fontFamily="var(--font-jetbrains), monospace">fin de la vía</text>
              </g>
              {/* Trayecto seleccionado */}
              <path
                key={it.id}
                d={`M8 18 L24 30 L44 52 ${it.x > 60 ? `L60 56 L${it.x} ${it.y}` : `L${it.x} ${it.y}`}`}
                stroke="#ec6631"
                strokeWidth="0.9"
                fill="none"
                strokeLinecap="round"
                strokeDasharray="200"
                className="animate-[route_1.4s_ease-out_both]"
              />
              {/* Local */}
              <g transform="translate(8 18)">
                <circle r="3.6" fill="#ec6631" />
                <path d="M-1.8 1.2v-2l1.8-1.6 1.8 1.6v2Z" fill="#fff" />
                <text x="5" y="-3" fontSize="2.8" fontWeight="700" fill="#fff">WASI · Shushufindi</text>
              </g>
            </svg>
            {installs.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSel(i)}
                aria-pressed={sel === i}
                aria-label={`${p.place}: ${fmt(totalHours(p))} desde el local`}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${p.x}%`, top: `${(p.y / 75) * 100}%` }}
              >
                <span className={cn("absolute inset-0 rounded-full bg-wasi/50", sel === i && "animate-[pulse-ring_1.6s_ease-out_infinite]")} />
                <span
                  className={cn(
                    "relative grid size-9 place-items-center rounded-full border-2 font-mono text-xs font-bold transition",
                    sel === i ? "border-white bg-wasi-deep text-white" : "border-wasi bg-ink text-white hover:bg-wasi-deep",
                  )}
                >
                  {i + 1}
                </span>
              </button>
            ))}
            </div>
            <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-widest text-white/80">
              Mapa ilustrativo
            </span>
          </div>

          {/* Ficha */}
          <div className="flex flex-col overflow-hidden rounded-[1.75rem] bg-white/[0.05] lg:col-span-5">
            <Photo key={it.id} id={it.photo} parallax={false} reveal={false} position="50% 35%" className="aspect-[16/10]">
              {it.example && (
                <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-widest text-ink">
                  Ejemplo · por confirmar
                </span>
              )}
            </Photo>
            <div className="flex flex-1 flex-col p-6">
              <p className="font-mono text-[0.7rem] uppercase tracking-widest text-wasi">Instalación {sel + 1}</p>
              <p className="mt-1 font-wide text-2xl font-extrabold leading-tight">{it.place}</p>
              <p className="text-sm text-white/60">{it.system}</p>
              <ol className="mt-5 flex flex-wrap items-center gap-2">
                <li className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm">
                  <Store className="size-4 text-wasi" /> Local
                </li>
                {it.legs.map((l: Leg, j) => {
                  const Icon = legIcon[l.mode];
                  return (
                    <li key={j} className="flex items-center gap-2 text-sm">
                      <span className="text-white/30">→</span>
                      <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
                        <Icon className="size-4 text-wasi" /> {l.mode} · {fmt(l.hours)}
                      </span>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-5 font-wide text-4xl font-black">
                {fmt(totalHours(it))} <span className="text-base font-semibold text-white/65">de viaje</span>
              </p>
              <div className="mt-auto pt-6">
                <Button href={quoteRequest("una instalación solar en mi comunidad")} external variant="whatsapp">
                  Llevar energía a mi comunidad
                </Button>
              </div>
            </div>
          </div>
        </div>
        {anyExample && (
          <p className="mt-4 text-xs text-white/60">
            Vista de ejemplo: las comunidades, tiempos y fotos se completarán con los trabajos reales de WASI.
          </p>
        )}
      </div>
    </section>
  );
}
