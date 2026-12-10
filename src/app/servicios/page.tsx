import type { Metadata } from "next";
import { Check } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { services } from "@/data/services";
import { Illustration } from "@/components/ui/Illustration";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { quoteRequest } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Servicios eléctricos en Shushufindi",
  description:
    "Instalación de paneles solares, asistencia técnica profesional y asesoría para tus compras eléctricas en Shushufindi. Personal calificado de WASI Electricidad.",
  alternates: { canonical: "/servicios" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Servicios"
        title="Personal calificado"
        accent="a tu servicio."
        intro="Además de vender, te acompañamos con asesoría, asistencia técnica e instalación. Por tu seguridad, los trabajos eléctricos deben hacerlos personas preparadas."
        crumbs={[{ href: "/servicios", label: "Servicios" }]}
      />
      <div className="mx-auto max-w-7xl space-y-6 px-5 py-16 sm:px-8 sm:py-24">
        {services.map((s, i) => (
          <Reveal key={s.slug} as="section" className="grid overflow-hidden rounded-[2rem] border border-ink/10 bg-white md:grid-cols-5">
            <div
              data-reveal
              className={`relative grid min-h-64 place-items-center bg-[radial-gradient(circle_at_50%_45%,rgba(242,96,28,0.35),transparent_60%),linear-gradient(160deg,#1c2027,#0a0c0f)] md:col-span-2 ${
                i % 2 ? "md:order-2" : ""
              }`}
            >
              <Illustration name={s.illustration} className="size-40 text-white/90" strokeWidth={1.5} />
              <span className="absolute left-6 top-5 font-mono text-sm text-wasi">0{i + 1}</span>
            </div>
            <div data-reveal className="flex flex-col justify-center gap-6 p-8 sm:p-12 md:col-span-3">
              <h2 id={s.slug} className="font-wide text-[clamp(1.7rem,3.4vw,2.6rem)] font-black leading-tight">
                {s.name}
              </h2>
              <p className="text-lg text-ink/70">{s.description}</p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {s.benefits.map((b) => (
                  <li key={b} className="flex items-center gap-3">
                    <span className="grid size-6 place-items-center rounded-full bg-wasi/15 text-wasi-deep">
                      <Check className="size-3.5" />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
              <div>
                <Button href={quoteRequest(s.name.toLowerCase())} external variant="whatsapp">
                  {s.cta}
                </Button>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </>
  );
}
