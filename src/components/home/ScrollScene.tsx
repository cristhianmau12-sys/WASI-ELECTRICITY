"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = { scene: "entrada" | "solar"; className: string; children: ReactNode };

export function ScrollScene({ scene, className, children }: Props) {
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
          const hero = scene === "entrada";
          const timeline = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger, scrub: true,
              start: hero ? "top top" : "top 65%",
              end: hero ? "bottom bottom" : () => "bottom " + Math.min(innerHeight, find("[data-stage]")[0].offsetHeight + 84) + "px",
            },
          });
          if (hero) {
            timeline.to(find("[data-camera]"), { scale: 1.23, duration: 1 }, 0)
              .to(find("[data-veil]"), { opacity: 0, duration: .18 }, 0)
              .fromTo(find("[data-flare]"), { xPercent: -38 }, { opacity: 1, xPercent: -8, duration: .15 }, 0)
              .to(find("[data-flare]"), { opacity: 0, xPercent: 23, duration: .22 }, .15);
          } else {
            timeline.from(find("[data-sun]"), { y: 35, opacity: .25 })
              .from(find("[data-panel]"), { opacity: 0 })
              .from(find("[data-charge]"), { scaleX: 0, transformOrigin: "left center", duration: 1 })
              .from(find("[data-inverter]"), { opacity: 0, duration: .2 }, 1.4)
              .from(find("[data-lights]"), { opacity: 0, stagger: .34, duration: .35 });
          }
        });
      });
    }, { rootMargin: "300px" });
    observer.observe(trigger);
    return () => {
      cancelled = true;
      observer.disconnect();
      revert?.();
    };
  }, [scene]);
  return <section ref={root} className={className}>{children}</section>;
}
