import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { business, mapsLink } from "@/data/business";
import { CookiePreferencesButton } from "@/components/layout/CookieNotice";
import { Logo } from "@/components/ui/Logo";
import { nav } from "@/data/nav";
import { categories } from "@/data/catalog";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

const heading = "text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-white/60";
const link = "text-white/70 transition-colors hover:text-white";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      {/* Línea de marca: naranja del rayo hacia el azul de la casa */}
      <div aria-hidden="true" className="h-px bg-[linear-gradient(90deg,transparent,#ec6631_30%,#154a9a_70%,transparent)]" />

      {/* Llamado final */}
      <div className="relative">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 [background:radial-gradient(50%_120%_at_85%_0%,rgba(21,74,154,0.28),transparent_70%)]" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between md:py-14">
          <div>
            <p className="font-wide text-2xl font-bold tracking-tight sm:text-3xl">¿Tienes un proyecto o una lista de materiales?</p>
            <p className="mt-2 text-white/65">Escríbenos y te ayudamos a cotizar, sin costo.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={waLink(`Hola ${business.name}, quisiera una cotización.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-wasi-deep px-6 font-semibold text-white hover:bg-wasi-deeper active:scale-[0.98]"
            >
              <WhatsAppIcon className="size-5" />
              Cotizar por WhatsApp
            </a>
            <a
              href={`tel:${business.phoneE164}`}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 px-6 font-semibold text-white transition hover:border-white/60 active:scale-[0.98]"
            >
              <Phone className="size-4" />
              {business.phoneDisplay}
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 border-t border-white/10 px-5 pb-12 pt-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-12">
        <div className="sm:col-span-2 lg:col-span-4">
          <Logo tone="light" />
          <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-white/60">{business.description}</p>
          <a
            href={business.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-4 text-sm text-white/80 transition hover:border-white/50 hover:text-white"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
              <path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.5 1.6-1.5h1.7V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.4H7.7V14h2.7v8h3.1Z" />
            </svg>
            Síguenos en Facebook
          </a>
        </div>
        <nav aria-label="Secciones" className="lg:col-span-2">
          <p className={heading}>Sitio</p>
          <ul className="mt-4 space-y-2.5">
            {nav.map((n) => (
              <li key={n.href}>
                <Link prefetch={false} href={n.href} className={link}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Categorías" className="lg:col-span-3">
          <p className={heading}>Categorías</p>
          <ul className="mt-4 space-y-2.5">
            {categories
              .filter((c) => c.verified)
              .map((c) => (
                <li key={c.slug}>
                  <Link prefetch={false} href={`/catalogo/${c.slug}`} className={link}>
                    {c.name}
                  </Link>
                </li>
              ))}
            <li>
              <Link prefetch={false} href="/catalogo" className={`${link} inline-flex items-center gap-1`}>
                Ver todo el catálogo <ArrowUpRight className="size-3.5" />
              </Link>
            </li>
          </ul>
        </nav>
        <address className="not-italic sm:col-span-2 lg:col-span-3">
          <p className={heading}>Visítanos</p>
          <ul className="mt-4 space-y-3.5 text-white/70">
            <li>
              <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="group flex gap-3 transition-colors hover:text-white">
                <MapPin className="mt-0.5 size-4 shrink-0 text-wasi" />
                <span>
                  {business.address.street}
                  <br />
                  {business.address.city}, {business.address.region}
                  <span className="mt-1 flex items-center gap-1 text-sm text-casa-soft group-hover:underline">
                    Cómo llegar <ArrowUpRight className="size-3.5" />
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={`tel:${business.phoneE164}`} className="flex gap-3 transition-colors hover:text-white">
                <Phone className="mt-0.5 size-4 shrink-0 text-wasi" />
                {business.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${business.email}`} className="flex gap-3 break-all transition-colors hover:text-white">
                <Mail className="mt-0.5 size-4 shrink-0 text-wasi" />
                {business.email}
              </a>
            </li>
          </ul>
        </address>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 pb-24 text-xs text-white/60 sm:flex-row sm:justify-between sm:px-8 sm:pb-6">
          <p>
            © {business.name}. {business.address.city}, {business.address.country}.
          </p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link prefetch={false} href="/privacidad" className="inline-flex min-h-8 items-center underline-offset-4 hover:text-white hover:underline">
              Aviso de privacidad
            </Link>
            <Link prefetch={false} href="/terminos" className="inline-flex min-h-8 items-center underline-offset-4 hover:text-white hover:underline">
              Términos y condiciones
            </Link>
            <CookiePreferencesButton className="inline-flex min-h-8 items-center underline-offset-4 hover:text-white hover:underline" />
            <Link prefetch={false} href="/pedido" className="inline-flex min-h-8 items-center underline-offset-4 hover:text-white hover:underline">
              Sigue tu pedido
            </Link>
            <a href="/panel/ingresar" data-acceso-dueno="" rel="nofollow" className="inline-flex min-h-8 items-center underline-offset-4 hover:text-white hover:underline">
              Acceso del dueño
            </a>
            <span>Por tu seguridad, las instalaciones eléctricas deben realizarlas personas calificadas.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
