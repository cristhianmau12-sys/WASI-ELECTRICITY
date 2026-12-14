"use client";

import { SplitHeading } from "@/components/motion/SplitHeading";
import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/data/catalog";
import { Illustration } from "@/components/ui/Illustration";
import { photoSrc } from "@/data/photos";
import { Eyebrow } from "@/components/ui/Button";
import { gsap, MQ, useGSAP } from "@/components/motion/gsap";

export function Categories() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from("[data-cat]", {
          y: 50,
          opacity: 0,
          stagger: 0.06,
          duration: 0.9,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-cat-grid]", start: "top 88%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="categorias"
      className="relative z-10 min-h-[100svh] rounded-t-[2rem] bg-ink py-[clamp(3rem,6vw,5rem)] text-white shadow-[0_-40px_80px_-20px_rgba(0,0,0,0.55)] motion-safe:-mt-[100svh] sm:rounded-t-[3rem]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow className="text-white/60">Catálogo</Eyebrow>
            <SplitHeading className="mt-4 max-w-2xl font-wide text-[clamp(2rem,4.6vw,3.6rem)] font-extrabold leading-[0.98]">
              ¿Qué necesitas? <span className="text-wasi">Elige una categoría.</span>
            </SplitHeading>
          </div>
          <Link href="/catalogo" className="group inline-flex items-center gap-2 font-semibold text-white/80 hover:text-white">
            Ver catálogo completo
            <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div data-cat-grid className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/catalogo/${c.slug}`}
              data-cat
              className="group relative flex min-h-[11rem] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-ink-2 p-5 transition-colors duration-300 hover:border-wasi/60 hover:bg-ink-3 sm:min-h-[13rem] sm:p-6"
            >
              {c.photo && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoSrc(c.photo, "800")}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-90"
                  />
                  <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,18,32,0.15)_0%,rgba(11,18,32,0.85)_75%)]" />
                </>
              )}
              <div className="relative flex items-start justify-between gap-2">
                {!c.photo && (
                  <Illustration name={c.illustration} className="size-12 text-wasi sm:size-14" strokeWidth={1.8} />
                )}
                {!c.verified && (
                  <span className="ml-auto rounded-full bg-black/50 px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-widest text-white/70 backdrop-blur-sm">
                    Por confirmar
                  </span>
                )}
              </div>
              <div className="relative">
                <h3 className="font-wide text-lg font-bold leading-tight sm:text-xl">{c.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-white/55 sm:text-sm">{c.short}</p>
              </div>
              <ArrowUpRight className="absolute right-4 bottom-4 size-4 text-white/30 transition group-hover:text-wasi" />
            </Link>
          ))}
          <Link
            href="/catalogo"
            data-cat
            className="group flex min-h-[11rem] flex-col justify-between rounded-2xl bg-wasi-deep p-5 text-white transition hover:bg-wasi-deeper sm:min-h-[13rem] sm:p-6"
          >
            <ArrowUpRight className="size-8 transition group-hover:-translate-y-1 group-hover:translate-x-1" />
            <span className="font-wide text-lg font-bold leading-tight sm:text-xl">Ver todo el catálogo</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
