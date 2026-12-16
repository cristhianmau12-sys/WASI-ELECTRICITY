import type { Metadata, Viewport } from "next";
import { Archivo, Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { business } from "@/data/business";
import { ogImage } from "@/lib/seo";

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

export const viewport: Viewport = { themeColor: "#0b1220" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-EC" className={`${archivo.variable} ${jakarta.variable} ${inter.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
