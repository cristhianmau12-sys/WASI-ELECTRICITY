import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { business, mapsLink } from "@/data/business";
import { Logo } from "@/components/ui/Logo";
import { nav } from "@/data/nav";
import { categories } from "@/data/catalog";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-12 border-t border-white/10 px-5 pb-10 pt-12 sm:px-8 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo tone="light" />
          <p className="mt-5 max-w-xs text-white/60">{business.description}</p>
          <a
            href={business.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-white/80 hover:border-wasi hover:text-white"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
              <path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.5 1.6-1.5h1.7V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.4H7.7V14h2.7v8h3.1Z" />
            </svg>
            Síguenos en Facebook
          </a>
        </div>
        <nav aria-label="Secciones" className="md:col-span-2">
          <p className="font-mono text-xs uppercase tracking-widest text-white/40">Sitio</p>
          <ul className="mt-4 space-y-2.5">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-white/75 hover:text-wasi">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Categorías" className="md:col-span-3">
          <p className="font-mono text-xs uppercase tracking-widest text-white/40">Categorías</p>
          <ul className="mt-4 space-y-2.5">
            {categories.filter((c) => c.verified).map((c) => (
              <li key={c.slug}>
                <Link href={`/catalogo/${c.slug}`} className="text-white/75 hover:text-wasi">
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/catalogo" className="text-white/75 hover:text-wasi">
                Ver todo el catálogo
              </Link>
            </li>
          </ul>
        </nav>
        <address className="not-italic md:col-span-3">
          <p className="font-mono text-xs uppercase tracking-widest text-white/40">Visítanos</p>
          <ul className="mt-4 space-y-3 text-white/75">
            <li>
              <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="flex gap-3 hover:text-wasi">
                <MapPin className="mt-0.5 size-4 shrink-0 text-wasi" />
                {business.address.street}, {business.address.city}, {business.address.region}
              </a>
            </li>
            <li>
              <a href={`tel:${business.phoneE164}`} className="flex gap-3 hover:text-wasi">
                <Phone className="mt-0.5 size-4 shrink-0 text-wasi" />
                {business.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${business.email}`} className="flex gap-3 break-all hover:text-wasi">
                <Mail className="mt-0.5 size-4 shrink-0 text-wasi" />
                {business.email}
              </a>
            </li>
          </ul>
        </address>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none select-none px-4 text-center font-wide text-[22vw] font-black leading-[0.8] tracking-tighter text-white/[0.04]"
      >
        WASI
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-white/45 sm:flex-row sm:justify-between sm:px-8">
          <p>© {business.name}. Shushufindi, Ecuador.</p>
          <p>Las instalaciones eléctricas deben realizarlas personas calificadas.</p>
        </div>
      </div>
    </footer>
  );
}
