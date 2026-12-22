"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { photos, photoSrc, type PhotoId } from "@/data/photos";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";

const equipos = ["Focos", "Televisor", "Refrigeradora", "Ventilador", "Bomba de agua", "Celulares"];
const fotos: { id: PhotoId; pie: string; cls: string; pos?: string }[] = [
  { id: "trabajo-techo", pie: "En techo de zinc", cls: "col-span-2 aspect-[16/10] lg:aspect-auto lg:h-[25rem]", pos: "50% 60%" },
  { id: "trabajo-campo", pie: "En el campo", cls: "aspect-square lg:aspect-auto lg:h-64", pos: "50% 30%" },
  { id: "real-dueno-inversor", pie: "Inversor", cls: "aspect-square lg:aspect-auto lg:h-64", pos: "50% 25%" },
];

/** Prueba real (trabajos hechos) y el primer paso para cotizar: qué quiere encender el cliente. */
export function SolarReal() {
  const [sel, setSel] = useState<string[]>(["Focos", "Refrigeradora"]);
  const msg = `Hola WASI Electricidad, quiero cotizar un sistema solar${sel.length ? ` para encender: ${sel.join(", ").toLowerCase()}` : ""}. Mi casa o negocio queda en: `;
  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-16 lg:py-24">
        <div className="grid grid-cols-2 gap-3">
          {fotos.map(({ id, pie, cls, pos }) => (
            <figure key={id} className={cn("relative overflow-hidden rounded-2xl", cls)}>
              <Image fill src={photoSrc(id)} alt={photos[id].alt} sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" style={{ objectPosition: pos }} />
              <figcaption className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-sm font-semibold text-ink">{pie}</figcaption>
            </figure>
          ))}
        </div>
        <div>
          <h2 className="home-title">Energía solar, instalada por nosotros</h2>
          <p className="mt-4 text-lg text-ink/80">En la ciudad, en la finca y en comunidades a las que se llega por río. Estas fotos son de trabajos nuestros.</p>
          <fieldset className="mt-8">
            <legend className="font-wide text-xl font-bold">¿Qué quieres encender?</legend>
            <div className="mt-4 flex flex-wrap gap-2">
              {equipos.map((e) => {
                const on = sel.includes(e);
                return (
                  <button key={e} type="button" aria-pressed={on} onClick={() => setSel(on ? sel.filter((x) => x !== e) : [...sel, e])}
                    className={cn("inline-flex min-h-12 items-center gap-2 rounded-full border px-5 font-semibold transition-colors", on ? "border-casa bg-casa text-white" : "border-ink/25 hover:border-casa")}>
                    {on && <Check aria-hidden className="size-4" />}{e}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <a href={waLink(msg)} data-lead-kind="solar" target="_blank" rel="noopener noreferrer"
            className="mt-7 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-wasi-deep px-7 font-semibold text-white hover:bg-wasi-deeper sm:w-auto">
            <WhatsAppIcon className="size-5" /> Cotizar mi sistema sin costo
          </a>
          <p className="mt-5"><Link href="/energia-solar" className="font-semibold text-casa underline underline-offset-4">Calcular cuántos paneles necesito</Link></p>
        </div>
      </div>
    </section>
  );
}
