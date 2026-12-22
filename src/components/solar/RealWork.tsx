import { Photo } from "@/components/ui/Photo";
import { Button } from "@/components/ui/Button";
import { quoteRequest } from "@/lib/whatsapp";

/** Trabajos reales del equipo de WASI: instalaciones en techos y en el campo. */
export function RealWork() {
  return (
    <section className="bg-paper py-[clamp(3.5rem,7vw,6rem)]">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8">
        <div className="flex flex-col justify-center lg:col-span-4">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-ink/65">Trabajos reales</p>
          <h2 className="mt-4 font-wide text-[clamp(2rem,4.4vw,3.4rem)] font-extrabold tracking-[-0.03em] leading-[0.95]">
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
        <div className="grid gap-4 sm:h-[min(36rem,72svh)] sm:grid-cols-[1fr_0.95fr] lg:col-span-8">
          {[
            { id: "trabajo-techo" as const, cls: "aspect-[4/3]", tag: "En techo", text: "Paneles sobre techo de zinc" },
            { id: "trabajo-campo" as const, cls: "aspect-[4/5]", tag: "En el campo", text: "Estructura sobre postes de madera" },
          ].map((p) => (
            <Photo key={p.id} id={p.id} priority reveal={false} position="50% 35%" className={`${p.cls} sm:min-h-[16rem] rounded-[1.5rem] sm:aspect-auto sm:h-full`}>
              <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,transparent,rgba(11,18,32,0.85))] p-5 pt-16 text-white">
                <span className="rounded-full bg-wasi-deep px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-widest">{p.tag}</span>
                <p className="mt-2 font-wide text-lg font-bold">{p.text}</p>
              </div>
            </Photo>
          ))}
        </div>
      </div>
    </section>
  );
}
