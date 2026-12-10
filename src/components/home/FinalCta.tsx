"use client";

import { SplitHeading } from "@/components/motion/SplitHeading";
import { useRef } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { WasiMark } from "@/components/ui/Logo";
import { Photo } from "@/components/ui/Photo";
import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import { gsap, MQ, useGSAP } from "@/components/motion/gsap";
import { business, mapsEmbed, mapsLink } from "@/data/business";
import { waLink } from "@/lib/whatsapp";

export function FinalCta() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top 75%", end: "top 15%", scrub: true },
        });
        tl.fromTo("[data-house] [data-draw]", { strokeDasharray: 140, strokeDashoffset: 140 }, { strokeDashoffset: 0, ease: "none", duration: 1 })
          .fromTo("[data-house] [data-bolt]", { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.4 }, 0.8)
          .fromTo("[data-house-halo]", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.6 }, 0.9);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-ink pb-[clamp(3.5rem,7vw,6rem)] text-white">
      <div className="absolute inset-x-0 top-0 h-[min(46rem,95svh)]">
      <Photo id="cierre-pueblo" reveal={false} className="h-full">
        <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,12,15,0.35)_0%,rgba(10,12,15,0.25)_40%,#0a0c0f_100%)]" />
      </Photo>
      </div>
      <div className="relative mx-auto max-w-7xl px-5 pt-[clamp(3.5rem,7vw,6rem)] sm:px-8">
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            <span data-house-halo className="absolute inset-0 -z-0 scale-150 rounded-full bg-wasi/40 blur-3xl" />
            <span data-house className="relative block text-wasi">
              <WasiMark className="size-28 sm:size-36" strokeWidth={2.6} />
            </span>
          </div>
          <SplitHeading className="mt-8 max-w-3xl font-wide text-[clamp(2.2rem,6vw,5rem)] font-black leading-[0.92]">
            ¿Tienes un proyecto? <span className="text-wasi">Cuéntanos.</span>
          </SplitHeading>
          <p className="mt-5 max-w-xl text-white/65">
            Escríbenos por WhatsApp con lo que necesitas y te respondemos con la información y la cotización.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Magnetic>
              <Button href={waLink("Hola WASI Electricidad, tengo un proyecto y quisiera una cotización.")} external variant="whatsapp">
                Escribir por WhatsApp
              </Button>
            </Magnetic>
            <Button href={`tel:${business.phoneE164}`} external variant="ghost" icon="none" className="text-white">
              Llamar al {business.phoneDisplay}
            </Button>
          </div>
        </div>

        <div className="mt-20 grid overflow-hidden rounded-[2rem] border border-white/10 bg-ink-2 lg:grid-cols-5">
          <div className="space-y-6 p-8 sm:p-10 lg:col-span-2">
            <h3 className="font-wide text-2xl font-extrabold">Visítanos</h3>
            <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="flex gap-4 hover:text-wasi">
              <MapPin className="mt-1 size-5 shrink-0 text-wasi" />
              <span>
                {business.address.street}
                <br />
                <span className="text-white/60">
                  {business.address.city}, {business.address.region}, {business.address.country}
                </span>
              </span>
            </a>
            <a href={`tel:${business.phoneE164}`} className="flex gap-4 hover:text-wasi">
              <Phone className="mt-1 size-5 shrink-0 text-wasi" />
              {business.phoneDisplay}
            </a>
            <a href={`mailto:${business.email}`} className="flex gap-4 break-all hover:text-wasi">
              <Mail className="mt-1 size-5 shrink-0 text-wasi" />
              {business.email}
            </a>
            {business.hours ? (
              <ul className="space-y-1 border-t border-white/10 pt-6 text-sm text-white/70">
                {business.hours.map((h) => (
                  <li key={h.days} className="flex justify-between gap-4">
                    <span>{h.days}</span>
                    <span className="font-mono">{h.time}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-t border-white/10 pt-6 text-sm text-white/55">
                Escríbenos antes de tu visita y te confirmamos la atención.
              </p>
            )}
            <Button href={mapsLink} external variant="light">
              Cómo llegar
            </Button>
          </div>
          <div className="relative min-h-[20rem] lg:col-span-3">
            <iframe
              title="Ubicación de WASI Electricidad en el mapa"
              src={mapsEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full border-0 grayscale-[0.4] invert-[0.9] hue-rotate-180"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
