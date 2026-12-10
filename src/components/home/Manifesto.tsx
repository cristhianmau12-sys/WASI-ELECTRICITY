"use client";

import { useRef } from "react";
import { Eyebrow } from "@/components/ui/Button";
import { gsap, MQ, useGSAP } from "@/components/motion/gsap";
import { WasiMark } from "@/components/ui/Logo";

const text =
  "Somos tu destino para soluciones eléctricas confiables en Shushufindi. Ofrecemos atención cordial, asistencia técnica profesional y una amplia selección de productos de calidad.";
const highlight = new Set(["confiables", "cordial,", "técnica", "profesional", "calidad."]);

export function Manifesto() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          "[data-w]",
          { opacity: 0.12 },
          {
            opacity: 1,
            stagger: 0.05,
            ease: "none",
            scrollTrigger: { trigger: "[data-text]", start: "top 80%", end: "bottom 45%", scrub: true },
          },
        );
        gsap.from("[data-kichwa]", {
          scale: 0.85,
          opacity: 0,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-kichwa]", start: "top 85%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative bg-paper py-[clamp(5rem,14vw,11rem)]">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <Eyebrow className="text-ink/60">Quiénes somos</Eyebrow>
        </div>
        <div className="lg:col-span-9">
          <p data-text className="font-wide text-[clamp(1.6rem,3.6vw,3.2rem)] font-bold leading-[1.12] tracking-[-0.01em] text-balance">
            {text.split(" ").map((w, i) => (
              <span key={i} data-w className={`inline-block pr-[0.25em] ${highlight.has(w) ? "text-wasi" : ""}`}>
                {w}
              </span>
            ))}
          </p>
          <div
            data-kichwa
            className="mt-12 inline-flex items-center gap-5 rounded-2xl border border-ink/10 bg-white p-4 pr-7 shadow-[0_20px_60px_-30px_rgba(10,12,15,0.35)]"
          >
            <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-wasi text-white">
              <WasiMark className="size-10" />
            </span>
            <p className="text-ink/75">
              <span className="font-wide text-lg font-extrabold text-ink">Wasi</span>{" "}
              <span className="font-mono text-xs uppercase tracking-widest text-ink/45">kichwa</span>
              <br />
              significa <strong className="text-ink">casa</strong>. Por eso nuestro símbolo es una casa con energía.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
