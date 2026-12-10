"use client";

import { useRef } from "react";
import { Facade } from "./Facade";
import { Button, Eyebrow } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import { gsap, MQ, useGSAP } from "@/components/motion/gsap";
import { waLink } from "@/lib/whatsapp";
import { photoSrc } from "@/data/photos";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const sec = root.current!;
      const q = gsap.utils.selector(sec);
      const door = q("[data-door]")[0] as HTMLElement;
      const facade = q("[data-facade]")[0] as HTMLElement;
      const portal = q("[data-portal]")[0] as HTMLElement;
      const portalImg = portal.querySelector("img")!;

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
            portalImg,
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
          .fromTo(q("[data-portal-shade]"), { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.95)
          .fromTo(q("[data-welcome] > *"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.2 }, 1.0)
          .to({}, { duration: 0.15 });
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
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc("story-mostrador")}
          srcSet={`${photoSrc("story-mostrador", "800")} 800w, ${photoSrc("story-mostrador")} 851w`}
          sizes="100vw"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span data-portal-shade className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,12,15,0.15)_0%,rgba(10,12,15,0.35)_55%,rgba(10,12,15,0.92)_100%)] opacity-0" />
        <div data-welcome className="absolute inset-x-0 bottom-[12%] mx-auto max-w-7xl px-5 text-white sm:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-white/75">Bienvenido a WASI</p>
          <p className="mt-3 max-w-3xl font-wide text-[clamp(2rem,5.6vw,4.8rem)] font-black leading-[0.95]">
            Pasa, <span className="text-wasi">te asesoramos.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
