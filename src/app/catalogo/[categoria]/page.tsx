import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categories, getCategory } from "@/data/catalog";
import { PageHero } from "@/components/ui/PageHero";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { withSeo } from "@/lib/seo";

export function generateStaticParams() {
  return categories.map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/catalogo/[categoria]">): Promise<Metadata> {
  const { categoria } = await params;
  const c = getCategory(categoria);
  if (!c) return {};
  return withSeo({
    title: `${c.name} en Shushufindi`,
    description: `${c.description} WASI Electricidad, Shushufindi. Consulta disponibilidad por WhatsApp.`,
    alternates: { canonical: `/catalogo/${c.slug}` },
  });
}

export default async function CategoryPage({ params }: PageProps<"/catalogo/[categoria]">) {
  const { categoria } = await params;
  const c = getCategory(categoria);
  if (!c) notFound();
  return (
    <>
      <PageHero
        eyebrow="Catálogo"
        title={c.name}
        intro={c.description}
        crumbs={[
          { href: "/catalogo", label: "Catálogo" },
          { href: `/catalogo/${c.slug}`, label: c.name },
        ]}
      />
      <CatalogBrowser key={c.slug} initialCategory={c.slug} />
    </>
  );
}
