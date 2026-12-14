import type { Metadata } from "next";
import { HandHeart, ShieldCheck, Wrench } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { PhotoBand } from "@/components/home/PhotoBand";
import { Facade } from "@/components/home/Facade";
import { WasiMark } from "@/components/ui/Logo";
import { Button, Eyebrow } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { business, mapsLink } from "@/data/business";
import { withSeo } from "@/lib/seo";

export const metadata: Metadata = withSeo({
  title: "Nosotros",
  description:
    "WASI Electricidad: tu destino para soluciones eléctricas confiables en Shushufindi. Atención cordial, asistencia técnica profesional y productos de calidad.",
  alternates: { canonical: "/nosotros" },
});

const values = [
  { icon: HandHeart, t: "Cordialidad", d: "Atendemos a cada cliente con paciencia y cercanía." },
  { icon: Wrench, t: "Profesionalismo", d: "Asistencia técnica de personal calificado." },
  { icon: ShieldCheck, t: "Calidad", d: "Una amplia selección de productos de marcas reconocidas." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Nosotros"
        title="Energía para tu casa,"
        accent="desde Shushufindi."
        intro="Somos tu destino para soluciones eléctricas confiables en Shushufindi. Ofrecemos atención cordial, asistencia técnica profesional y una amplia selección de productos de calidad."
        crumbs={[{ href: "/nosotros", label: "Nosotros" }]}
      />
      <PhotoBand
        photo="cierre-pueblo"
        eyebrow="WASI Electricidad · Shushufindi"
        title={<>Soluciones eléctricas <span className="text-wasi">confiables.</span></>}
      />
      <section className="bg-paper py-[clamp(3.5rem,7vw,6rem)]">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
          <Reveal>
            <div data-reveal>
              <Eyebrow className="text-ink/60">Nuestro nombre</Eyebrow>
            </div>
            <h2 data-reveal className="mt-4 font-wide text-[clamp(2rem,5vw,4rem)] font-extrabold tracking-[-0.03em] leading-[0.95]">
              Wasi significa <span className="text-wasi">casa.</span>
            </h2>
            <p data-reveal className="mt-6 text-lg text-ink/70">
              En kichwa, <em>wasi</em> es casa. Nuestro símbolo, una casa con un rayo, resume lo que hacemos: llevar
              energía segura, eficiente y de calidad a los hogares y negocios de nuestra comunidad.
            </p>
            <p data-reveal className="mt-4 text-lg text-ink/70">
              Nos encuentras en la {business.address.street}, en {business.address.city}, con la atención de nuestro
              gerente propietario, {business.owner}.
            </p>
            <div data-reveal className="mt-8 flex flex-wrap gap-3">
              <Button href={mapsLink} external variant="dark">
                Cómo llegar
              </Button>
              <Button href="/contacto" variant="ghost">
                Contáctanos
              </Button>
            </div>
          </Reveal>
          <Reveal>
            <div data-reveal className="relative overflow-hidden rounded-[28px] bg-ink px-4 pb-10 pt-16">
              <div className="pointer-events-none absolute inset-0 [background:radial-gradient(ellipse_at_50%_100%,rgba(236,102,49,0.4),transparent_65%)]" />
              <div className="relative [&>div]:!w-full [&>div]:!min-w-0">
                <Facade />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
      <section className="bg-ink py-[clamp(3.5rem,7vw,6rem)] text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <WasiMark className="size-10 text-wasi" />
            <h2 className="font-wide text-[clamp(2rem,4.4vw,3.4rem)] font-extrabold tracking-[-0.03em]">Lo que nos define</h2>
          </div>
          <Reveal as="ul" className="mt-12 grid gap-5 md:grid-cols-3" stagger={0.12}>
            {values.map(({ icon: Icon, t, d }) => (
              <li key={t} data-reveal className="rounded-[20px] border border-white/10 bg-ink-2 p-8">
                <Icon className="size-8 text-wasi" />
                <h3 className="mt-6 font-wide text-2xl font-extrabold">{t}</h3>
                <p className="mt-2 text-white/65">{d}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>
    </>
  );
}
