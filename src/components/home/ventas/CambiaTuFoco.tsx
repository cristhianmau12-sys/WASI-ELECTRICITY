"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { Check, Plus } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useQuote } from "@/components/catalog/QuoteProvider";
import { archivo } from "@/data/photos";
import { Hilo } from "./Hilo";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";

/** Equivalencias típicas por flujo luminoso; el LED se limita a potencias Sylvania vistas en el local. */
const focos = [{ w: 60, led: 9 }, { w: 100, led: 15 }, { w: 150, led: 30 }];

/**
 * Piezas recortadas de la vista despiezada: posición en la foto (1920 × 1080) y a dónde va el centro
 * de cada una (y) y con qué escala (s) para coincidir con el foco armado.
 */
const piezas = [
  { n: "rosca", x: 892, t: 870, w: 135, h: 152, y: 852, s: 1.64 },
  { n: "driver", x: 856, t: 557, w: 207, h: 103, y: 620, s: 1.3 },
  { n: "disipador", x: 829, t: 396, w: 262, h: 150, y: 550, s: 1.25 },
  { n: "placa", x: 837, t: 312, w: 246, h: 76, y: 440, s: 1.55 },
  { n: "cuerpo", x: 845, t: 657, w: 230, h: 206, y: 575, s: 1.82 },
  { n: "cupula", x: 818, t: 69, w: 283, h: 224, y: 305, s: 1.68 },
];

/** Al bajar, el foco se arma pieza por pieza y se enciende (ventas.css). */
export function CambiaTuFoco() {
  const { add, setOpen } = useQuote();
  const [i, setI] = useState(1);
  const [listo, setListo] = useState(false);
  const { w, led } = focos[i];
  const nombre = `Foco LED Sylvania ${led} W`;
  return (
    <section className="venta bg-[#0d1c2f] text-white">
      <Hilo />
      <div className="foco">
      <div className="foco-escena relative isolate overflow-clip lg:flex lg:items-center">
      <div className="foco-marco relative h-[62svh] overflow-clip sm:h-[70svh] lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:h-full lg:w-[62%]" style={{ background: "radial-gradient(circle at 50% 50%, #163a63, #0d1c2f 72%)" }}>
        <div className="foco-cuadro">
          {piezas.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element -- recortes chicos ubicados sobre la foto
            <img key={p.n} src={archivo(`wow/foco-${p.n}.webp`)} alt="" loading="lazy" className="foco-pieza"
              style={{ left: `${p.x / 19.2}%`, top: `${p.t / 10.8}%`, width: `${p.w / 19.2}%`, "--y": `${(p.y - p.t - p.h / 2) / 10.8}cqh`, "--s": p.s } as CSSProperties} />
          ))}
          {/* eslint-disable-next-line @next/next/no-img-element -- comparte encuadre con las piezas */}
          <img src={archivo("wow/prod-foco-1920.webp")} srcSet={`${archivo("wow/prod-foco-960.webp")} 960w, ${archivo("wow/prod-foco-1920.webp")} 1920w`} sizes="(min-width:1024px) 1600px, 950px" alt="Foco LED encendido, imagen de ejemplo" loading="lazy" className="foco-luz" />
        </div>
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-[#0d1c2f] to-transparent to-25% lg:bg-linear-to-r lg:to-40%" />
      </div>
      <div aria-hidden className="foco-brillo hidden lg:block" />
      <div className="relative mx-auto w-full max-w-7xl px-5 pb-14 sm:px-8 lg:pt-24 lg:pb-8">
        <div className="foco-texto lg:w-[46%]">
          <h2 className="home-title">Cambia tu foco viejo y gasta menos luz</h2>
          <fieldset className="mt-7">
            <legend className="text-white/85">¿De cuántos watts es el que tienes?</legend>
            <div className="mt-3 flex gap-2">
              {focos.map((f, k) => (
                <button key={f.w} type="button" aria-pressed={i === k} onClick={() => { setI(k); setListo(false); }}
                  className={cn("min-h-12 flex-1 rounded-full border px-4 font-semibold transition-colors sm:flex-none sm:px-7", i === k ? "border-white bg-white text-ink" : "border-white/40 hover:border-white")}>
                  {f.w} W
                </button>
              ))}
            </div>
          </fieldset>
          <div className="mt-8 space-y-4" aria-live="polite">
            {[{ t: "Tu foco de hoy", v: w, c: "bg-wasi" }, { t: "LED Sylvania", v: led, c: "bg-white" }].map((b) => (
              <div key={b.t}>
                <p className="flex justify-between text-white/90"><span>{b.t}</span><b className="tabular-nums">{b.v} W</b></p>
                <div className="mt-1.5 h-3 rounded-full bg-white/15"><div className={cn("h-full rounded-full transition-[width] duration-500", b.c)} style={{ width: `${(b.v / 150) * 100}%` }} /></div>
              </div>
            ))}
          </div>
          <p className="mt-7 font-wide text-2xl font-extrabold leading-snug sm:text-3xl">Una luz parecida con {Math.round((1 - led / w) * 100)} % menos consumo.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={waLink(`Hola WASI Electricidad, quiero cambiar un foco de ${w} W por LED. ¿Tienen el ${nombre} o uno equivalente, y qué precio tiene?`)} data-lead-kind="consulta" target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-wasi-deep px-6 font-semibold hover:bg-wasi-deeper"><WhatsAppIcon className="size-5" /> Consultar el de {led} W</a>
            <button type="button" onClick={() => { if (listo) return setOpen(true); add({ slug: `focos-led-sylvania-${led}w`, name: nombre }); setListo(true); }}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/40 px-5 font-semibold hover:border-white">
              {listo ? <Check className="size-4" /> : <Plus className="size-4" />}{listo ? "Ver mi lista" : "A mi lista"}
            </button>
          </div>
          <p className="mt-6 text-sm text-white/80">Equivalencia orientativa, foto de ejemplo. ¿Es para criar pollos? Ahí conviene el <Link href="/producto/foco-pollo-pollero-100w" className="font-semibold text-white underline underline-offset-4">foco de 100 W que da calor</Link>.</p>
        </div>
      </div>
      </div>
      </div>
    </section>
  );
}
