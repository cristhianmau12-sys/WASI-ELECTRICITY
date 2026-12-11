"use client";

import { useRef } from "react";
import { SplitText } from "gsap/SplitText";
import { gsap, MQ, useGSAP } from "./gsap";

gsap.registerPlugin(SplitText);

/** Título que aparece línea por línea desde una máscara al entrar en pantalla. */
export function SplitHeading({
  as: Tag = "h2",
  className,
  children,
  id,
}: {
  as?: "h1" | "h2";
  className?: string;
  children: React.ReactNode;
  id?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        let split: SplitText | undefined;
        let cancelled = false;
        (document.fonts?.ready ?? Promise.resolve()).then(() => {
          if (cancelled || !ref.current) return;
          split = SplitText.create(ref.current, { type: "lines", mask: "lines", linesClass: "split-line" });
          gsap.from(split.lines, {
            yPercent: 110,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.09,
            scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
          });
        });
        return () => {
          cancelled = true;
          split?.revert();
        };
      });
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}
