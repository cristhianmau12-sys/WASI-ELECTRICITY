import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { tools } from "@/components/tools/tools";
import { RoomPlanner } from "@/components/tools/RoomPlanner";
import { LedSwap } from "@/components/tools/LedSwap";
import { ShareDemo } from "@/components/tools/ShareDemo";
import { VisitScheduler } from "@/components/tools/VisitScheduler";
import { SolarReminder } from "@/components/tools/SolarReminder";
import { ReferNeighbor } from "@/components/tools/ReferNeighbor";
import { InstallApp } from "@/components/tools/InstallApp";
import { cn } from "@/lib/cn";
import { withSeo } from "@/lib/seo";

export const metadata: Metadata = withSeo({
  title: "Herramientas gratis: lista de materiales, ahorro LED y más",
  description:
    "Arma la lista de materiales de tu instalación por ambientes, calcula cuánto ahorras con focos LED, agenda una visita técnica y recuerda el mantenimiento de tus paneles solares. WASI Electricidad, Shushufindi.",
  alternates: { canonical: "/herramientas" },
});

const body = {
  "arma-tu-instalacion": <RoomPlanner />,
  "reemplaza-tu-foco": <LedSwap />,
  "compartir-lista": <ShareDemo />,
  "agenda-visita": <VisitScheduler />,
  "mantenimiento-solar": <SolarReminder />,
  recomienda: <ReferNeighbor />,
  "instala-la-app": <InstallApp />,
} as const;

export default function ToolsPage() {
  return (
    <>
      <PageHero
        eyebrow="Herramientas gratis"
        title="Planifica, calcula"
        accent="y pide fácil."
        intro="Siete herramientas para armar tu pedido, ahorrar energía y cuidar tu instalación. Todo termina en tu lista de pedido o en WhatsApp."
        crumbs={[{ href: "/herramientas", label: "Herramientas" }]}
      >
        <ul className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {tools.map((t) => (
            <li key={t.id}>
              <a
                href={`/herramientas#${t.id}`}
                className="group flex h-full flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 transition hover:-translate-y-0.5 hover:border-wasi/60 hover:bg-wasi/10"
              >
                <span className="font-mono text-xs text-wasi">{t.n}</span>
                <span className="text-sm font-semibold leading-tight">{t.short}</span>
              </a>
            </li>
          ))}
        </ul>
      </PageHero>

      {tools.map((t, i) => (
        <section
          key={t.id}
          id={t.id}
          className={cn("scroll-mt-20 border-t border-white/[0.06] py-[clamp(3.5rem,7vw,6rem)] text-white", i % 2 ? "bg-[#0b1220]" : "bg-ink")}
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mb-10 grid gap-4 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-white/60">
                  <span className="grid size-8 place-items-center rounded-full bg-wasi-deep font-bold tracking-normal text-white">{t.n}</span>
                  Herramienta
                </p>
                <h2 className="mt-4 font-wide text-[clamp(2rem,4.4vw,3.4rem)] font-extrabold tracking-[-0.03em] leading-[0.98]">
                  {t.title} <span className="text-wasi">{t.accent}</span>
                </h2>
              </div>
              <p className="max-w-md text-white/65 lg:col-span-5 lg:justify-self-end">{t.intro}</p>
            </div>
            {body[t.id]}
          </div>
        </section>
      ))}
    </>
  );
}
