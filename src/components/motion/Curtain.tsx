"use client";

import { useRef } from "react";
import { gsap, MQ, useGSAP } from "./gsap";

const colors = { ink: "#0a0c0f", paper: "#faf7f2" };

/**
 * Transición entre secciones: la sección nueva entra como una tarjeta
 * redondeada y más angosta que se expande hasta ocupar toda la pantalla,
 * mientras su contenido sube con un leve desplazamiento.
 * El fondo exterior usa el color de la sección anterior para que el cambio se lea.
 */
export function Curtain({
  from,
  children,
  lift = false,
}: {
  from: keyof typeof colors;
  children: React.ReactNode;
  /** false si contiene secciones ancladas: un transform en un ancestro rompe el anclaje. */
  lift?: boolean;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const isDesktop = window.matchMedia("(min-width: 768px)").matches;
                const radius = isDesktop ? 48 : 28;
        gsap.fromTo(
          inner.current,
          { clipPath: `inset(0% 0% 0% 0% round ${radius}px ${radius}px 0px 0px)` },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)",
            ease: "none",
            // Terminada la transición (ya suavizada), sin recorte: así no se repinta todo el bloque en cada cuadro.
            onComplete: () => gsap.set(inner.current, { clipPath: "none" }),
            scrollTrigger: {
              trigger: outer.current,
              start: "top bottom",
              end: "top top",
              scrub: 0.6,
            },
          },
        );
        if (!lift) return;
        gsap.fromTo(
          inner.current!.querySelector("[data-curtain-content]"),
          { y: isDesktop ? 120 : 60 },
          {
            y: 0,
            ease: "none",
            // Terminada la transición (ya suavizada), sin recorte: así no se repinta todo el bloque en cada cuadro.
            onComplete: () => gsap.set(inner.current, { clipPath: "none" }),
            scrollTrigger: { trigger: outer.current, start: "top bottom", end: "top top", scrub: 0.6 },
          },
        );
      });
    },
    { scope: outer, dependencies: [lift] },
  );

  return (
    <div ref={outer} style={{ background: colors[from] }}>
      <div ref={inner}>
        <div data-curtain-content>{children}</div>
      </div>
    </div>
  );
}
