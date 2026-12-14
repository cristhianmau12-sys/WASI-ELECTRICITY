"use client";

import Link from "next/link";
import { useId, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { Eyebrow } from "@/components/ui/Button";
import { gsap, MQ, useGSAP } from "@/components/motion/gsap";

function Bulb({ tone }: { tone: "led" | "warm" }) {
  const c = tone === "led" ? "#eaf4ff" : "#ffb35c";
  // id único: Featured también dibuja un degradado "warm" en la misma página.
  const id = `g-${tone}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 200 260" className="w-full overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="50%" cy="38%" r="60%">
          <stop offset="0" stopColor={c} stopOpacity="1" />
          <stop offset="0.6" stopColor={c} stopOpacity="0.55" />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="motion-reduce:opacity-100" data-halo cx="100" cy="92" r="150" fill={`url(#${id})`} opacity="0" />
      <path
        d="M100 18c-42 0-70 30-70 68 0 25 12 40 25 55 8 9 12 19 12 32h66c0-13 4-23 12-32 13-15 25-30 25-55 0-38-28-68-70-68Z"
        fill="rgba(255,255,255,0.04)"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="2.5"
      />
      <path className="motion-reduce:opacity-90" data-core d="M100 18c-42 0-70 30-70 68 0 25 12 40 25 55 8 9 12 19 12 32h66c0-13 4-23 12-32 13-15 25-30 25-55 0-38-28-68-70-68Z" fill={c} opacity="0" />
      {tone === "warm" ? (
        <path data-fil d="M84 170V120l8-14 8 16 8-16 8 14v50" fill="none" stroke="#5a3a20" strokeWidth="3" strokeLinejoin="round" />
      ) : (
        <path data-fil d="M76 118h48M86 134h28M100 118v52" fill="none" stroke="#3a4250" strokeWidth="3" strokeLinecap="round" />
      )}
      <path d="M66 182h68M70 198h60M76 214h48M86 230h28" stroke="#6b717c" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

export function LightingSequence() {
  const root = useRef<HTMLElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const n = { v: 0 };
        if (counter.current) counter.current.textContent = "0";
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "+=150%", scrub: 0.8, pin: true, anticipatePin: 1 },
        });
        const led = q("[data-bulb='led']")[0];
        const warm = q("[data-bulb='warm']")[0];
        tl.to(led.querySelector("[data-core]"), { opacity: 0.95, duration: 0.25, ease: "steps(4)" }, 0.5)
          .to(led.querySelector("[data-halo]"), { opacity: 1, scale: 1.15, transformOrigin: "50% 35%", duration: 0.8 }, 0.55)
          .to(q("[data-room-led]"), { opacity: 1, duration: 0.8 }, 0.55)
          .from(q("[data-copy-led]"), { opacity: 0, y: 30, duration: 0.5 }, 0.7)
          .to(n, { v: 96, duration: 0.9, onUpdate: () => counter.current && (counter.current.textContent = Math.round(n.v).toString()) }, 0.7)
          .to(warm.querySelector("[data-core]"), { opacity: 0.9, duration: 0.4 }, 1.7)
          .to(warm.querySelector("[data-fil]"), { stroke: "#fff3d0", duration: 0.3 }, 1.7)
          .to(warm.querySelector("[data-halo]"), { opacity: 1, scale: 1.2, transformOrigin: "50% 35%", duration: 0.8 }, 1.75)
          .to(q("[data-room-warm]"), { opacity: 1, duration: 0.8 }, 1.75)
          .from(q("[data-copy-warm]"), { opacity: 0, y: 30, duration: 0.5, ease: "power2.out" }, 1.9)
          .to({}, { duration: 0.8 });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-ink text-white lg:justify-start lg:pt-[14svh]">
      <div data-room-led className="pointer-events-none absolute inset-0 opacity-0 [background:radial-gradient(ellipse_45%_60%_at_28%_45%,rgba(200,225,255,0.22),transparent_70%)] motion-reduce:opacity-100" />
      <div data-room-warm className="pointer-events-none absolute inset-0 opacity-0 [background:radial-gradient(ellipse_45%_60%_at_72%_45%,rgba(255,150,60,0.25),transparent_70%)] motion-reduce:opacity-100" />

      <div className="relative mx-auto w-full max-w-7xl px-5 py-14 sm:px-8">
        <div data-head className="max-w-2xl">
          <Eyebrow className="text-white/60">Iluminación</Eyebrow>
          <h2 className="mt-4 font-wide text-[clamp(2rem,4.6vw,3.8rem)] font-extrabold tracking-[-0.03em] leading-[0.95]">
            La luz correcta <span className="text-wasi">para cada espacio.</span>
          </h2>
        </div>

        <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:mt-14 lg:gap-20">
          <div className="grid grid-cols-[minmax(0,7rem)_1fr] items-center gap-6 lg:grid-cols-[minmax(0,10rem)_1fr]">
            <div data-bulb="led">
              <Bulb tone="led" />
            </div>
            <div data-copy-led>
              <p className="font-mono text-xs uppercase tracking-widest text-casa-soft">LED · Sylvania</p>
              <p className="mt-2 font-wide text-[clamp(2.6rem,6vw,4.6rem)] font-black leading-none">
                ≈<span ref={counter}>96</span>
                <span className="ml-1 text-[0.4em] font-bold text-white/60">lm/W</span>
              </p>
              <p className="mt-2 text-white/65">Línea completa de 9 W a 80 W. Más luz, menos consumo.</p>
              <Link href="/producto/focos-led-sylvania" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-white hover:text-wasi">
                Ver focos LED <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-[minmax(0,7rem)_1fr] items-center gap-6 lg:grid-cols-[minmax(0,10rem)_1fr]">
            <div data-bulb="warm">
              <Bulb tone="warm" />
            </div>
            <div data-copy-warm>
              <p className="font-mono text-xs uppercase tracking-widest text-wasi-glow">Incandescente · 100 W</p>
              <p className="mt-2 font-wide text-[clamp(2rem,4.4vw,3.4rem)] font-black leading-none">“Pollo Pollero”</p>
              <p className="mt-2 text-white/65">Luz y calor para la crianza de tus aves.</p>
              <Link href="/producto/foco-pollo-pollero-100w" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-white hover:text-wasi">
                Ver producto <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
