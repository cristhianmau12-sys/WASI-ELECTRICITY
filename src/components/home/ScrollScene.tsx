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
              trigger: hero ? trigger : find("svg")[0], scrub: true,
              start: hero ? "top top" : "top 90%",
              end: hero ? "bottom bottom" : "center 54%",
            },
          });
          if (hero) {
            timeline.to(find("[data-camera]"), { scale: 1.65, duration: 1 })
              .to(find("[data-copy]"), { autoAlpha: 0, duration: 0.42 }, 0);
          } else {
            timeline.from(find("[data-sun]"), { y: 35, opacity: 0.2 })
              .from(find("[data-panel]"), { opacity: 0 })
              .from(find("[data-charge]"), { scaleX: 0, transformOrigin: "left center" })
              .from(find("[data-power]"), { x: -112, opacity: 0 }, "<")
              .from(find("[data-lights]"), { opacity: 0 });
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
