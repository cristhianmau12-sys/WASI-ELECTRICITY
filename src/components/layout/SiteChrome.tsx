import type { ReactNode } from "react";
import { business, mapsLink } from "@/data/business";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { QuoteProvider } from "@/components/catalog/QuoteProvider";
import { QuoteDrawer } from "@/components/catalog/QuoteDrawer";
import { QuoteBar } from "@/components/catalog/QuoteBar";
import { RegisterSW } from "@/components/tools/RegisterSW";
import { SharedListPrompt } from "@/components/catalog/SharedListPrompt";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { AutoReveal } from "@/components/motion/AutoReveal";
import { jsonLdString } from "@/lib/seo";
import { LeadGate } from "@/components/leads/LeadGate";
import { Analytics } from "@/components/leads/Analytics";
import { OwnerBar } from "@/components/layout/OwnerBar";

/**
 * Marco de la web pública: cabecera, pie, WhatsApp, lista de pedido, captación y analítica.
 * Lo usan el grupo de rutas (sitio) y la página 404. El panel /panel no lo carga.
 */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["HardwareStore", "ElectricalContractor"],
  "@id": `${business.siteUrl}/#negocio`,
  name: business.name,
  description: business.description,
  url: business.siteUrl,
  logo: `${business.siteUrl}/icon-512.png`,
  image: `${business.siteUrl}/img/real-local-noche-full.webp`,
  telephone: business.phoneE164,
  email: business.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: business.address.street,
    addressLocality: business.address.city,
    addressRegion: business.address.region,
    addressCountry: business.address.countryCode,
  },
  hasMap: mapsLink,
  areaServed: business.areaServed.map((name) => ({ "@type": "Place", name })),
  knowsAbout: ["Paneles solares", "Instalaciones eléctricas", "Iluminación LED", "Material eléctrico"],
  makesOffer: [
    { "@type": "Offer", itemOffered: { "@type": "Service", name: "Instalación de paneles solares" } },
    { "@type": "Offer", itemOffered: { "@type": "Service", name: "Asistencia técnica eléctrica" } },
    { "@type": "Offer", itemOffered: { "@type": "Service", name: "Asesoría y cotización sin costo" } },
  ],
  sameAs: [business.facebook, ...(business.googleProfile ? [business.googleProfile] : [])],
};

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <LeadGate>
        <QuoteProvider>
          <SmoothScroll />
          <AutoReveal />
          <OwnerBar />
          <Header />
          <main id="contenido">{children}</main>
          <Footer />
          <WhatsAppFloat />
          <QuoteBar />
          <SharedListPrompt />
          <RegisterSW />
          <QuoteDrawer />
        </QuoteProvider>
      </LeadGate>
      <Analytics />
    </>
  );
}
