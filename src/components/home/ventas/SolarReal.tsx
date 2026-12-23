"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Droplets, Fan, Lightbulb, Refrigerator, Smartphone, Tv } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { photos, photoSrc, type PhotoId } from "@/data/photos";
import { Hilo } from "./Hilo";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";

const equipos = [
  { e: "Focos", I: Lightbulb },
  { e: "Televisor", I: Tv },
  { e: "Refrigeradora", I: Refrigerator },
  { e: "Ventilador", I: Fan },
  { e: "Bomba de agua", I: Droplets },
  { e: "Celulares", I: Smartphone },
];
/** Silueta de los dos paneles en la foto del techo, para que el sol pase solo por ellos. */
const paneles = "polygon(3.4% 60.3%, 18% 50.4%, 38% 50.7%, 37.9% 52.2%, 18.2% 63.3%, 25.4% 62.3%, 45% 50.2%, 64.6% 51.9%, 64.4% 53.4%, 45.4% 69.4%, 25.4% 63.4%, 17.9% 63.8%)";
const fotos: { id: PhotoId; pie: string; cls: string; pos?: string }[] = [
  { id: "trabajo-techo", pie: "En techo de zinc", cls: "col-span-2 aspect-[1167/864]" },
  { id: "trabajo-campo", pie: "En el campo", cls: "aspect-square lg:aspect-auto lg:h-64", pos: "50% 30%" },
  { id: "real-dueno-inversor", pie: "Inversor", cls: "aspect-square lg:aspect-auto lg:h-64", pos: "50% 25%" },
];

/** Prueba real (trabajos hechos) y el primer paso para cotizar: qué quiere encender el cliente. */
export function SolarReal() {
  const [sel, setSel] = useState<string[]>(["Focos", "Refrigeradora"]);
  const msg = `Hola WASI Electricidad, quiero cotizar un sistema solar${sel.length ? ` para encender: ${sel.join(", ").toLowerCase()}` : ""}. Mi casa o negocio queda en: `;
  return (
    <section className="venta bg-white text-ink">
      <Hilo />
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-16 lg:py-24">
        <div className="grid grid-cols-2 gap-3">
          {fotos.map(({ id, pie, cls, pos }) => (
            <figure key={id} className={cn("relative overflow-hidden rounded-2xl", cls)}>
              <Image fill src={photoSrc(id)} alt={photos[id].alt} sizes={id === "trabajo-techo"
                ? "(min-width:1280px) 640px, (min-width:1024px) 55vw, calc(100vw - 40px)"
                : "(min-width:1280px) 314px, (min-width:1024px) 27vw, calc(50vw - 26px)"} className="object-cover" style={{ objectPosition: pos }} />
              {id === "trabajo-techo" && <div aria-hidden className="placa-sol overflow-hidden mix-blend-screen" style={{ clipPath: paneles }} />}
              <figcaption className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-sm font-semibold text-ink">{pie}</figcaption>
            </figure>
          ))}
        </div>
        <div>
          <h2 className="home-title">Energía solar, instalada por nosotros</h2>
          <p className="mt-4 text-lg text-ink/80">En la ciudad, en la finca y en comunidades a las que se llega por río. Estas fotos son de trabajos nuestros.</p>
          <fieldset className="mt-8">
            <legend className="font-wide text-xl font-bold">¿Qué quieres encender?</legend>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {equipos.map(({ e, I }) => {
                const on = sel.includes(e);
                return (
                  <button key={e} type="button" aria-pressed={on} onClick={() => setSel(on ? sel.filter((x) => x !== e) : [...sel, e])}
                    className={cn("relative isolate flex min-h-28 flex-col items-center justify-center gap-2.5 overflow-hidden rounded-2xl px-2 text-center text-[0.95rem] font-semibold leading-tight transition-colors duration-300", on ? "bg-ink text-white" : "bg-sand text-ink/80 hover:bg-line")}>
                    <span aria-hidden className={cn("absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_34%,rgb(246_183_60/.6),transparent_62%)] transition-opacity duration-500", on ? "opacity-100" : "opacity-0")} />
                    <I aria-hidden className={cn("size-8 transition-colors duration-300", on ? "text-sun" : "text-ink/60")} strokeWidth={1.6} />{e}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <a href={waLink(msg)} data-lead-kind="solar" target="_blank" rel="noopener noreferrer"
            className="mt-7 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-wasi-deep px-7 font-semibold text-white hover:bg-wasi-deeper sm:w-auto">
            <WhatsAppIcon className="size-5" /> Cotizar mi sistema sin costo
          </a>
          <p className="mt-5"><Link prefetch={false} href="/energia-solar" className="font-semibold text-casa underline underline-offset-4">Calcular cuántos paneles necesito</Link></p>
        </div>
      </div>
    </section>
  );
}
