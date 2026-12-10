"use client";

import { useRef } from "react";
import { Facade } from "./Facade";
import { Button, Eyebrow } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import { gsap, MQ, useGSAP } from "@/components/motion/gsap";
import { waLink } from "@/lib/whatsapp";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const sec = root.current!;
      const q = gsap.utils.selector(sec);
      const door = q("[data-door]")[0] as HTMLElement;
      const facade = q("[data-facade]")[0] as HTMLElement;
      const portal = q("[data-portal]")[0] as HTMLElement;
      const inside = q("[data-inside]")[0] as HTMLElement;

      /** Posición de un elemento respecto de la sección, sin transforms (offsets de layout). */
      const offset = (el: HTMLElement) => {
        let x = 0, y = 0, n: HTMLElement | null = el;
        while (n && n !== sec) {
          x += n.offsetLeft;
          y += n.offsetTop;
          n = n.offsetParent as HTMLElement | null;
        }
        return { x, y, w: el.offsetWidth, h: el.offsetHeight };
      };

      // El portal muestra el interior solo a través de la vitrina, siguiéndola cuadro a cuadro.
      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(sec);
      const sync = () => {
        if (!visible) return;
        const s = sec.getBoundingClientRect();
        const d = door.getBoundingClientRect();
        const top = Math.max(0, d.top - s.top);
        const left = Math.max(0, d.left - s.left);
        const right = Math.max(0, s.right - d.right);
        const bottom = Math.max(0, s.bottom - d.bottom);
        portal.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px)`;
      };
      gsap.ticker.add(sync);

      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // 1. Encendido del rótulo
        const intro = gsap.timeline({ defaults: { ease: "power2.out" } });
        intro
          .set(q("[data-letter]"), { opacity: 0.12 })
          .set(q("[data-fascia]"), { filter: "brightness(0.25) saturate(0.6)" })
          .set([...q("[data-interior]"), portal], { opacity: 0.08 })
          .set(q("[data-sign-icon]"), { opacity: 0.1 })
          .from(q("[data-word]"), { yPercent: 110, duration: 1.2, stagger: 0.07, ease: "expo.out" }, 0.1)
          .from(q("[data-fade]"), { y: 24, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out" }, 0.5)
          .to(q("[data-fascia]"), { filter: "brightness(1) saturate(1)", duration: 0.5, ease: "steps(3)" }, 0.6)
          .to(
            q("[data-letter]"),
            {
              keyframes: [{ opacity: 1, duration: 0.05 }, { opacity: 0.3, duration: 0.06 }, { opacity: 1, duration: 0.08 }],
              stagger: { each: 0.05, from: "start" },
            },
            0.7,
          )
          .to(q("[data-sign-icon]"), { keyframes: [{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], duration: 0.35 }, 1.3)
          .to([...q("[data-interior]"), portal], { opacity: 1, duration: 0.9, stagger: 0.12, ease: "power1.inOut" }, 1.35)
          .from(q("[data-cue]"), { opacity: 0, y: 10, duration: 0.8 }, 1.8);

        // 2. Al hacer scroll, la cámara camina hacia la vitrina y entra al local.
        const geo = () => {
          const d = offset(door);
          const f = offset(facade);
          const vw = sec.clientWidth;
          const vh = sec.clientHeight;
          const cx = d.x + d.w / 2;
          const cy = d.y + d.h / 2;
          return { d, f, vw, vh, cx, cy, s: Math.max(vw / d.w, vh / d.h) * 1.08 };
        };
        gsap.set(facade, { force3D: false });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: sec,
            start: "top top",
            end: "+=170%",
            scrub: true,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to(q("[data-copy]"), { y: -120, opacity: 0, ease: "power1.in", duration: 0.3 }, 0)
          .to(q("[data-cue]"), { opacity: 0, duration: 0.1 }, 0)
          .to(q("[data-street]"), { opacity: 0, duration: 0.5 }, 0.1)
          // La cámara avanza: el frente crece alrededor de la vitrina y la centra.
          .fromTo(
            facade,
            { scale: 1, x: 0, y: 0 },
            {
              scale: () => geo().s,
              x: () => geo().vw / 2 - geo().cx,
              y: () => geo().vh / 2 - geo().cy,
              transformOrigin: () => {
                const g = geo();
                return `${g.cx - g.f.x}px ${g.cy - g.f.y}px`;
              },
              ease: "power2.in",
              duration: 1,
            },
            0.08,
          )
          // El interior se acerca más despacio que el marco: sensación de profundidad.
          .fromTo(
            inside,
            {
              scale: 0.42,
              transformOrigin: () => {
                const g = geo();
                return `${(g.cx / g.vw) * 100}% ${(g.cy / g.vh) * 100}%`;
              },
            },
            { scale: 1, ease: "power2.in", duration: 1 },
            0.08,
          )
          .fromTo(q("[data-portal-shade]"), { opacity: 0 }, { opacity: 1, duration: 0.22 }, 0.92)
          .fromTo(q("[data-welcome] > *"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.2 }, 1.0)
          .to({}, { duration: 0.05 });
      });

      return () => {
        gsap.ticker.remove(sync);
        io.disconnect();
      };
    },
    { scope: root },
  );

  const words1 = ["La", "energía"];
  const words2 = ["llega", "a", "casa."];

  return (
    <section ref={root} className="grain relative h-[100svh] min-h-[620px] overflow-hidden bg-ink text-white">
      <div
        data-bg-glow
        className="pointer-events-none absolute inset-0 opacity-70 [background:radial-gradient(ellipse_70%_55%_at_50%_100%,rgba(242,96,28,0.35),transparent_70%)]"
      />
      <div data-street className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] [background:linear-gradient(transparent,rgba(10,12,15,0.9)),repeating-linear-gradient(90deg,rgba(255,255,255,0.04)_0_1px,transparent_1px_80px)] [mask-image:linear-gradient(transparent,#000)]" />

      <div data-copy className="relative z-10 mx-auto max-w-7xl px-5 pt-[clamp(6.5rem,14vh,9rem)] text-center sm:px-8">
        <div data-fade>
          <Eyebrow className="text-white/70">Shushufindi <span className="max-sm:hidden">· Sucumbíos </span>· Ecuador</Eyebrow>
        </div>
        <h1 className="mx-auto mt-5 max-w-5xl font-wide text-[clamp(2.4rem,7.4vw,6rem)] font-black leading-[0.92] tracking-[-0.02em]">
          <span className="block overflow-hidden pb-[0.06em]">
            {words1.map((w) => (
              <span key={w} data-word className="mr-[0.22em] inline-block">
                {w}
              </span>
            ))}
          </span>
          <span className="block overflow-hidden pb-[0.08em]">
            {words2.map((w) => (
              <span key={w} data-word className={`mr-[0.22em] inline-block ${w === "casa." ? "text-wasi" : ""}`}>
                {w}
              </span>
            ))}
          </span>
        </h1>
        <p data-fade className="mx-auto mt-5 max-w-xl text-[clamp(1rem,1.6vw,1.2rem)] text-white/70">
          Material eléctrico, iluminación, paneles solares y asistencia técnica profesional, con la atención cordial de
          siempre.
        </p>
        <div data-fade className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Magnetic>
            <Button href="/catalogo">Ver catálogo</Button>
          </Magnetic>
          <Magnetic>
            <Button
              href={waLink("Hola WASI Electricidad, quisiera hacer una consulta.")}
              external
              variant="ghost"
              icon="whatsapp"
              className="text-white"
            >
              Consultar por WhatsApp
            </Button>
          </Magnetic>
        </div>
      </div>

      <div data-facade className="absolute inset-x-0 bottom-[clamp(3.5rem,9vh,6rem)]">
        <Facade />
      </div>

      <div data-cue className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-white/50">
        <span className="font-mono text-[0.65rem] uppercase tracking-[0.3em]">Desliza</span>
        <span className="relative h-8 w-px overflow-hidden bg-white/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_1.6s_ease-in-out_infinite] bg-wasi" />
        </span>
      </div>

      {/* Interior del local: se ve solo a través de la vitrina y crece hasta llenar la pantalla */}
      <div data-portal className="pointer-events-none absolute inset-0 z-[5]" style={{ clipPath: "inset(50%)" }}>
        {/* Interior blanco iluminado, como en la foto real del local */}
        <div data-inside className="absolute inset-0 bg-[linear-gradient(180deg,#e9ecef_0%,#f7f8f9_16%,#f3f4f5_70%,#d9dde1_100%)]">
          <span className="absolute inset-x-0 top-0 h-[13%] bg-[linear-gradient(180deg,#dfe3e7,#eef0f2)]" />
          {[18, 50, 82].map((x) => (
            <span
              key={x}
              className="absolute top-[5%] h-[1.4%] w-[22%] -translate-x-1/2 rounded-full bg-white shadow-[0_0_30px_10px_rgba(255,255,255,0.9),0_0_80px_30px_rgba(220,235,255,0.6)]"
              style={{ left: `${x}%` }}
            />
          ))}
          {/* Estanterías del fondo */}
          <span className="absolute left-[6%] right-[6%] top-[19%] bottom-[34%] bg-[linear-gradient(180deg,#cfd4d9,#e4e7ea)] shadow-[inset_0_0_0_6px_#b9bfc6]" />
          <span className="absolute left-[7%] right-[7%] top-[21%] bottom-[36%] bg-[repeating-linear-gradient(180deg,transparent_0_22%,#9ba2aa_22%_24.5%)]" />
          <span className="absolute left-[7%] right-[7%] top-[21%] bottom-[36%] opacity-90 bg-[repeating-linear-gradient(90deg,#2f6fd6_0_3.2%,#f4f4f4_3.2%_5%,#e2561c_5%_8.4%,#d4d7db_8.4%_10%,#2b2f36_10%_12.2%,#f4f4f4_12.2%_13.4%,#f2b21b_13.4%_15.8%,#fff_15.8%_17%,#2a9d5c_17%_19%,#e6e8eb_19%_21%)] [mask-image:repeating-linear-gradient(180deg,transparent_0_5%,#000_5%_20%,transparent_20%_25%)]" />
          {/* Mostrador */}
          <span className="absolute left-[18%] right-[18%] bottom-[15%] h-[20%] bg-[linear-gradient(180deg,#3a3f47,#23272d)] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.5)]" />
          <span className="absolute left-[18%] right-[18%] bottom-[35%] h-[1.6%] bg-wasi" />
          <span className="absolute left-[20%] right-[20%] bottom-[18%] h-[12%] bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.12)_0_24%,transparent_24%_25%)]" />
          {/* Piso */}
          <span className="absolute inset-x-0 bottom-0 h-[15%] bg-[linear-gradient(180deg,#cdd2d7,#e9ecef)]" />
          <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(255,255,255,0.55),transparent_60%)]" />
        </div>
        <span data-portal-shade className="absolute inset-0 bg-paper opacity-0" />
        <div data-welcome className="absolute inset-x-0 bottom-[8%] mx-auto max-w-7xl px-5 text-ink sm:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-ink/55">Bienvenido a WASI Electricidad</p>
          <p className="mt-3 max-w-3xl font-wide text-[clamp(2.2rem,6vw,5rem)] font-extrabold leading-[0.95]">
            Pasa, <span className="text-wasi">te asesoramos.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
