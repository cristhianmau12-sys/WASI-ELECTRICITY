import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getCategory, getProduct, products } from "@/data/catalog";
import { PageHero } from "@/components/ui/PageHero";
import { Illustration } from "@/components/ui/Illustration";
import { ProductActions } from "@/components/catalog/ProductActions";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Reveal } from "@/components/motion/Reveal";
import { business } from "@/data/business";
import { jsonLdString, localTitle, withSeo } from "@/lib/seo";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return { title: "Producto no encontrado", robots: { index: false } };
  return withSeo({
    title: localTitle(p.name),
    description: `${p.summary} Consulta disponibilidad en WASI Electricidad, Shushufindi.`,
    alternates: { canonical: `/producto/${p.slug}` },
  });
}

export default async function ProductPage({ params }: PageProps<"/producto/[slug]">) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const cat = getCategory(p.category)!;
  const related = products
    .filter((x) => x.slug !== p.slug)
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    category: cat.name,
    ...(p.brand ? { brand: { "@type": "Brand", name: p.brand } } : {}),
    seller: { "@type": "Organization", name: business.name },
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: "Catálogo", path: "/catalogo" },
      { name: cat.name, path: `/catalogo/${cat.slug}` },
      { name: p.name, path: `/producto/${p.slug}` },
    ].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${business.siteUrl}${c.path}` })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString([jsonLd, breadcrumbs]) }} />
      <PageHero
        eyebrow={cat.name}
        title={p.name}
        crumbs={[
          { href: "/catalogo", label: "Catálogo" },
          { href: `/catalogo/${cat.slug}`, label: cat.name },
          { href: `/producto/${p.slug}`, label: p.name },
        ]}
      />
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <div data-reveal className="relative aspect-[16/10] overflow-hidden rounded-[28px] bg-ink shadow-lift lg:sticky lg:aspect-square lg:top-28">
            {p.image ? (
              <Image src={p.image} alt={p.name} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" priority />
            ) : (
              <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(236,102,49,0.3),transparent_60%),radial-gradient(ellipse_80%_60%_at_100%_100%,rgba(21,74,154,0.35),transparent_70%),linear-gradient(160deg,#17223a,#0b1220)]">
                <Illustration name={p.illustration} className="size-1/2 text-white/85" strokeWidth={1.4} />
              </div>
            )}
            {p.brand && (
              <span className="absolute left-5 top-5 rounded-full bg-white px-3 py-1.5 font-mono text-xs uppercase tracking-widest text-ink">
                {p.brand}
              </span>
            )}
          </div>
        </Reveal>
        <Reveal className="flex flex-col">
          <p data-reveal className="text-xl leading-relaxed text-ink/80">
            {p.description}
          </p>
          {p.price && (
            <p data-reveal className="mt-6 font-wide text-3xl font-black">
              {p.price}
            </p>
          )}
          <div data-reveal className="mt-8">
            <ProductActions slug={p.slug} name={p.name} opciones={p.opciones} />
          </div>
          <div data-reveal className="mt-10">
            <h2 className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-ink/60">Características</h2>
            <dl className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
              {p.specs.map((s) => (
                <div key={s.label} className="flex justify-between gap-6 py-4">
                  <dt className="text-ink/60">{s.label}</dt>
                  <dd className="text-right font-mono font-medium">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div data-reveal className="mt-10">
            <h2 className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-ink/60">Ideal para</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {p.uses.map((u) => (
                <li key={u} className="rounded-full border border-line bg-white px-4 py-2 text-sm">
                  {u}
                </li>
              ))}
            </ul>
          </div>
          <p data-reveal className="mt-10 rounded-2xl border border-casa/15 bg-casa-tint p-5 text-sm text-ink/75">
            La disponibilidad y el precio se confirman por WhatsApp o en tienda. Si necesitas instalación, nuestro
            personal calificado puede ayudarte.
          </p>
        </Reveal>
      </div>
      {related.length > 0 && (
        <section className="border-t border-ink/10 bg-paper py-16">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <h2 className="font-wide text-3xl font-extrabold tracking-[-0.03em]">También te puede interesar</h2>
            <Reveal className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <ProductCard key={r.slug} product={r} />
              ))}
            </Reveal>
          </div>
        </section>
      )}
    </>
  );
}
