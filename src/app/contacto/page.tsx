import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { ContactForm } from "@/components/ContactForm";
import { business, mapsEmbed, mapsLink } from "@/data/business";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

export const metadata: Metadata = {
  title: "Contacto y ubicación",
  description: `Visita WASI Electricidad en ${business.address.street}, Shushufindi, o escríbenos por WhatsApp al ${business.phoneDisplay}.`,
  alternates: { canonical: "/contacto" },
};

export default function ContactPage() {
  const channels = [
    { icon: WhatsAppIcon, label: "WhatsApp", value: business.phoneDisplay, href: waLink("Hola WASI Electricidad, quisiera hacer una consulta."), ext: true },
    { icon: Phone, label: "Teléfono", value: business.phoneDisplay, href: `tel:${business.phoneE164}` },
    { icon: Mail, label: "Correo", value: business.email, href: `mailto:${business.email}` },
    { icon: MapPin, label: "Dirección", value: `${business.address.street}, ${business.address.city}`, href: mapsLink, ext: true },
  ];
  return (
    <>
      <PageHero
        eyebrow="Contacto"
        title="Hablemos de"
        accent="tu proyecto."
        intro="Escríbenos, llámanos o visítanos en Shushufindi. Te respondemos con la información que necesitas."
        crumbs={[{ href: "/contacto", label: "Contacto" }]}
      />
      <div className="bg-sand">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-5">
          <div className="space-y-3 lg:col-span-2">
            {channels.map(({ icon: Icon, label, value, href, ext }) => (
              <a
                key={label}
                href={href}
                {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex items-center gap-5 rounded-2xl bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-25px_rgba(10,12,15,0.5)]"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-ink text-white transition group-hover:bg-wasi">
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-xs uppercase tracking-widest text-ink/50">{label}</span>
                  <span className="block break-words font-semibold">{value}</span>
                </span>
              </a>
            ))}
            <div className="rounded-2xl bg-white p-5">
              <p className="font-mono text-xs uppercase tracking-widest text-ink/50">Horario</p>
              {business.hours ? (
                <ul className="mt-2 space-y-1">
                  {business.hours.map((h) => (
                    <li key={h.days} className="flex justify-between">
                      <span>{h.days}</span>
                      <span className="font-mono">{h.time}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-ink/70">Escríbenos antes de tu visita y te confirmamos la atención.</p>
              )}
            </div>
          </div>
          <div className="lg:col-span-3">
            <ContactForm />
          </div>
        </div>
        <div className="relative h-[26rem] w-full">
          <iframe
            title="Mapa de ubicación de WASI Electricidad"
            src={mapsEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
      </div>
    </>
  );
}
