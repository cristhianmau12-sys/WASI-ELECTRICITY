"use client";

import { useRef } from "react";
import { BadgeCheck, Lightbulb, SunMedium } from "lucide-react";
import { Button, Eyebrow } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import { gsap, MQ, useGSAP } from "@/components/motion/gsap";
import { waLink } from "@/lib/whatsapp";
import { photos, photoSrc, type PhotoId } from "@/data/photos";

/**
 * Recorrido de entrada: la foto de la esquina; al hacer scroll la cámara se acerca al letrero WASI y la casita.
 * Cada foto se acerca hacia su punto focal y se funde con la siguiente,
 * como si la cámara cruzara la calle y entrara. El punto focal se usa como
 * object-position y como transform-origin, así queda fijo en pantalla.
 */
// fx/fy: punto focal (escritorio). En celular: mfx = encuadre horizontal, mox = hacia dónde avanza la cámara.
// fx/fy: encuadre (object-position). ox/oy: punto hacia el que avanza la cámara (transform-origin),
// calculado para que al final del zoom queden "WASI" y la casita azul del letrero izquierdo.
const SHOTS: { id: PhotoId; fx: number; fy: number; ox: number; oy: number; mfx: number; mox: number; moy: number }[] = [
  { id: "hero-1-esquina", fx: 22, fy: 33, ox: 8, oy: 24, mfx: 8, mox: 44, moy: 33 },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const shots = q("[data-shot]") as HTMLElement[];
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        // Encendido: la foto aparece desde la oscuridad, como el rótulo prendiéndose.
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .fromTo(shots[0], { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 2.2 }, 0)
          .fromTo(q("[data-intro-dark]"), { opacity: 0.65 }, { opacity: 0, duration: 1.4, ease: "steps(5)" }, 0.3)
          .from(q("[data-word]"), { yPercent: 110, duration: 1.2, stagger: 0.07 }, 0.1)
          .from(q("[data-fade]"), { y: 24, opacity: 0, duration: 1, stagger: 0.1 }, 0.5)
          .from(q("[data-cue]"), { opacity: 0, y: 10, duration: 0.8 }, 1.4);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: wrap.current, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
        });
        tl.to(q("[data-copy]"), { y: -100, opacity: 0, ease: "power1.in", duration: 0.35 }, 0)
          .to(q("[data-cue]"), { opacity: 0, duration: 0.1 }, 0)
          .to(q("[data-top-shade]"), { opacity: 0.25, duration: 0.5 }, 0)
          // La cámara se acerca al letrero: "WASI" y la casita azul llenan la pantalla y se encienden.
          .to(shots[0], { scale: () => (window.matchMedia("(min-width: 768px)").matches ? 2.9 : 1.35), ease: "power2.in", duration: 1.4 }, 0.05)
          // Ya adentro: baja la luz y el catálogo sube por encima.
          .to(q("[data-shade]"), { opacity: 0.7, duration: 0.6, ease: "power1.inOut" }, 1.2)
          .to({}, { duration: 0.15 });
      });
    },
    { scope: root },
  );

  const words1 = ["La", "energía"];
  const words2 = ["llega", "a", "casa."];

  return (
    // El contenedor alto da el recorrido de scroll; la sección queda fija (sticky) mientras la cámara entra.
    <div ref={wrap} className="relative bg-ink motion-safe:h-[220svh]">
      <section ref={root} className="sticky top-0 h-[100svh] min-h-[600px] overflow-hidden bg-ink text-white">
        {SHOTS.map((s, i) => (
          <div
            key={s.id}
            data-shot
            className={`absolute inset-x-0 bottom-0 will-change-transform md:top-0 ${i === 0 ? "top-[44%]" : "top-0"}`}
            style={
              {
                opacity: i === 0 ? 1 : 0,
                transformOrigin: "var(--ox) var(--oy)",
              } as React.CSSProperties
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              data-shot-img
              src={photoSrc(s.id, "full")}
              srcSet={`${photoSrc(s.id, "800")} 800w, ${photoSrc(s.id, "full")} ${photos[s.id].w}w`}
              sizes="100vw"
              alt={i === 0 ? photos[s.id].alt : ""}
              aria-hidden={i === 0 ? undefined : true}
              width={photos[s.id].w}
              height={photos[s.id].h}
              fetchPriority={i === 0 ? "high" : "low"}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              className="h-full w-full object-cover"
              style={{ objectPosition: `var(--fx) ${s.fy}%` }}
            />
            <style>{`[data-shot]:nth-of-type(${i + 1}){--fx:${s.mfx}%;--ox:${s.mox}%;--oy:${s.moy}%}@media (min-width: 768px){[data-shot]:nth-of-type(${i + 1}){--fx:${s.fx}%;--ox:${s.ox}%;--oy:${s.oy}%}}`}</style>
          </div>
        ))}

        {/* Sombras: en celular funde la foto con el titular de arriba; en escritorio oscurece la calle para el texto */}
        <div
          data-top-shade
          className="pointer-events-none absolute inset-0 [background:linear-gradient(180deg,#0b1220_0%,#0b1220_43%,rgba(11,18,32,0)_56%,rgba(11,18,32,0)_80%,rgba(11,18,32,0.6)_100%)] md:[background:linear-gradient(180deg,rgba(11,18,32,0.55)_0%,rgba(11,18,32,0)_22%,rgba(11,18,32,0)_55%,rgba(11,18,32,0.75)_78%,rgba(11,18,32,0.95)_100%)]"
        />
        {/* Escritorio: oscurece la esquina inferior izquierda para que el titular se lea sobre la foto */}
        <div
          data-top-shade
          className="pointer-events-none absolute inset-0 max-md:hidden [background:radial-gradient(ellipse_70%_75%_at_0%_100%,rgba(11,18,32,0.96)_0%,rgba(11,18,32,0.85)_40%,rgba(11,18,32,0)_75%)]"
        />
        <div data-intro-dark className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
        <div data-shade className="pointer-events-none absolute inset-0 bg-ink opacity-0" />

        <div data-copy className="relative z-10 mx-auto max-w-7xl px-5 pt-[5.5rem] text-center sm:px-8 md:absolute md:inset-x-0 md:bottom-[clamp(2.5rem,7vh,4.5rem)] md:pt-0 md:text-left">
          <div data-fade>
            <Eyebrow className="text-white/90 [text-shadow:0_1px_3px_rgba(0,0,0,0.8)]">
              Shushufindi <span className="max-sm:hidden">· Sucumbíos </span>· Ecuador
            </Eyebrow>
          </div>
          <h1 className="mx-auto mt-3 max-w-3xl font-wide text-[clamp(2.4rem,5.6vw,5rem)] md:mx-0 font-extrabold leading-[0.94] tracking-[-0.035em] [text-shadow:0_2px_4px_rgba(0,0,0,0.6),0_8px_40px_rgba(0,0,0,0.7)]">
            <span className="block overflow-hidden pb-[0.06em]">
              {words1.map((w) => (
                <span key={w} data-word className="mr-[0.22em] inline-block">
                  {w}
                </span>
              ))}
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              {words2.map((w) => (
                <span key={w} data-word className={`mr-[0.22em] inline-block ${w === "casa." ? "text-wasi" : ""}`}>
                  {w}
                </span>
              ))}
            </span>
          </h1>
          <p data-fade className="mx-auto mt-3 max-w-xl text-[clamp(0.95rem,1.4vw,1.15rem)] leading-relaxed text-white/85 md:mx-0 [text-shadow:0_1px_3px_rgba(0,0,0,0.8)]">
            Material eléctrico, iluminación LED y paneles solares en Shushufindi
            <span className="max-sm:hidden">, con asesoría e instalación por personal calificado</span>.
          </p>
          <div data-fade className="mt-5 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <Magnetic>
              <Button href="/catalogo">Ver catálogo</Button>
            </Magnetic>
            <Magnetic>
              <Button
                href={waLink("Hola WASI Electricidad, quisiera hacer una consulta.")}
                external
                variant="ghost"
                icon="whatsapp"
                className="text-white"
              >
                Consultar por WhatsApp
              </Button>
            </Magnetic>
          </div>
          {/* Datos verificados: servicio, alcance solar y marca confirmada */}
          <ul data-fade className="mt-7 hidden max-w-3xl flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-5 text-sm text-white/80 md:flex">
            <li className="inline-flex items-center gap-2">
              <BadgeCheck className="size-4 text-casa-soft" /> Asesoría y cotización sin costo
            </li>
            <li className="inline-flex items-center gap-2">
              <SunMedium className="size-4 text-sun" /> Instalación solar en comunidades lejanas
            </li>
            <li className="inline-flex items-center gap-2">
              <Lightbulb className="size-4 text-wasi" /> Iluminación LED Sylvania
            </li>
          </ul>
        </div>

        <div data-cue className="absolute bottom-4 left-1/2 z-10 md:left-auto md:right-8 md:translate-x-0 flex -translate-x-1/2 flex-col items-center gap-2 text-white/70">
          <span className="font-mono text-[0.65rem] uppercase tracking-[0.3em]">Desliza y entra</span>
          <span className="relative h-8 w-px overflow-hidden bg-white/25">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_1.6s_ease-in-out_infinite] bg-wasi" />
          </span>
        </div>
      </section>
    </div>
  );
}
