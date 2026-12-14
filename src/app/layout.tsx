import type { Metadata, Viewport } from "next";
import { Archivo, Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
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
import { jsonLdString, ogImage } from "@/lib/seo";
import { LeadGate } from "@/components/leads/LeadGate";
import { Analytics } from "@/components/leads/Analytics";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"], display: "swap" });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], display: "swap" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(business.siteUrl),
  title: {
    default: "WASI Electricidad | Material eléctrico y paneles solares en Shushufindi",
    template: "%s | WASI Electricidad",
  },
  description:
    "Material eléctrico, iluminación LED, paneles solares y asistencia técnica en Shushufindi, Sucumbíos. Consulta productos y pide tu cotización por WhatsApp.",
  keywords: [
    "material eléctrico Shushufindi",
    "paneles solares Shushufindi",
    "paneles solares Sucumbíos",
    "focos LED Sylvania",
    "tienda eléctrica Shushufindi",
    "instalación de paneles solares Sucumbíos",
    "electricista Shushufindi",
    "energía solar comunidades Amazonía",
    "material eléctrico Lago Agrio",
    "WASI Electricidad",
  ],
  openGraph: {
    type: "website",
    locale: "es_EC",
    siteName: business.name,
    title: "WASI Electricidad | La energía llega a casa",
    description: business.description,
    url: "/",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "WASI Electricidad | La energía llega a casa",
    description: business.description,
    images: [ogImage],
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#0a0c0f" };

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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-EC" className={`${archivo.variable} ${jakarta.variable} ${inter.variable} ${mono.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
        <LeadGate>
        <QuoteProvider>
          <SmoothScroll />
          <AutoReveal />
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
      </body>
    </html>
  );
}
