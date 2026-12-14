import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { withSeo } from "@/lib/seo";

export const metadata: Metadata = withSeo({
  title: "Catálogo de productos eléctricos",
  description:
    "Catálogo de WASI Electricidad en Shushufindi: iluminación LED Sylvania, paneles solares, focos para crianza de aves y más. Consulta disponibilidad por WhatsApp.",
  alternates: { canonical: "/catalogo" },
});

export default function CatalogPage() {
  return (
    <>
      <PageHero
        eyebrow="Catálogo"
        title="Encuentra lo que necesitas"
        accent="y cotízalo al instante."
        intro="Busca por nombre o categoría, consulta la disponibilidad de cada producto o arma tu lista y envíala completa por WhatsApp."
        crumbs={[{ href: "/catalogo", label: "Catálogo" }]}
      />
      <CatalogBrowser />
    </>
  );
}
