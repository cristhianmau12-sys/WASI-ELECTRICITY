import { Photo } from "@/components/ui/Photo";
import { Button } from "@/components/ui/Button";
import { quoteRequest } from "@/lib/whatsapp";

/** Trabajos reales del equipo de WASI: instalaciones en techos y en el campo. */
export function RealWork() {
  return (
    <section className="bg-paper py-[clamp(3.5rem,7vw,6rem)]">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8">
        <div className="flex flex-col justify-center lg:col-span-4">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-ink/55">Trabajos reales</p>
          <h2 className="mt-4 font-wide text-[clamp(2rem,4.4vw,3.4rem)] font-black leading-[0.95]">
            Llevamos la energía solar <span className="text-wasi">hasta donde estés.</span>
          </h2>
          <p className="mt-5 text-ink/70">
            Instalamos nosotros mismos, en techos de la ciudad y en comunidades alejadas. Vamos hasta tu casa, finca o
            negocio, revisamos el lugar y dejamos el sistema funcionando.
          </p>
          <div className="mt-7">
            <Button href={quoteRequest("una instalación de paneles solares")} external variant="whatsapp">
              Cotizar mi instalación
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-4 sm:h-[min(36rem,72svh)] lg:col-span-8">
          <Photo id="trabajo-techo" className="col-span-5 aspect-[4/3] rounded-[1.5rem] sm:col-span-3 sm:aspect-auto sm:h-full" />
          <Photo id="trabajo-campo" className="col-span-5 aspect-[4/5] rounded-[1.5rem] sm:col-span-2 sm:aspect-auto sm:h-full" />
        </div>
      </div>
    </section>
  );
}
