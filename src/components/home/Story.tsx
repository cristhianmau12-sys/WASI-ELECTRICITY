"use client";

import { useRef } from "react";
import { gsap, MQ, useGSAP } from "@/components/motion/gsap";
import { Photo } from "@/components/ui/Photo";
import { Button, Eyebrow } from "@/components/ui/Button";
import type { PhotoId } from "@/data/photos";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";

type Block = {
  photo: PhotoId;
  position?: string;
  eyebrow: string;
  title: React.ReactNode;
  text: string;
  cta: { label: string; href: string; external?: boolean };
};

const blocks: Block[] = [
  {
    photo: "real-dueno-tablero",
    position: "50% 18%",
    eyebrow: "Asistencia técnica",
    title: (
      <>
        Asistencia técnica <span className="text-wasi">eléctrica.</span>
      </>
    ),
    text: "Diagnóstico de tu necesidad, selección de materiales e instalación por personal calificado.",
    cta: { label: "Ver servicios", href: "/servicios" },
  },
  {
    photo: "real-local-noche",
    eyebrow: "Productos",
    title: (
      <>
        Material eléctrico <span className="text-wasi">e iluminación.</span>
      </>
    ),
    text: "Iluminación LED, paneles solares y material para instalaciones. Consulta disponibilidad y precios por WhatsApp.",
    cta: { label: "Ver catálogo", href: "/catalogo" },
  },
  {
    photo: "real-dueno-inversor",
    position: "50% 30%",
    eyebrow: "Hogar y negocio",
    title: (
      <>
        Energía confiable <span className="text-wasi">para tu casa.</span>
      </>
    ),
    text: "Te ayudamos a elegir la iluminación y el sistema solar adecuados para tu consumo.",
    cta: {
      label: "Consultar por WhatsApp",
      href: waLink("Hola WASI Electricidad, quisiera asesoría para mi casa o negocio."),
      external: true,
    },
  },
];

/** Bloques editoriales en zigzag: foto alta a un lado, texto al otro. */
export function Story() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>("[data-st]").forEach((el) => {
          gsap.from(el.children, {
            y: 40,
            opacity: 0,
            duration: 1,
            stagger: 0.08,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 80%", once: true },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative bg-paper pb-[clamp(3.5rem,7vw,6rem)]">
      <div className="mx-auto max-w-7xl space-y-[clamp(3rem,6vw,5rem)] px-5 sm:px-8">
        {blocks.map((b, i) => {
          const flip = i % 2 === 1;
          return (
            <div key={b.photo} className="grid items-center gap-10 md:grid-cols-12 md:gap-8">
              <Photo
                id={b.photo}
                position={b.position}
                sizes="(min-width: 768px) 45vw, 100vw"
                className={cn(
                  "aspect-[4/3] md:col-span-6 md:aspect-[5/4]",
                  flip ? "md:order-1" : "md:order-2",
                                  )}
              />
              <div
                data-st
                className={cn(
                  "md:col-span-6 md:px-4 lg:px-10",
                  flip ? "md:order-2" : "md:order-1",
                )}
              >
                <Eyebrow className="text-ink/55">{b.eyebrow}</Eyebrow>
                <h3 className="mt-4 font-wide text-[clamp(1.9rem,3.6vw,3.2rem)] font-black leading-[1] text-balance">
                  {b.title}
                </h3>
                <p className="mt-5 max-w-md text-lg leading-relaxed text-ink/65">{b.text}</p>
                <div className="mt-8">
                  <Button href={b.cta.href} external={b.cta.external} icon={b.cta.external ? "whatsapp" : undefined}>
                    {b.cta.label}
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
