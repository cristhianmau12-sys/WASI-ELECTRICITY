"use client";

import { useRef } from "react";
import { Button, Eyebrow } from "@/components/ui/Button";
import { gsap, MQ, useGSAP } from "@/components/motion/gsap";
import { quoteRequest } from "@/lib/whatsapp";

const steps = [
  { k: "01", t: "Llegamos", d: "Por carretera y por río, hasta comunidades a horas de la última vía." },
  { k: "02", t: "Capta y almacena", d: "Los paneles reciben el sol y el sistema puede cargar una batería." },
  { k: "03", t: "Ilumina", d: "Con batería, tu casa sigue con luz cuando cae la noche." },
  { k: "04", t: "Cotiza sin costo", d: "Evaluamos tu consumo y nuestro personal calificado lo instala." },
];

const panels = Array.from({ length: 8 }, (_, i) => i);

export function SolarSequence() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
        // En escritorio la escena queda anclada; en celular avanza con el scroll sin anclar,
        // para que el título y los pasos siempre queden a la vista.
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: isDesktop
            ? { trigger: root.current, start: "top top", end: "+=220%", scrub: 0.8, pin: true, anticipatePin: 1 }
            : { trigger: "[data-scene]", start: "top 80%", end: "bottom 20%", scrub: 0.8 },
        });
        const stepEls = gsap.utils.toArray<HTMLElement>("[data-step]");
        const setStep = (i: number) => stepEls.forEach((el, j) => el.toggleAttribute("data-active", j === i));
        setStep(0);

        tl
          // Amanece
          .fromTo("[data-sun]", { rotate: -80 }, { rotate: 0, duration: 1.6 }, 0)
          .fromTo("[data-day]", { opacity: 0 }, { opacity: 1, duration: 1.4 }, 0)
          .fromTo("[data-stars]", { opacity: 0.8 }, { opacity: 0, duration: 0.8 }, 0)
          .fromTo("[data-clouds]", { opacity: 0 }, { opacity: 1, duration: 1 }, 0.3)
          // La canoa con los paneles cruza el río y llega a la comunidad
          .fromTo("[data-boat]", { x: -330 }, { x: 0, duration: 1.3, ease: "power1.out" }, 0)
          .fromTo("[data-wake]", { opacity: 0.8 }, { opacity: 0, duration: 0.4 }, 1.1)
          // Los paneles se cargan
          .to("[data-panel]", { fill: "#2f7be0", stagger: 0.08, duration: 0.4 }, 0.7)
          .fromTo("[data-sheen]", { x: -60 }, { x: 320, duration: 1, ease: "power1.inOut" }, 1.0)
          .fromTo("[data-glint]", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.1, duration: 0.3 }, 1.1)
          .to("[data-glint]", { opacity: 0, duration: 0.3 }, 1.6)
          // Energía hacia el inversor y la batería
          .fromTo("[data-wire]", { opacity: 0.12 }, { opacity: 1, duration: 0.3 }, 1.4)
          .fromTo("[data-particles-in]", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 1.4)
          .to("[data-inverter]", { fill: "#ec6631", duration: 0.3 }, 1.6)
          .fromTo("[data-battery-fill]", { scaleY: 0.05 }, { scaleY: 1, duration: 1.2 }, 1.6)
          .fromTo("[data-battery-pct]", { textContent: 5 }, { textContent: 100, snap: { textContent: 1 }, duration: 1.2 }, 1.6)
          // Atardece y anochece: la casa se enciende con la batería
          .to("[data-sun]", { rotate: 80, duration: 1.4 }, 2.8)
          .to("[data-day]", { opacity: 0, duration: 1.2 }, 2.9)
          .fromTo("[data-dusk]", { opacity: 0 }, { opacity: 1, duration: 0.6 }, 2.9)
          .to("[data-dusk]", { opacity: 0, duration: 0.8 }, 3.5)
          .to("[data-clouds]", { opacity: 0.25, duration: 0.8 }, 3.3)
          .to("[data-stars]", { opacity: 0.8, duration: 0.8 }, 3.6)
          .to("[data-particles-in]", { opacity: 0, duration: 0.2 }, 3.0)
          .fromTo("[data-particles-out]", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 3.2)
          .to("[data-window]", { fill: "#ffc070", stagger: 0.1, duration: 0.3 }, 3.3)
          .fromTo("[data-bulb]", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 3.4)
          .fromTo("[data-house-glow]", { opacity: 0 }, { opacity: 1, duration: 0.7 }, 3.4)
          .to("[data-battery-fill]", { scaleY: 0.78, duration: 0.9 }, 3.4)
          .to("[data-battery-pct]", { textContent: 78, snap: { textContent: 1 }, duration: 0.9 }, 3.4)
          .from("[data-cta]", { y: 30, opacity: 0, duration: 0.5, ease: "power2.out" }, 3.9)
          .to({}, { duration: 0.7 });

        tl.eventCallback("onUpdate", () => {
          const t = tl.time();
          setStep(t < 1.4 ? 0 : t < 2.8 ? 1 : t < 3.8 ? 2 : 3);
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-ink text-white lg:h-screen">
      <div className="mx-auto grid h-full max-w-7xl items-center gap-8 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-0">
        <div className="lg:col-span-5">
          <Eyebrow className="text-white/60">Cómo funciona</Eyebrow>
          <h2 className="mt-4 font-wide text-[clamp(2rem,4.4vw,3.6rem)] font-extrabold leading-[0.98]">
            Tu propia energía, <span className="text-wasi">directo del sol.</span>
          </h2>
          <ol className="relative mt-8 space-y-1 max-lg:hidden">
            {steps.map((s) => (
              <li
                key={s.k}
                data-step
                className="grid grid-cols-[3rem_1fr] gap-x-2 rounded-2xl p-3 transition-all duration-500 motion-safe:opacity-50 data-[active]:bg-white/[0.06] data-[active]:opacity-100"
              >
                <span className="font-mono text-sm text-wasi">{s.k}</span>
                <div>
                  <p className="font-wide text-lg font-bold">{s.t}</p>
                  <p className="text-sm text-white/65">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div data-cta className="mt-6 flex flex-wrap gap-3 max-lg:hidden">
            <Button href={quoteRequest("un sistema de paneles solares")} external variant="primary" icon="whatsapp">
              Cotizar sin costo
            </Button>
            <Button href="/energia-solar" variant="ghost" className="text-white">
              Guía de energía solar
            </Button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div data-scene>
            <SolarScene />
          </div>
          {/* En celular, los pasos van debajo de la escena, siempre visibles */}
          <ol className="mt-6 grid gap-2 sm:grid-cols-2 lg:hidden">
            {steps.map((s) => (
              <li key={s.k} data-step className="flex gap-3 rounded-xl bg-white/[0.04] p-3 transition-opacity motion-safe:opacity-40 duration-500 data-[active]:opacity-100">
                <span className="font-mono text-xs text-wasi">{s.k}</span>
                <div>
                  <p className="font-wide font-bold">{s.t}</p>
                  <p className="text-xs text-white/60">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-3 lg:hidden">
            <Button href={quoteRequest("un sistema de paneles solares")} external variant="primary" icon="whatsapp">
              Cotizar sin costo
            </Button>
            <Button href="/energia-solar" variant="ghost" className="text-white">
              Guía de energía solar
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Comunidad junto al río: la canoa trae los paneles; casa de madera sobre pilotes con paneles, inversor y batería. */
export function SolarScene() {
  const wireIn = "M630 262 V300 H700 V404";
  const wireOut = "M700 470 V492 H610 V430";
  return (
    <svg viewBox="0 0 800 560" className="w-full overflow-visible" role="img" aria-label="Ilustración: una canoa lleva los paneles por el río hasta una comunidad alejada; el sol carga los paneles, la batería se llena y de noche la casa se enciende">
      <defs>
        <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a1020" />
          <stop offset="1" stopColor="#1a1f2b" />
        </linearGradient>
        <linearGradient id="day" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a8ae6" />
          <stop offset="0.7" stopColor="#a5d3ff" />
          <stop offset="1" stopColor="#ffe0b0" />
        </linearGradient>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2a5c" />
          <stop offset="0.6" stopColor="#e0663a" />
          <stop offset="1" stopColor="#ffb36b" />
        </linearGradient>
        <radialGradient id="sunGlow">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.35" stopColor="#ffb43d" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff8a3d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="houseGlow">
          <stop offset="0" stopColor="#ffb055" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffb055" stopOpacity="0" />
        </radialGradient>
        <pattern id="planks" width="800" height="12" patternUnits="userSpaceOnUse">
          <rect width="800" height="12" fill="#5a3f2a" />
          <rect width="800" height="1.5" y="10.5" fill="#3b281a" />
        </pattern>
        <pattern id="zinc" width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="#7d858f" />
          <rect width="2" height="10" fill="#5e6670" />
        </pattern>
        <linearGradient id="riverNight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14283a" />
          <stop offset="1" stopColor="#09131d" />
        </linearGradient>
        <linearGradient id="riverDay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6f9a8c" />
          <stop offset="1" stopColor="#3d6b62" />
        </linearGradient>
        <clipPath id="sky">
          <rect width="800" height="560" rx="28" />
        </clipPath>
        <clipPath id="roofClip">
          <path d="M240 290 350 200h270l70 90Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#sky)">
        <rect width="800" height="560" fill="url(#night)" />
        <rect data-day width="800" height="560" fill="url(#day)" opacity="0" />
        <rect data-dusk width="800" height="560" fill="url(#dusk)" opacity="0" />
        <g data-stars fill="#fff" opacity="0.8">
          {[[80, 60], [180, 120], [300, 50], [520, 90], [650, 40], [720, 140], [420, 30], [610, 170], [40, 150], [760, 80]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={1.6} className="animate-pulse" style={{ animationDelay: `${i * 0.3}s` }} />
          ))}
        </g>
        <g data-sun style={{ transformOrigin: "400px 640px" }}>
          <g className="origin-[400px_130px] animate-[spin_24s_linear_infinite]">
            {Array.from({ length: 12 }, (_, i) => (
              <rect key={i} x="397" y="40" width="6" height="26" rx="3" fill="#ffd36b" opacity="0.7" transform={`rotate(${i * 30} 400 130)`} />
            ))}
          </g>
          <circle cx="400" cy="130" r="110" fill="url(#sunGlow)" />
          <circle cx="400" cy="130" r="36" fill="#ffe08a" />
        </g>
        <g data-clouds fill="#fff" opacity="0">
          <g className="animate-[drift_38s_linear_infinite]">
            <ellipse cx="140" cy="110" rx="54" ry="16" opacity="0.85" />
            <ellipse cx="170" cy="98" rx="34" ry="16" opacity="0.85" />
          </g>
          <g className="animate-[drift_52s_linear_infinite] [animation-delay:-20s]">
            <ellipse cx="560" cy="70" rx="64" ry="15" opacity="0.7" />
            <ellipse cx="590" cy="58" rx="36" ry="15" opacity="0.7" />
          </g>
        </g>

        {/* Selva al fondo */}
        <path d="M0 400 C60 360 120 380 170 350 C230 320 280 370 330 345 C400 310 470 360 540 330 C600 305 660 350 720 330 C760 318 790 340 800 336 V470 H0Z" fill="#0f2a1d" opacity="0.9" />
        {/* Palmeras */}
        {[
          { x: 110, h: 200, d: "0s" },
          { x: 740, h: 170, d: "-1.5s" },
        ].map((p, i) => (
          <g key={i} className="animate-[sway_6s_ease-in-out_infinite]" style={{ transformOrigin: `${p.x}px 470px`, animationDelay: p.d }}>
            <path d={`M${p.x} 470 C${p.x - 6} ${470 - p.h / 2} ${p.x + 8} ${470 - p.h * 0.8} ${p.x + 2} ${470 - p.h}`} stroke="#3b2a1a" strokeWidth="9" fill="none" strokeLinecap="round" />
            {[-70, -30, 10, 50, 95, 140].map((a, j) => (
              <path
                key={j}
                d={`M${p.x + 2} ${470 - p.h} q 40 -14 78 8`}
                stroke="#1f5a38"
                strokeWidth="11"
                fill="none"
                strokeLinecap="round"
                transform={`rotate(${a} ${p.x + 2} ${470 - p.h})`}
              />
            ))}
          </g>
        ))}

        {/* Suelo */}
        {/* Río en primer plano */}
        <rect y="488" width="800" height="72" fill="url(#riverNight)" />
        <rect data-day y="488" width="800" height="72" fill="url(#riverDay)" opacity="0" />
        <g stroke="#cfe6ff" strokeWidth="2" strokeLinecap="round">
          {[[40, 528, 40], [210, 546, 56], [380, 522, 34], [520, 540, 60], [690, 530, 44], [120, 552, 30], [610, 554, 36]].map(([x, y, w], i) => (
            <path key={i} d={`M${x} ${y}h${w}`} className="animate-[ripple_4s_ease-in-out_infinite]" style={{ animationDelay: `${-i * 0.7}s` }} />
          ))}
        </g>
        {/* Orilla de la comunidad */}
        <path d="M0 470 C200 450 600 455 800 470 V500 C620 508 420 498 260 506 C160 511 60 502 0 508Z" fill="#141a16" />
        <path d="M0 508 C60 502 160 511 260 506 C420 498 620 508 800 500" stroke="#2c4a3c" strokeWidth="3" fill="none" />
        {/* Muelle de madera */}
        <path d="M214 500 v26 M250 500 v26" stroke="#2b1f15" strokeWidth="5" />
        <rect x="196" y="496" width="74" height="7" rx="2" fill="#5a3f2a" />
        <ellipse data-house-glow cx="465" cy="390" rx="310" ry="170" fill="url(#houseGlow)" opacity="0" />

        {/* Pilotes y escalera */}
        {[290, 380, 470, 560, 640].map((x) => (
          <rect key={x} x={x} y="440" width="10" height="34" fill="#2b1f15" />
        ))}
        <path d="M455 440 l-20 34 M485 440 l-20 34" stroke="#3b281a" strokeWidth="4" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${451 - i * 6} ${450 + i * 9} h28`} stroke="#3b281a" strokeWidth="3" />
        ))}
        {/* Casa de madera */}
        <rect x="270" y="290" width="390" height="150" fill="url(#planks)" />
        <rect x="270" y="290" width="390" height="150" fill="none" stroke="#2b1f15" strokeWidth="3" />
        {/* Techo de zinc */}
        <path d="M240 290 350 200h270l70 90Z" fill="url(#zinc)" />
        <path d="M232 292h466" stroke="#4a515a" strokeWidth="5" />
        <g clipPath="url(#roofClip)">
          {panels.map((i) => {
            const col = i % 4;
            const row = Math.floor(i / 4);
            const x0 = 330 + col * 68 + row * 22;
            const y0 = 214 + row * 34;
            return (
              <g key={i}>
                <path data-panel d={`M${x0} ${y0}h60l12 28h-60Z`} fill="#18222f" stroke="#a9d1ff" strokeOpacity="0.6" strokeWidth="1.5" />
                <path d={`M${x0 + 20} ${y0}l12 28 M${x0 + 40} ${y0}l12 28 M${x0 + 6} ${y0 + 14}h60`} stroke="#a9d1ff" strokeOpacity="0.25" strokeWidth="1" />
              </g>
            );
          })}
          <rect data-sheen x="260" y="190" width="40" height="130" fill="#fff" opacity="0.4" transform="skewX(-20)" />
        </g>
        {[[372, 222], [462, 256], [548, 222]].map(([x, y], i) => (
          <path key={i} data-glint d={`M${x} ${y - 9}l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z`} fill="#fff" style={{ transformOrigin: `${x}px ${y}px` }} opacity="0" />
        ))}

        {/* Ventanas, puerta y foco del corredor */}
        {[[300, 320], [560, 320]].map(([x, y], i) => (
          <g key={i}>
            <rect data-window x={x} y={y} width="66" height="54" rx="3" fill="#10141a" stroke="#2b1f15" strokeWidth="4" />
            <path d={`M${x + 33} ${y}v54 M${x} ${y + 27}h66`} stroke="#2b1f15" strokeWidth="3" />
          </g>
        ))}
        <rect data-window x="440" y="350" width="52" height="90" rx="3" fill="#10141a" stroke="#2b1f15" strokeWidth="4" />
        <g data-bulb opacity="0">
          <circle cx="414" cy="312" r="40" fill="#ffd28a" opacity="0.35" />
          <circle cx="414" cy="312" r="7" fill="#fff3d0" />
        </g>
        <path d="M414 292v13" stroke="#1a1a1a" strokeWidth="2" />

        {/* Cableado, inversor y batería */}
        <path data-wire d={wireIn} stroke="#ec6631" strokeWidth="4" fill="none" opacity="0.12" />
        <path data-wire d={wireOut} stroke="#ec6631" strokeWidth="4" fill="none" opacity="0.12" />
        <g data-particles-in opacity="0">
          {[0, 0.4, 0.8, 1.2].map((b) => (
            <circle key={b} r="4.5" fill="#ffe2a8">
              <animateMotion dur="1.6s" begin={`${b}s`} repeatCount="indefinite" path={wireIn} />
            </circle>
          ))}
        </g>
        <g data-particles-out opacity="0">
          {[0, 0.5, 1].map((b) => (
            <circle key={b} r="4.5" fill="#ffc070">
              <animateMotion dur="1.5s" begin={`${b}s`} repeatCount="indefinite" path={wireOut} />
            </circle>
          ))}
        </g>
        <rect data-inverter x="684" y="396" width="34" height="40" rx="6" fill="#2a303a" stroke="#3a414c" strokeWidth="2" />
        <path d="M697 406l-5 9h6l-4 9 9-12h-6l4-6Z" fill="#fff" />
        {/* Batería */}
        <rect x="676" y="444" width="50" height="30" rx="5" fill="#1a2438" stroke="#3a414c" strokeWidth="2" />
        <rect x="726" y="453" width="5" height="12" rx="1.5" fill="#3a414c" />
        <rect data-battery-fill x="680" y="448" width="42" height="22" rx="3" fill="#3ccf7a" style={{ transformOrigin: "680px 470px", transform: "scaleY(0.05)" }} />
        <text x="701" y="502" textAnchor="middle" fill="#fff" fontSize="14" fontFamily="var(--font-jetbrains), monospace">
          <tspan data-battery-pct>5</tspan>%
        </text>

        {/* Canoa con paneles: así llegamos a las comunidades */}
        <g data-boat>
          <g transform="translate(22 488) scale(1.3)">
            <g data-wake stroke="#e6f2ff" strokeWidth="2" strokeLinecap="round" opacity="0.8">
              <path d="M-36 30h26 M-56 38h34 M-30 44h20" />
            </g>
            <g className="animate-[bob_3.2s_ease-in-out_infinite]" style={{ transformOrigin: "80px 30px" }}>
              {/* Paneles apilados */}
              <path d="M44 4h66l-8 14h-66Z" fill="#2f7be0" stroke="#a9d1ff" strokeWidth="1.2" />
              <path d="M48 -4h66l-8 14h-66Z" fill="#245fb0" stroke="#a9d1ff" strokeWidth="1.2" />
              {/* Persona con remo */}
              <circle cx="22" cy="-6" r="6" fill="#c98a5e" />
              <path d="M14 22 v-18 q8 -6 16 0 v18Z" fill="#ec6631" />
              <path d="M6 -14 L36 40" stroke="#c9a27a" strokeWidth="3" strokeLinecap="round" />
              {/* Motor peque-peque */}
              <path d="M-4 18 h10 v10 h-10Z M-2 28 l-10 12" stroke="#1a2438" strokeWidth="3" fill="#2a303a" />
              {/* Casco */}
              <path d="M0 22 H150 Q144 38 120 40 H24 Q6 38 0 22Z" fill="#5a3f2a" stroke="#2b1f15" strokeWidth="2" />
              <path d="M8 27 H142" stroke="#7a573a" strokeWidth="2" />
            </g>
          </g>
        </g>

        {/* Ruta: carro, río, comunidad */}
        <g transform="translate(22 22)">
          <rect width="236" height="62" rx="16" fill="#0b1220" fillOpacity="0.62" stroke="#fff" strokeOpacity="0.14" />
          <g fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {/* carro */}
            <path d="M18 24h22l-3-7h-16Z M16 24h26v6h-26Z" />
            <circle cx="22" cy="31" r="2.5" fill="#fff" />
            <circle cx="36" cy="31" r="2.5" fill="#fff" />
            {/* canoa */}
            <path d="M100 26h30q-3 6-9 6h-12q-6 0-9-6Z M108 26v-8l12 8" />
            {/* casa */}
            <path d="M190 30v-9l9-7 9 7v9Z" />
          </g>
          <path d="M48 24 H92 M138 24 H182" stroke="#ec6631" strokeWidth="2.5" strokeDasharray="4 6" strokeLinecap="round" fill="none" className="animate-[dash_1.2s_linear_infinite]" />
          <text x="118" y="52" textAnchor="middle" fill="#fff" fontSize="12.5" fontFamily="var(--font-jetbrains), monospace">4–5 h desde la última vía</text>
        </g>
      </g>
    </svg>
  );
}
