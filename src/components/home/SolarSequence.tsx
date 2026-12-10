"use client";

import { useRef } from "react";
import { Button, Eyebrow } from "@/components/ui/Button";
import { gsap, MQ, useGSAP } from "@/components/motion/gsap";
import { quoteRequest } from "@/lib/whatsapp";

const steps = [
  { k: "01", t: "Capta", d: "Los paneles reciben la luz del sol sobre tu techo." },
  { k: "02", t: "Convierte", d: "El sistema transforma esa energía en electricidad para tu hogar o negocio." },
  { k: "03", t: "Ilumina", d: "Tu casa tiene luz, incluso en tiempos difíciles." },
  { k: "04", t: "Cotiza sin costo", d: "Te asesoramos y nuestro equipo realiza la instalación." },
];

const panels = Array.from({ length: 8 }, (_, i) => i);

export function SolarSequence() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: isDesktop ? "+=200%" : "+=160%",
            scrub: true,
            pin: true,
            anticipatePin: 1,
          },
        });
        const stepEls = gsap.utils.toArray<HTMLElement>("[data-step]");
        const setStep = (i: number) => {
          stepEls.forEach((el, j) => el.toggleAttribute("data-active", j === i));
        };
        setStep(0);

        tl.set({}, { onUpdate: () => {} })
          .fromTo("[data-sun]", { rotate: -78 }, { rotate: 0, duration: 4 }, 0)
          .fromTo("[data-day]", { opacity: 0 }, { opacity: 1, duration: 3 }, 0)
          .to("[data-stars]", { opacity: 0, duration: 1.5 }, 0)
          .call(() => setStep(0), [], 0.01)
          .to("[data-panel]", { fill: "#2f8cff", stagger: 0.12, duration: 0.5 }, 0.6)
          .to("[data-sheen]", { x: 260, duration: 1.4, ease: "power1.inOut" }, 1.2)
          .call(() => setStep(1), [], 1.3)
          .fromTo("[data-flow]", { strokeDashoffset: 0 }, { strokeDashoffset: -240, duration: 2.6 }, 1.4)
          .fromTo("[data-wire]", { opacity: 0.15 }, { opacity: 1, duration: 0.4 }, 1.4)
          .to("[data-inverter]", { fill: "#f2601c", duration: 0.4 }, 1.8)
          .call(() => setStep(2), [], 2.3)
          .to("[data-window]", { fill: "#ffc070", stagger: 0.1, duration: 0.4 }, 2.4)
          .to("[data-house-glow]", { opacity: 1, duration: 0.8 }, 2.5)
          .call(() => setStep(3), [], 3.2)
          .from("[data-cta]", { y: 30, opacity: 0, duration: 0.6 }, 3.3)
          .to({}, { duration: 0.6 });

        // Mantener sincronizados los pasos al retroceder
        tl.eventCallback("onUpdate", () => {
          const t = tl.time();
          setStep(t < 1.3 ? 0 : t < 2.3 ? 1 : t < 3.2 ? 2 : 3);
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-ink text-white lg:h-screen">
      <div className="mx-auto grid h-full max-w-7xl items-center gap-8 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-0">
        <div className="order-2 lg:order-1 lg:col-span-5">
          <Eyebrow className="text-white/60">Energía solar</Eyebrow>
          <h2 className="mt-4 font-wide text-[clamp(2rem,4.6vw,3.8rem)] font-black leading-[0.95]">
            Tu propia energía, <span className="text-wasi">directo del sol.</span>
          </h2>
          <ol className="relative mt-8 space-y-1">
            {steps.map((s) => (
              <li
                key={s.k}
                data-step
                className="group grid grid-cols-[3rem_1fr] gap-x-2 rounded-2xl p-3 opacity-35 transition-all duration-500 data-[active]:bg-white/[0.05] data-[active]:opacity-100 max-lg:hidden max-lg:data-[active]:grid"
              >
                <span className="font-mono text-sm text-wasi">{s.k}</span>
                <div>
                  <p className="font-wide text-lg font-extrabold">{s.t}</p>
                  <p className="text-sm text-white/65">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div data-cta className="mt-6 flex flex-wrap gap-3">
            <Button href={quoteRequest("un sistema de paneles solares")} external variant="primary" icon="whatsapp">
              Cotizar sin costo
            </Button>
            <Button href="/energia-solar" variant="ghost" className="text-white">
              Saber más
            </Button>
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-7">
          <SolarScene />
        </div>
      </div>
    </section>
  );
}

export function SolarScene() {
  return (
    <svg viewBox="0 0 800 560" className="w-full overflow-visible" role="img" aria-label="Ilustración: el sol carga los paneles del techo y la casa se ilumina">
      <defs>
        <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c1220" />
          <stop offset="1" stopColor="#1b1f2a" />
        </linearGradient>
        <linearGradient id="day" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3f8fe8" />
          <stop offset="0.7" stopColor="#9fd0ff" />
          <stop offset="1" stopColor="#ffd9a8" />
        </linearGradient>
        <radialGradient id="sunGlow">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.35" stopColor="#ffb43d" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff8a3d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="houseGlow">
          <stop offset="0" stopColor="#ffb055" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffb055" stopOpacity="0" />
        </radialGradient>
        <clipPath id="sky">
          <rect width="800" height="560" rx="28" />
        </clipPath>
        <clipPath id="roofClip">
          <path d="M250 300 360 210h250l70 90Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#sky)">
        <rect width="800" height="560" fill="url(#night)" />
        <rect data-day width="800" height="560" fill="url(#day)" opacity="0" />
        <g data-stars fill="#fff" opacity="0.7">
          {[[80, 60], [180, 120], [300, 50], [520, 90], [650, 40], [720, 140], [420, 30], [610, 170]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={1.6} />
          ))}
        </g>
        <g data-sun style={{ transformOrigin: "400px 600px" }}>
          <circle cx="400" cy="140" r="110" fill="url(#sunGlow)" />
          <circle cx="400" cy="140" r="38" fill="#ffe08a" />
        </g>
        {/* Suelo */}
        <path d="M0 470 C200 440 600 445 800 470 V560 H0Z" fill="#14181f" />
        <ellipse data-house-glow cx="470" cy="400" rx="300" ry="170" fill="url(#houseGlow)" opacity="0" />
        {/* Casa */}
        <path d="M280 300h370v170H280Z" fill="#1d222b" stroke="#2e3540" strokeWidth="2" />
        <path d="M250 300 360 210h250l70 90Z" fill="#2a303a" />
        <g clipPath="url(#roofClip)">
          {panels.map((i) => {
            const col = i % 4;
            const row = Math.floor(i / 4);
            const x0 = 330 + col * 66 + row * 22;
            const y0 = 226 + row * 34;
            return (
              <path
                key={i}
                data-panel
                d={`M${x0} ${y0}h58l12 28h-58Z`}
                fill="#1c2633"
                stroke="#8cc2ff"
                strokeOpacity="0.5"
                strokeWidth="1.5"
              />
            );
          })}
          <rect data-sheen x="200" y="200" width="40" height="120" fill="#fff" opacity="0.35" transform="skewX(-20)" />
        </g>
        {/* Ventanas y puerta */}
        {[[310, 335], [560, 335]].map(([x, y], i) => (
          <rect key={i} data-window x={x} y={y} width="60" height="50" rx="4" fill="#0f1217" stroke="#3a414c" strokeWidth="2" />
        ))}
        <rect data-window x="440" y="370" width="50" height="100" rx="4" fill="#0f1217" stroke="#3a414c" strokeWidth="2" />
        {/* Cableado */}
        <path data-wire d="M650 290 V330 H700 V430" stroke="#f2601c" strokeWidth="4" fill="none" opacity="0.15" />
        <path
          data-flow
          d="M650 290 V330 H700 V430"
          stroke="#ffd29a"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="6 18"
          fill="none"
        />
        <rect data-inverter x="684" y="420" width="34" height="44" rx="6" fill="#2a303a" stroke="#3a414c" strokeWidth="2" />
        <path d="M697 432l-5 9h6l-4 9 9-12h-6l4-6Z" fill="#fff" />
      </g>
    </svg>
  );
}
