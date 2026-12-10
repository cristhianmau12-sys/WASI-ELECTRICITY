import { Hero } from "@/components/home/Hero";
import { Manifesto } from "@/components/home/Manifesto";
import { Categories } from "@/components/home/Categories";
import { Featured } from "@/components/home/Featured";
import { SolarSequence } from "@/components/home/SolarSequence";
import { LightingSequence } from "@/components/home/LightingSequence";
import { ServicesStack } from "@/components/home/ServicesStack";
import { WhyWasi } from "@/components/home/WhyWasi";
import { Marquee } from "@/components/home/Marquee";
import { FinalCta } from "@/components/home/FinalCta";

export default function Home() {
  return (
    <>
      <Hero />
      <Manifesto />
      <Categories />
      <Featured />
      <SolarSequence />
      <LightingSequence />
      <ServicesStack />
      <div className="relative z-10 -my-6 bg-paper">
        <Marquee />
      </div>
      <WhyWasi />
      <FinalCta />
    </>
  );
}
