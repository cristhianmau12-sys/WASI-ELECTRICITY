"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useQuote } from "@/components/catalog/QuoteProvider";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";

/** Equivalencias típicas por flujo luminoso; el LED se limita a potencias Sylvania vistas en el local. */
const focos = [{ w: 60, led: 9 }, { w: 100, led: 15 }, { w: 150, led: 30 }];

export function CambiaTuFoco() {
  const { add, setOpen } = useQuote();
  const [i, setI] = useState(1);
  const [listo, setListo] = useState(false);
  const { w, led } = focos[i];
  const nombre = `Foco LED Sylvania ${led} W`;
  return (
    <section className="relative isolate overflow-hidden bg-[#04142f] text-white">
      <div className="relative h-72 sm:h-96 lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:h-full lg:w-[62%]">
        <Image fill src="/img/wow/prod-foco-1920.webp" alt="Foco LED encendido, imagen de ejemplo" sizes="(min-width:1024px) 62vw, 100vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-[#04142f] to-transparent to-35% lg:bg-linear-to-r lg:to-40%" />
      </div>
      <div className="mx-auto max-w-7xl px-5 pb-14 sm:px-8 lg:py-24">
        <div className="lg:w-[46%]">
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
            <a href={waLink(`Hola WASI Electricidad, quiero cambiar un foco de ${w} W por LED. ¿Tienen el ${nombre} o uno equivalente, y qué precio tiene?`)} target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-wasi-deep px-6 font-semibold hover:bg-wasi-deeper"><WhatsAppIcon className="size-5" /> Consultar el de {led} W</a>
            <button type="button" onClick={() => { if (listo) return setOpen(true); add({ slug: `focos-led-sylvania-${led}w`, name: nombre }); setListo(true); }}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/40 px-5 font-semibold hover:border-white">
              {listo ? <Check className="size-4" /> : <Plus className="size-4" />}{listo ? "Ver mi lista" : "A mi lista"}
            </button>
          </div>
          <p className="mt-6 text-sm text-white/80">Equivalencia orientativa, foto de ejemplo. ¿Es para criar pollos? Ahí conviene el <Link href="/producto/foco-pollo-pollero-100w" className="font-semibold text-white underline underline-offset-4">foco de 100 W que da calor</Link>.</p>
        </div>
      </div>
    </section>
  );
}
