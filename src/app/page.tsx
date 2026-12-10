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
import { Curtain } from "@/components/motion/Curtain";

export default function Home() {
  return (
    <>
      <Hero />
      <Manifesto />
      <Curtain from="paper" lift={false}>
        <Categories />
      </Curtain>
      <Curtain from="ink">
        <Featured />
      </Curtain>
      <Curtain from="paper" lift={false}>
        <SolarSequence />
        <LightingSequence />
      </Curtain>
      <Curtain from="ink">
        <ServicesStack />
        <div className="relative z-10 -my-6 bg-paper">
          <Marquee />
        </div>
        <WhyWasi />
      </Curtain>
      <Curtain from="paper">
        <FinalCta />
      </Curtain>
    </>
  );
}
