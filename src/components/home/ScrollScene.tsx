"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = { className: string; children: ReactNode };

export function ScrollScene({ className, children }: Props) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const trigger = root.current!;
    let cancelled = false;
    let revert: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import("@/components/motion/gsap").then(({ gsap, MQ }) => {
        if (cancelled) return;
        const media = gsap.matchMedia();
        revert = () => media.revert();
        media.add(MQ.motion, () => {
          const find = gsap.utils.selector(trigger);
          gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: find("svg")[0], scrub: true, start: "top 90%", end: "center 54%" },
          })
            .from(find("[data-sun]"), { y: 35, opacity: 0.2 })
            .from(find("[data-panel]"), { opacity: 0 })
            .from(find("[data-charge]"), { scaleX: 0, transformOrigin: "left center" })
            .from(find("[data-power]"), { x: -112, opacity: 0 }, "<")
            .from(find("[data-lights]"), { opacity: 0 });
        });
      });
    }, { rootMargin: "300px" });
    observer.observe(trigger);
    return () => {
      cancelled = true;
      observer.disconnect();
      revert?.();
    };
  }, []);
  return <section ref={root} className={className}>{children}</section>;
}
