"use client";

import { SplitHeading } from "@/components/motion/SplitHeading";
import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/data/catalog";
import { Illustration } from "@/components/ui/Illustration";
import { Eyebrow } from "@/components/ui/Button";
import { gsap, MQ, useGSAP } from "@/components/motion/gsap";

export function Categories() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.desktop, () => {
        const distance = () => track.current!.scrollWidth - window.innerWidth + 64;
        const tween = gsap.to(track.current, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: true,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>("[data-cat]").forEach((card) => {
          gsap.from(card.querySelectorAll("path,circle,rect"), {
            strokeDasharray: 400,
            strokeDashoffset: 400,
            duration: 1.4,
            ease: "power2.out",
            scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 85%", once: true },
          });
        });
        gsap.to("[data-progress]", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
        });
      });
      mm.add(MQ.mobile, () => {
        gsap.from("[data-cat]", {
          x: 60,
          opacity: 0,
          stagger: 0.08,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: track.current, start: "top 85%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-ink py-20 text-white lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0">
      <div className="mx-auto mb-10 flex w-full max-w-7xl flex-wrap items-end justify-between gap-6 px-5 sm:px-8 lg:mb-14">
        <div>
          <Eyebrow className="text-white/60">Catálogo</Eyebrow>
          <SplitHeading className="mt-4 max-w-2xl font-wide text-[clamp(2rem,5vw,4rem)] font-black leading-[0.95]">
            Todo para tu instalación, <span className="text-wasi">en un solo lugar.</span>
          </SplitHeading>
        </div>
        <Link href="/catalogo" className="group inline-flex items-center gap-2 font-semibold text-white/80 hover:text-white">
          Ver catálogo completo
          <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div
        ref={track}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:px-8 lg:w-max lg:snap-none lg:overflow-visible lg:pb-0 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]"
      >
        {categories.map((c, i) => (
          <Link
            key={c.slug}
            href={`/catalogo/${c.slug}`}
            data-cat
            className="group relative flex h-[22rem] w-[78vw] max-w-[22rem] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-ink-2 p-6 transition-colors duration-500 hover:border-wasi/60 sm:w-[20rem] lg:h-[26rem] lg:w-[22rem]"
          >
            <div className="flex items-start justify-between">
              <span className="font-mono text-xs text-white/40">{String(i + 1).padStart(2, "0")}</span>
              {!c.verified && (
                <span className="rounded-full border border-white/15 px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-widest text-white/50">
                  Por confirmar
                </span>
              )}
            </div>
            <Illustration
              name={c.illustration}
              className="mx-auto size-32 text-white/80 transition duration-700 group-hover:scale-110 group-hover:text-wasi lg:size-40"
              strokeWidth={1.8}
            />
            <div>
              <h3 className="font-wide text-2xl font-extrabold leading-tight">{c.name}</h3>
              <p className="mt-1 text-sm text-white/55">{c.short}</p>
            </div>
            <span className="pointer-events-none absolute -bottom-24 -right-24 size-56 rounded-full bg-wasi/0 blur-3xl transition-colors duration-700 group-hover:bg-wasi/30" />
          </Link>
        ))}
        <div className="hidden w-[10vw] shrink-0 lg:block" />
      </div>

      <div className="mx-auto mt-10 hidden h-px w-full max-w-7xl bg-white/10 px-8 lg:block">
        <div data-progress className="h-px origin-left scale-x-0 bg-wasi" />
      </div>
    </section>
  );
}
