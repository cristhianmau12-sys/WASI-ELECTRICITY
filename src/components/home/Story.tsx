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
  eyebrow: string;
  title: React.ReactNode;
  text: string;
  cta: { label: string; href: string; external?: boolean };
};

const blocks: Block[] = [
  {
    photo: "story-tablero",
    eyebrow: "Asistencia técnica",
    title: (
      <>
        Personal calificado <span className="text-wasi">para tu instalación.</span>
      </>
    ),
    text: "Te orientamos sobre la solución correcta y realizamos el trabajo con la preparación adecuada, para que tu instalación quede segura.",
    cta: { label: "Ver servicios", href: "/servicios" },
  },
  {
    photo: "story-mostrador",
    eyebrow: "Productos",
    title: (
      <>
        Materiales de calidad, <span className="text-wasi">a la mano.</span>
      </>
    ),
    text: "Iluminación, energía solar y materiales eléctricos. Revisa el catálogo y consúltanos la disponibilidad antes de tu visita.",
    cta: { label: "Ver catálogo", href: "/catalogo" },
  },
  {
    photo: "story-casa-noche",
    eyebrow: "Wasi significa casa",
    title: (
      <>
        La energía <span className="text-wasi">llega a casa.</span>
      </>
    ),
    text: "Nuestro nombre viene del kichwa. Por eso nuestro símbolo es una casa con energía: trabajamos para que la tuya tenga luz confiable.",
    cta: {
      label: "Escríbenos",
      href: waLink("Hola WASI Electricidad, quisiera hacer una consulta."),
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
    <section ref={root} className="relative bg-paper pb-[clamp(5rem,12vw,10rem)]">
      <div className="mx-auto max-w-7xl space-y-[clamp(5rem,12vw,10rem)] px-5 sm:px-8">
        {blocks.map((b, i) => {
          const flip = i % 2 === 1;
          return (
            <div key={b.photo} className="grid items-center gap-10 md:grid-cols-12 md:gap-8">
              <Photo
                id={b.photo}
                sizes="(min-width: 768px) 45vw, 100vw"
                className={cn(
                  "aspect-[4/5] md:col-span-6 lg:col-span-5",
                  flip ? "md:order-1 lg:col-start-1" : "md:order-2 lg:col-start-8",
                  i === 2 && "md:aspect-[3/4]",
                )}
              />
              <div
                data-st
                className={cn(
                  "md:col-span-6 lg:col-span-5",
                  flip ? "md:order-2 lg:col-start-8" : "md:order-1 lg:col-start-1",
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
