import { SplitHeading } from "@/components/motion/SplitHeading";
import { HandHeart, MapPin, ShieldCheck, Wrench } from "lucide-react";
import { Eyebrow } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";

const items = [
  { icon: HandHeart, t: "Atención cordial", d: "Te atendemos con paciencia y te explicamos lo que necesitas." },
  { icon: Wrench, t: "Asistencia técnica profesional", d: "Personal calificado para orientarte y realizar instalaciones." },
  { icon: ShieldCheck, t: "Productos de calidad", d: "Marcas reconocidas como Sylvania en nuestra línea de iluminación." },
  { icon: MapPin, t: "Local en Shushufindi", d: "Visítanos en la Av. 11 de Julio y Río Aguarico." },
];

export function WhyWasi() {
  return (
    <section className="bg-paper pt-6 pb-[clamp(3.5rem,7vw,6rem)]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="grid gap-12 lg:grid-cols-12">
          <div data-reveal className="lg:col-span-4">
            <Eyebrow className="text-ink/60">Por qué WASI</Eyebrow>
            <SplitHeading className="mt-4 font-wide text-[clamp(2rem,4.2vw,3.2rem)] font-extrabold leading-[1.02] tracking-[-0.03em]">
              Comprar con confianza, <span className="text-wasi">cerca de casa</span>
            </SplitHeading>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
            {items.map(({ icon: Icon, t, d }) => (
              <li key={t} data-reveal className="group rounded-[20px] border border-line bg-white p-7 shadow-rest transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift">
                <span className="grid size-12 place-items-center rounded-xl bg-casa-tint text-casa transition-colors duration-300 group-hover:bg-casa group-hover:text-white">
                  <Icon className="size-6" strokeWidth={1.75} />
                </span>
                <h3 className="mt-5 font-wide text-lg font-bold">{t}</h3>
                <p className="mt-1.5 text-ink/70">{d}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
