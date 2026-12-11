"use client";

import { useRef } from "react";
import { gsap, MQ, useGSAP } from "@/components/motion/gsap";
import { photos, photoSrc, type PhotoId } from "@/data/photos";
import { cn } from "@/lib/cn";

type Props = {
  id: PhotoId;
  className?: string;
  /** Parallax interno de la foto mientras se hace scroll. */
  parallax?: boolean;
  /** Revelado con cortina al entrar en pantalla. */
  reveal?: boolean;
  priority?: boolean;
  sizes?: string;
  /** object-position de la imagen (por defecto, centrada). */
  position?: string;
  children?: React.ReactNode;
};

/** Foto editorial a sangre: recorte cover, parallax suave y revelado por máscara. */
export function Photo({ id, className, parallax = true, reveal = true, priority, sizes = "100vw", position, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const p = photos[id];

  useGSAP(
    () => {
      const el = root.current!;
      const img = el.querySelector("img")!;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        if (reveal) {
          gsap.fromTo(
            el,
            { clipPath: "inset(18% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "top 45%", scrub: 0.6 },
            },
          );
        }
        if (parallax) {
          gsap.fromTo(
            img,
            { yPercent: -7 },
            {
              yPercent: 7,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
            },
          );
        }
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={cn("relative overflow-hidden bg-ink-3", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoSrc(id)}
        srcSet={`${photoSrc(id, "800")} 800w, ${photoSrc(id)} ${p.w}w`}
        sizes={sizes}
        width={p.w}
        height={p.h}
        alt={p.alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        style={position ? { objectPosition: position } : undefined}
        className={cn("absolute inset-0 h-full w-full object-cover", parallax && "scale-[1.16]")}
      />
      {children}
    </div>
  );
}
