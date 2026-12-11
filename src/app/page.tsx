import { Hero } from "@/components/home/Hero";
import { Manifesto } from "@/components/home/Manifesto";
import { Categories } from "@/components/home/Categories";
import { Featured } from "@/components/home/Featured";
import { HowToBuy } from "@/components/home/HowToBuy";
import { ToolsTeaser } from "@/components/home/ToolsTeaser";
import { SolarSequence } from "@/components/home/SolarSequence";
import { LightingSequence } from "@/components/home/LightingSequence";
import { ServicesStack } from "@/components/home/ServicesStack";
import { WhyWasi } from "@/components/home/WhyWasi";
import { Marquee } from "@/components/home/Marquee";
import { FinalCta } from "@/components/home/FinalCta";
import { Curtain } from "@/components/motion/Curtain";
import { Story } from "@/components/home/Story";
import { PhotoBand } from "@/components/home/PhotoBand";
import { Faq } from "@/components/ui/Faq";
import { buyingFaq } from "@/data/faq";
import { Reviews } from "@/components/ui/Reviews";

export default function Home() {
  return (
    <>
      <Hero />
      <Categories />
      <Curtain from="ink">
        <Featured />
        <HowToBuy />
        <ToolsTeaser />
      </Curtain>
      <Manifesto />
      <Story />
      <Curtain from="paper" lift={false}>
        <PhotoBand
          photo="trabajo-techo"
          eyebrow="Energía solar"
          title={<>Tu techo también <span className="text-wasi">puede dar energía.</span></>}
          link={{ label: "Conocer energía solar", href: "/energia-solar" }}
        />
        <SolarSequence />
        <LightingSequence />
        <PhotoBand
          photo="luz-interior"
          eyebrow="Iluminación LED"
          title={<>Luz cálida para <span className="text-wasi">cada rincón.</span></>}
          link={{ label: "Ver iluminación", href: "/catalogo/iluminacion" }}
        />
      </Curtain>
      <Curtain from="ink">
        <ServicesStack />
        <div className="relative z-10 -my-6 bg-paper">
          <Marquee />
        </div>
        <WhyWasi />
        <Faq items={buyingFaq} title={<>Compra <span className="text-wasi">con seguridad.</span></>} />
        <Reviews />
      </Curtain>
      <Curtain from="paper">
        <FinalCta />
      </Curtain>
    </>
  );
}
