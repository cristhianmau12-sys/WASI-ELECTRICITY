import type { MetadataRoute } from "next";
import { business } from "@/data/business";
import { categories, products } from "@/data/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = business.siteUrl;
  const pages = ["", "/catalogo", "/energia-solar", "/herramientas", "/servicios", "/nosotros", "/marcas", "/contacto", "/privacidad", "/terminos"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, priority: p === "" ? 1 : 0.8 })),
    ...categories.map((c) => ({ url: `${base}/catalogo/${c.slug}`, priority: 0.6 })),
    ...products.map((p) => ({ url: `${base}/producto/${p.slug}`, priority: 0.7 })),
  ];
}
