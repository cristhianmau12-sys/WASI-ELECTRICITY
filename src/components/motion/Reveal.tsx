"use client";

import { useRef } from "react";
import { gsap, MQ, useGSAP } from "./gsap";

/** Revela a sus hijos directos marcados con [data-reveal] al entrar en pantalla. */
export function Reveal({
  children,
  className,
  as: Tag = "div",
  stagger = 0.08,
  y = 40,
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section" | "ul" | "header";
  stagger?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const els = ref.current!.querySelectorAll("[data-reveal]");
        gsap.from(els.length ? els : ref.current!, {
          y,
          opacity: 0,
          duration: 1.1,
          ease: "expo.out",
          stagger,
          scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
        });
      });
    },
    { scope: ref },
  );
  const Comp = Tag as "div";
  return (
    <Comp ref={ref} className={className}>
      {children}
    </Comp>
  );
}
