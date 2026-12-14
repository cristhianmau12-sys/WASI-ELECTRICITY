"use client";

import { SplitHeading } from "@/components/motion/SplitHeading";
import { useRef } from "react";
import { Check } from "lucide-react";
import { services } from "@/data/services";
import { Photo } from "@/components/ui/Photo";
import { Button, Eyebrow } from "@/components/ui/Button";
import { gsap, MQ, useGSAP } from "@/components/motion/gsap";
import { quoteRequest } from "@/lib/whatsapp";

export function ServicesStack() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-svc]");
        cards.forEach((card, i) => {
          if (i === cards.length - 1) return;
          const art = card.firstElementChild as HTMLElement;
          const tl = gsap.timeline({
            scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 18%", scrub: 0.6 },
          });
          tl.to(art, { scale: 0.92, ease: "none" }, 0).to(art.querySelector("[data-dim]"), { opacity: 0.65, ease: "none" }, 0);
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative bg-paper pt-6 pb-[clamp(3.5rem,7vw,6rem)]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <Eyebrow className="text-ink/60">Servicios</Eyebrow>
          <SplitHeading className="mt-4 font-wide text-[clamp(2rem,4.6vw,3.6rem)] font-extrabold leading-[1] tracking-[-0.03em]">
            Más que una tienda: <span className="text-wasi">te acompañamos</span>
          </SplitHeading>
          <p className="mt-4 text-ink/70">
            Todos nuestros trabajos los realiza personal calificado. Por tu seguridad, las instalaciones eléctricas no
            deben hacerse sin la preparación adecuada.
          </p>
        </div>

        <div className="mt-14 space-y-6">
          {services.map((s, i) => (
            <div key={s.slug} data-svc className="sticky" style={{ top: `calc(6rem + ${i * 1.25}rem)` }}>
              <article className="relative grid origin-top overflow-hidden rounded-[28px] bg-ink text-white shadow-float md:grid-cols-2">
                <div className="flex flex-col justify-between gap-8 p-8 sm:p-12">
                  <div>
                    <span className="font-mono text-sm text-casa-soft">0{i + 1}</span>
                    <h3 className="mt-3 font-wide text-[clamp(1.7rem,3.2vw,2.6rem)] font-extrabold leading-tight tracking-[-0.02em]">{s.name}</h3>
                    <p className="mt-4 max-w-md text-white/75">{s.description}</p>
                  </div>
                  <ul className="space-y-2">
                    {s.benefits.map((b) => (
                      <li key={b} className="flex items-center gap-3 text-white/85">
                        <span className="grid size-6 place-items-center rounded-full bg-wasi/20 text-wasi">
                          <Check className="size-3.5" />
                        </span>
                        {b}
                      </li>
                    ))}
                  </ul>
                  <div>
                    <Button href={quoteRequest(s.name.toLowerCase())} external icon="whatsapp">
                      {s.cta}
                    </Button>
                  </div>
                </div>
                <Photo
                  id={s.photo}
                  position={s.photoPosition}
                  reveal={false}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="order-first aspect-[16/10] md:order-none md:aspect-auto md:min-h-[26rem]"
                >
                  <span className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent md:bg-gradient-to-r md:from-ink/50" />
                </Photo>
                <span data-dim aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
