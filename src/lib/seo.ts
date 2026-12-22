import type { Metadata } from "next";
import { business } from "@/data/business";

/** Imagen para compartir: foto real del local de noche, 1200×630 (public/og-wasi.jpg). */
export const ogImage = {
  url: "/og-wasi.jpg",
  width: 1200,
  height: 630,
  alt: "Local de WASI Electricidad en Shushufindi de noche, con estanterías de material eléctrico",
};

type PageMeta = {
  title: string;
  description: string;
  alternates: { canonical: string };
};

/** Agrega la ciudad al título solo si entra en lo que Google muestra (unos 60 caracteres con la marca). */
export function localTitle(name: string) {
  const local = `${name} en Shushufindi`;
  return `${local} | ${business.name}`.length <= 60 ? local : name;
}

/**
 * Completa los metadatos de una página con su vista previa para redes (Open Graph y Twitter).
 *
 * Sin esto, cada página heredaba el título y la descripción del inicio, así que un enlace a
 * /energia-solar compartido por WhatsApp o Facebook mostraba "La energía llega a casa" en vez del
 * tema de la página, y sin imagen.
 */
export function withSeo(meta: PageMeta): Metadata {
  const title = `${meta.title} | ${business.name}`;
  return {
    ...meta,
    openGraph: {
      type: "website",
      locale: "es_EC",
      siteName: business.name,
      title,
      description: meta.description,
      url: meta.alternates.canonical,
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title, description: meta.description, images: [ogImage] },
  };
}

/** Serializa JSON-LD para un <script> sin permitir que un texto cierre la etiqueta (`</script>`). */
export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
