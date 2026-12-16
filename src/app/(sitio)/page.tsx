import { Hero } from "@/components/home/Hero";
import { Categories } from "@/components/home/Categories";
import { Featured } from "@/components/home/Featured";
import { HowToBuy } from "@/components/home/HowToBuy";
import { ToolsTeaser } from "@/components/home/ToolsTeaser";
import { SolarIntro } from "@/components/home/SolarIntro";
import { SolarSequence } from "@/components/home/SolarSequence";
import { ServicesStack } from "@/components/home/ServicesStack";
import { WhyWasi } from "@/components/home/WhyWasi";
import { Curtain } from "@/components/motion/Curtain";
import { Faq } from "@/components/ui/Faq";
import { buyingFaq } from "@/data/faq";
import { Reviews } from "@/components/ui/Reviews";

/**
 * Inicio, en orden de compra: qué vendemos (categorías, destacados), energía solar
 * como capítulo protagonista, servicios, por qué WASI y cómo comprar, dudas.
 * El llamado final a cotizar vive en el footer.
 */
export default function Home() {
  return (
    <>
      <Hero />
      <Categories />
      <Curtain from="ink">
        <Featured />
      </Curtain>
      <Curtain from="paper" lift={false}>
        <SolarIntro />
        <SolarSequence />
      </Curtain>
      <Curtain from="ink">
        <ServicesStack />
        <WhyWasi />
        <HowToBuy />
        <ToolsTeaser />
        <Faq items={buyingFaq} title={<>Compra <span className="text-wasi">con seguridad.</span></>} />
        <Reviews />
      </Curtain>
    </>
  );
}
