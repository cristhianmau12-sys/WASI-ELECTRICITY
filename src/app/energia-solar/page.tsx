import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { PhotoBand } from "@/components/home/PhotoBand";
import { SolarSequence } from "@/components/home/SolarSequence";
import { Button, Eyebrow } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { quoteRequest } from "@/lib/whatsapp";
import { Marquee } from "@/components/home/Marquee";

export const metadata: Metadata = {
  title: "Paneles solares en Shushufindi: venta e instalación",
  description:
    "Paneles solares para hogar y negocio en Shushufindi, Sucumbíos. Asesoría, instalación por personal calificado y cotización sin costo en WASI Electricidad.",
  alternates: { canonical: "/energia-solar" },
};

const process = [
  { t: "Nos escribes", d: "Cuéntanos por WhatsApp qué quieres alimentar con energía solar: tu hogar, tu negocio o un equipo en particular." },
  { t: "Evaluamos tu consumo", d: "Revisamos tus necesidades para recomendarte el sistema adecuado." },
  { t: "Cotizamos sin costo", d: "Recibes una propuesta clara, sin compromiso." },
  { t: "Instalamos", d: "Nuestro personal calificado realiza la instalación en tu techo." },
];

export default function SolarPage() {
  return (
    <>
      <PageHero
        eyebrow="Energía solar"
        title="Que nunca te falte"
        accent="la luz."
        intro="Paneles solares para que tu hogar o negocio siempre tengan luz, incluso en tiempos difíciles. Te asesoramos, cotizamos sin costo e instalamos."
        crumbs={[{ href: "/energia-solar", label: "Energía solar" }]}
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href={quoteRequest("un sistema de paneles solares")} external variant="whatsapp">
            Cotizar sin costo
          </Button>
          <Button href="/producto/paneles-solares" variant="ghost" className="text-white">
            Ver paneles solares
          </Button>
        </div>
      </PageHero>
      <PhotoBand
        photo="solar-instalacion"
        eyebrow="Instalación"
        title={<>Instalado por <span className="text-wasi">personal calificado.</span></>}
      />
      <SolarSequence />
      <section className="bg-paper py-[clamp(3.5rem,7vw,6rem)]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal>
            <div data-reveal>
              <Eyebrow className="text-ink/60">Cómo trabajamos</Eyebrow>
            </div>
            <h2 data-reveal className="mt-4 max-w-2xl font-wide text-[clamp(2rem,5vw,4rem)] font-black leading-[0.95]">
              De la idea a tu techo, <span className="text-wasi">en cuatro pasos.</span>
            </h2>
          </Reveal>
          <Reveal as="ul" className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4" stagger={0.12}>
            {process.map((p, i) => (
              <li key={p.t} data-reveal className="relative rounded-3xl border border-ink/10 bg-white p-7">
                <span className="font-wide text-6xl font-black text-wasi/20">0{i + 1}</span>
                <h3 className="mt-4 font-wide text-xl font-extrabold">{p.t}</h3>
                <p className="mt-2 text-ink/65">{p.d}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>
      <Marquee tone="dark" />
      <section className="bg-paper py-20">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-5 text-center sm:px-8">
          <h2 className="font-wide text-[clamp(1.8rem,4vw,3rem)] font-black leading-tight">
            Pregúntanos sin compromiso. <span className="text-wasi">La cotización no tiene costo.</span>
          </h2>
          <div className="mt-8">
            <Button href={quoteRequest("un sistema de paneles solares")} external variant="whatsapp">
              Escribir por WhatsApp
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
