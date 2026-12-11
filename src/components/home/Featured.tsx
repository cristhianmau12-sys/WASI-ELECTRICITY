import { SplitHeading } from "@/components/motion/SplitHeading";
import { products } from "@/data/catalog";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Button, Eyebrow } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";

export function Featured() {
  const featured = products.filter((p) => p.featured);
  return (
    <section className="bg-paper pt-6 pb-[clamp(3.5rem,7vw,6rem)]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div data-reveal>
            <Eyebrow className="text-ink/60">Productos destacados</Eyebrow>
            <SplitHeading className="mt-4 max-w-xl font-wide text-[clamp(2rem,5vw,4rem)] font-black leading-[0.95]">
              Productos <span className="text-wasi">destacados.</span>
            </SplitHeading>
          </div>
          <p data-reveal className="max-w-sm text-ink/65">
            Consulta precio y disponibilidad por WhatsApp, o agrega varios a tu lista y cotízalos en un solo mensaje.
          </p>
        </Reveal>
        <Reveal className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3" stagger={0.12}>
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </Reveal>
        <div className="mt-12 flex justify-center">
          <Button href="/catalogo" variant="dark">
            Explorar el catálogo
          </Button>
        </div>
      </div>
    </section>
  );
}
