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
import { Seam } from "@/components/ui/Seam";

export default function Home() {
  return (
    <>
      <Hero />
      <Manifesto />
      <Seam from="paper" to="ink" />
      <Categories />
      <Seam from="ink" to="paper" />
      <Featured />
      <Seam from="paper" to="ink" />
      <SolarSequence />
      <LightingSequence />
      <Seam from="ink" to="paper" />
      <ServicesStack />
      <div className="relative z-10 -my-6 bg-paper">
        <Marquee />
      </div>
      <WhyWasi />
      <Seam from="paper" to="ink" />
      <FinalCta />
    </>
  );
}
