import Link from "next/link";
import { ArrowUpRight, Calculator } from "lucide-react";
import { Photo } from "@/components/ui/Photo";
import { Button, Eyebrow } from "@/components/ui/Button";
import { quoteRequest } from "@/lib/whatsapp";

/**
 * Apertura del capítulo solar en el inicio: foto real de una instalación de WASI
 * y los hechos documentados del servicio (alcance por carretera y río, cotización sin costo).
 */
const facts = [
  { big: "4–5 h", d: "de viaje más allá de la última vía con carretera: hasta ahí llegamos." },
  { big: "Por río", d: "Cruzamos ríos para llevar los equipos hasta la comunidad." },
  { big: "Sin costo", d: "Evaluamos tu consumo y te cotizamos el sistema adecuado." },
];

export function SolarIntro() {
  return (
    <section aria-labelledby="solar-intro" className="relative bg-ink text-white">
      <Photo id="trabajo-techo" reveal={false} className="w-full" sizes="100vw">
        <div aria-hidden="true" className="absolute inset-0 [background:linear-gradient(180deg,rgba(11,18,32,0.55)_0%,rgba(11,18,32,0.25)_22%,rgba(11,18,32,0.6)_48%,rgba(11,18,32,0.97)_100%)]" />
        <div className="relative mx-auto flex min-h-[88svh] max-w-7xl flex-col justify-end px-5 pb-[clamp(2rem,6vw,4.5rem)] pt-32 sm:px-8">
          <Eyebrow className="text-white/90">Energía solar</Eyebrow>
          <h2 id="solar-intro" className="mt-4 max-w-3xl font-wide text-[clamp(2.3rem,6vw,5rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-balance [text-shadow:0_2px_24px_rgba(0,0,0,0.45)]">
            Energía solar donde no llega la red.
          </h2>
          <p className="mt-4 max-w-xl text-[clamp(1rem,1.4vw,1.15rem)] text-white/80">
            Asesoramos, llevamos los equipos e instalamos con personal calificado, también en comunidades alejadas.
          </p>

          <ul className="mt-8 grid overflow-hidden rounded-[20px] border border-white/12 bg-ink/55 backdrop-blur-md sm:grid-cols-3">
            {facts.map((f, i) => (
              <li
                key={f.big}
                className={`grid grid-cols-[5.5rem_1fr] items-baseline gap-3 px-4 py-3.5 sm:block sm:p-6 ${i > 0 ? "border-white/10 max-sm:border-t sm:border-l" : ""}`}
              >
                <p className="font-wide text-lg font-extrabold text-sun sm:text-3xl">{f.big}</p>
                <p className="text-[0.82rem] leading-snug text-white/75 sm:mt-1 sm:text-sm">{f.d}</p>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button href={quoteRequest("un sistema de paneles solares")} external icon="whatsapp">
              Cotizar mi sistema solar
            </Button>
            <Link
              href="/energia-solar#calculadora"
              className="group inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-5 font-semibold text-white transition-colors hover:border-white/70"
            >
              <Calculator className="size-4 text-sun" />
              Calcular cuánto necesito
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </Photo>
    </section>
  );
}
