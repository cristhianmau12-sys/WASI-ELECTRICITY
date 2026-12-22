import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { business } from "@/data/business";
import { ogImage } from "@/lib/seo";

const archivo = localFont({ preload: false, src: "./fonts/archivo.woff2", variable: "--font-archivo", weight: "100 900", display: "swap", declarations: [{ prop: "font-stretch", value: "62% 125%" }] });
const jakarta = localFont({ src: "./fonts/plus-jakarta-sans.woff2", variable: "--font-jakarta", weight: "200 800", display: "swap" });
const inter = localFont({ preload: false, src: "./fonts/inter.woff2", variable: "--font-inter", weight: "100 900", display: "swap" });
const mono = localFont({ preload: false, src: "./fonts/jetbrains-mono.woff2", variable: "--font-jetbrains", weight: "100 800", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(business.siteUrl),
  title: {
    default: "Material eléctrico y paneles solares en Shushufindi | WASI",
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
