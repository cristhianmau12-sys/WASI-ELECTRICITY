import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { waLink } from "@/lib/whatsapp";
import { withSeo } from "@/lib/seo";

export const metadata: Metadata = withSeo({
  title: "Marcas",
  description: "Marcas que encuentras en WASI Electricidad, Shushufindi: iluminación LED Sylvania y más.",
  alternates: { canonical: "/marcas" },
});

/** Solo marcas confirmadas. Agregar aquí las que confirme el propietario. */
const brands = [
  {
    name: "Sylvania",
    line: "Iluminación LED",
    text: "Línea completa de focos LED de 9 W a 80 W, con alta eficiencia lumínica.",
    href: "/producto/focos-led-sylvania",
  },
];

export default function BrandsPage() {
  return (
    <>
      <PageHero
        eyebrow="Marcas"
        title="Marcas en las que"
        accent="puedes confiar."
        intro="Trabajamos con productos de calidad para que tu instalación dure. Pregúntanos por la marca que buscas."
        crumbs={[{ href: "/marcas", label: "Marcas" }]}
      />
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <Reveal className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {brands.map((b) => (
            <Link
              key={b.name}
              href={b.href}
              data-reveal
              className="group flex min-h-72 flex-col justify-between rounded-[28px] border border-ink/10 bg-white p-7 sm:p-10 transition hover:border-wasi"
            >
              <p className="font-mono text-xs uppercase tracking-widest text-wasi-deep">{b.line}</p>
              <p className="font-wide text-[clamp(2.5rem,7vw,5rem)] font-black leading-none tracking-tight transition group-hover:text-wasi">
                {b.name}
              </p>
              <p className="max-w-sm text-ink/65">{b.text}</p>
            </Link>
          ))}
          <div data-reveal className="flex min-h-72 flex-col justify-between rounded-[28px] bg-ink p-7 sm:p-10 text-white">
            <p className="font-mono text-xs uppercase tracking-widest text-white/60">¿Buscas otra marca?</p>
            <p className="font-wide text-3xl font-black leading-tight">Pregúntanos y te confirmamos si la tenemos.</p>
            <div>
              <Button href={waLink("Hola WASI Electricidad, ¿trabajan con la marca…?")} external variant="whatsapp">
                Consultar por WhatsApp
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </>
  );
}
