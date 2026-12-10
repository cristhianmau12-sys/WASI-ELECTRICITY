"use client";

import { useRef } from "react";
import { Facade } from "./Facade";
import { Button, Eyebrow } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import { gsap, MQ, useGSAP } from "@/components/motion/gsap";
import { waLink } from "@/lib/whatsapp";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);

        // 1. Encendido del rótulo
        const intro = gsap.timeline({ defaults: { ease: "power2.out" } });
        intro
          .set(q("[data-letter]"), { opacity: 0.12 })
          .set(q("[data-fascia]"), { filter: "brightness(0.25) saturate(0.6)" })
          .set(q("[data-interior]"), { opacity: 0.08 })
          .set(q("[data-sign-icon]"), { opacity: 0.1 })
          .from(q("[data-word]"), { yPercent: 110, duration: 1.2, stagger: 0.07, ease: "expo.out" }, 0.1)
          .from(q("[data-fade]"), { y: 24, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out" }, 0.5)
          .to(q("[data-fascia]"), { filter: "brightness(1) saturate(1)", duration: 0.5, ease: "steps(3)" }, 0.6)
          .to(
            q("[data-letter]"),
            {
              keyframes: [{ opacity: 1, duration: 0.05 }, { opacity: 0.3, duration: 0.06 }, { opacity: 1, duration: 0.08 }],
              stagger: { each: 0.05, from: "start" },
            },
            0.7,
          )
          .to(q("[data-sign-icon]"), { keyframes: [{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], duration: 0.35 }, 1.3)
          .to(q("[data-interior]"), { opacity: 1, duration: 0.9, stagger: 0.12, ease: "power1.inOut" }, 1.35)
          .from(q("[data-cue]"), { opacity: 0, y: 10, duration: 0.8 }, 1.8);

        // 2. Al hacer scroll, la cámara entra al local
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top top", end: "+=120%", scrub: true, pin: true, anticipatePin: 1 },
        });
        tl.to(q("[data-copy]"), { y: -140, opacity: 0, ease: "power2.in", duration: 0.35 }, 0)
          .to(q("[data-cue]"), { opacity: 0, duration: 0.1 }, 0)
          .to(q("[data-facade]"), { scale: 7, ease: "power1.in", duration: 1 }, 0.05)
          .to(q("[data-bg-glow]"), { opacity: 1, duration: 0.6 }, 0.1)
          .to(q("[data-flash]"), { opacity: 1, duration: 0.45, ease: "none" }, 0.6);
      });
    },
    { scope: root },
  );

  const words1 = ["La", "energía"];
  const words2 = ["llega", "a", "casa."];

  return (
    <section ref={root} className="grain relative h-[100svh] min-h-[620px] overflow-hidden bg-ink text-white">
      <div
        data-bg-glow
        className="pointer-events-none absolute inset-0 opacity-70 [background:radial-gradient(ellipse_70%_55%_at_50%_100%,rgba(242,96,28,0.35),transparent_70%)]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] [background:linear-gradient(transparent,rgba(10,12,15,0.9)),repeating-linear-gradient(90deg,rgba(255,255,255,0.04)_0_1px,transparent_1px_80px)] [mask-image:linear-gradient(transparent,#000)]" />

      <div data-copy className="relative z-10 mx-auto max-w-7xl px-5 pt-[clamp(6.5rem,14vh,9rem)] text-center sm:px-8">
        <div data-fade>
          <Eyebrow className="text-white/70">Shushufindi <span className="max-sm:hidden">· Sucumbíos </span>· Ecuador</Eyebrow>
        </div>
        <h1 className="mx-auto mt-5 max-w-5xl font-wide text-[clamp(2.4rem,7.4vw,6rem)] font-black leading-[0.92] tracking-[-0.02em]">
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
        <p data-fade className="mx-auto mt-5 max-w-xl text-[clamp(1rem,1.6vw,1.2rem)] text-white/70">
          Material eléctrico, iluminación, paneles solares y asistencia técnica profesional, con la atención cordial de
          siempre.
        </p>
        <div data-fade className="mt-7 flex flex-wrap items-center justify-center gap-3">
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
      </div>

      <div data-facade className="absolute inset-x-0 bottom-[clamp(3.5rem,9vh,6rem)] origin-[50%_66%] will-change-transform">
        <Facade />
      </div>

      <div data-cue className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-white/50">
        <span className="font-mono text-[0.65rem] uppercase tracking-[0.3em]">Desliza</span>
        <span className="relative h-8 w-px overflow-hidden bg-white/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_1.6s_ease-in-out_infinite] bg-wasi" />
        </span>
      </div>

      <div data-flash className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_50%_60%,#fff6e6_0%,var(--color-paper)_60%)] opacity-0" />
    </section>
  );
}
