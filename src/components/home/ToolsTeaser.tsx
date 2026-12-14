import Link from "next/link";
import { ArrowUpRight, CalendarCheck, ClipboardList, Lightbulb, Smartphone } from "lucide-react";

const items = [
  { id: "arma-tu-instalacion", icon: ClipboardList, t: "Arma tu instalación", d: "Lista de materiales por ambientes." },
  { id: "reemplaza-tu-foco", icon: Lightbulb, t: "¿Qué LED necesito?", d: "Mira cuánto ahorras al mes." },
  { id: "agenda-visita", icon: CalendarCheck, t: "Agenda una visita", d: "Elige día y franja." },
  { id: "instala-la-app", icon: Smartphone, t: "WASI en tu teléfono", d: "Instálala como una app." },
];

/** Acceso a las herramientas desde el inicio. */
export function ToolsTeaser() {
  return (
    <section className="bg-paper pb-[clamp(3.5rem,7vw,6rem)]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-wide text-[clamp(1.7rem,3.4vw,2.6rem)] font-extrabold leading-[1] tracking-[-0.03em]">
            Herramientas <span className="text-wasi">gratis</span>
          </h2>
          <Link href="/herramientas" className="inline-flex items-center gap-1.5 font-semibold text-casa hover:underline">
            Ver las 7 herramientas <ArrowUpRight className="size-4" />
          </Link>
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ id, icon: Icon, t, d }) => (
            <li key={id}>
              <Link
                href={`/herramientas#${id}`}
                className="group relative flex h-full flex-col overflow-hidden rounded-[20px] bg-ink p-5 text-white shadow-lift transition-transform duration-200 hover:-translate-y-0.5"
              >
                <span aria-hidden className="absolute -right-10 -top-10 size-32 rounded-full bg-[radial-gradient(circle,rgba(236,102,49,0.45),transparent_65%)] opacity-60 transition-opacity duration-500 group-hover:opacity-100" />
                <Icon className="relative size-8 text-wasi" />
                <p className="relative mt-6 font-wide text-lg font-bold leading-tight">{t}</p>
                <p className="relative text-sm text-white/60">{d}</p>
                <ArrowUpRight className="absolute bottom-4 right-4 size-4 text-white/30 transition group-hover:text-wasi" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
