"use client";

import { useRef } from "react";
import { WasiMark } from "@/components/ui/Logo";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/components/motion/gsap";

const words = ["Material eléctrico", "Iluminación LED", "Energía solar", "Asistencia técnica", "Cotización sin costo", "Shushufindi"];

/** Franja tipográfica cuya velocidad y dirección responden al scroll. */
export function Marquee({ tone = "orange" }: { tone?: "orange" | "dark" }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const track = root.current!.querySelector("[data-track]")!;
        const loop = gsap.to(track, { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const v = self.getVelocity() / 300;
            gsap.to(loop, { timeScale: (self.direction || 1) * Math.max(1, Math.min(Math.abs(v), 6)), duration: 0.3, overwrite: true });
            gsap.to(loop, { timeScale: self.direction || 1, duration: 1.2, delay: 0.3 });
          },
        });
        return () => st.kill();
      });
    },
    { scope: root },
  );
  const items = [...words, ...words];
  return (
    // La franja va girada y ampliada: sus esquinas sobresalen del ancho de la pantalla y
    // generaban scroll horizontal. `overflow-x: clip` las recorta sin cortar el giro vertical.
    <div className="overflow-x-clip">
      <div
        ref={root}
        aria-hidden="true"
        className={`overflow-hidden py-5 ${tone === "orange" ? "bg-wasi-deep text-white" : "bg-ink text-white"} -rotate-1 scale-[1.02]`}
      >
        <div data-track className="flex w-max">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {items.map((w, i) => (
                <span key={`${k}-${i}`} className="flex items-center gap-6 px-6 font-wide text-[clamp(1.4rem,3vw,2.4rem)] font-black uppercase">
                  {w}
                  <WasiMark className="size-7 opacity-70" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
