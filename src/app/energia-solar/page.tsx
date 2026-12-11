import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { PhotoBand } from "@/components/home/PhotoBand";
import { SolarSequence } from "@/components/home/SolarSequence";
import { Button } from "@/components/ui/Button";
import { quoteRequest } from "@/lib/whatsapp";
import { Marquee } from "@/components/home/Marquee";
import { SolarGuide } from "@/components/solar/SolarGuide";
import { Faq } from "@/components/ui/Faq";
import { solarFaq } from "@/data/faq";

export const metadata: Metadata = {
  title: "Paneles solares en Shushufindi: venta e instalación",
  description:
    "Paneles solares para hogar y negocio en Shushufindi, Sucumbíos. Asesoría, instalación por personal calificado y cotización sin costo en WASI Electricidad.",
  alternates: { canonical: "/energia-solar" },
};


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
      <SolarGuide />
      <Faq items={solarFaq} tone="dark" title={<>Dudas sobre <span className="text-wasi">energía solar.</span></>} />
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
