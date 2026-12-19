"use client";

import { Cuenta } from "./Buscador";
import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { BarChart3, FileChartColumn, CalendarClock, FileText, House, Inbox, Menu, MessageCirclePlus, Package, Plus, Users, Wrench } from "lucide-react";

/**
 * Navegación del panel: lateral en escritorio, barra inferior en el celular.
 * En el celular caben cinco: lo diario va a la vista y el resto queda en "Más".
 */
const SECCIONES = [
  { href: "/panel", texto: "Hoy", Icono: House },
  { href: "/panel/solicitudes", texto: "Solicitudes", Icono: Inbox },
  { href: "/panel/cotizaciones", texto: "Cotizaciones", Icono: FileText },
  { href: "/panel/agenda", texto: "Agenda", Icono: CalendarClock },
  { href: "/panel/trabajos", texto: "Trabajos", Icono: Wrench },
  { href: "/panel/clientes", texto: "Clientes", Icono: Users },
  { href: "/panel/productos", texto: "Productos", Icono: Package },
  { href: "/panel/indicadores", texto: "Indicadores", Icono: BarChart3 },
  { href: "/panel/reporte", texto: "Reporte mensual", Icono: FileChartColumn },
] as const;

const EN_MAS = ["/panel/trabajos", "/panel/clientes", "/panel/productos", "/panel/indicadores", "/panel/reporte", "/panel/mas"];
const INFERIOR = [...SECCIONES.slice(0, 4), { href: "/panel/mas", texto: "Más", Icono: Menu }] as const;

const activa = (path: string, href: string) =>
  href === "/panel" ? path === "/panel" : href === "/panel/mas" ? EN_MAS.some((h) => path.startsWith(h)) : path.startsWith(href);

function Lateral({ path }: { path: string }) {
  return (
    <nav aria-label="Secciones del panel" className="grid gap-1">
      {SECCIONES.map(({ href, texto, Icono }) => (
        <Link
          key={href}
          href={href}
          aria-current={activa(path, href) ? "page" : undefined}
          className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-[0.95rem] font-medium text-white/85 hover:bg-ink-3 hover:text-white aria-[current=page]:bg-casa aria-[current=page]:text-white aria-[current=page]:shadow-[inset_3px_0_0_var(--color-wasi)]"
        >
          <Icono className="size-5" aria-hidden />
          {texto}<Cuenta nombre={texto} />
        </Link>
      ))}
    </nav>
  );
}

function Inferior({ path }: { path: string }) {
  return (
    <nav
      aria-label="Secciones del panel"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-[1fr_1.35fr_1.6fr_1fr_1fr] border-t border-line bg-white pb-[env(safe-area-inset-bottom)] print:hidden lg:hidden"
    >
      {INFERIOR.map(({ href, texto, Icono }) => (
        <Link
          key={href}
          href={href}
          aria-current={activa(path, href) ? "page" : undefined}
          className="relative flex min-h-16 flex-col items-center justify-center gap-1 text-[0.68rem] font-semibold text-ink/75 aria-[current=page]:text-casa aria-[current=page]:bg-casa-tint aria-[current=page]:shadow-[inset_0_3px_var(--color-casa)]"
        >
          <Icono className="size-5" aria-hidden />
          {texto}<Cuenta nombre={texto} />
        </Link>
      ))}
    </nav>
  );
}

/*
 * La ruta actual solo se conoce al pedir la página: el menú se dibuja primero
 * sin resaltar y se marca la sección activa en cuanto llega (Cache Components).
 */
function ConRuta({ Menu }: { Menu: (p: { path: string }) => React.ReactNode }) {
  return <Menu path={usePathname()} />;
}

export function PanelNavLateral() {
  return (
    <Suspense fallback={<Lateral path="" />}>
      <ConRuta Menu={Lateral} />
    </Suspense>
  );
}

export function PanelNavInferior() {
  return (
    <Suspense fallback={<Inferior path="" />}>
      <ConRuta Menu={Inferior} />
    </Suspense>
  );
}

// La acción vive en la cabecera para que no tape filas ni controles en pantallas chicas.
export function NuevaSolicitudMovil() {
  const path = usePathname();
  if (path === "/panel/solicitudes/nueva") return null;
  return (
    <div className="flex items-center gap-1">
      <Link href="/panel/solicitudes/nueva?canal=WhatsApp" aria-label="Nueva solicitud de WhatsApp" title="Nueva solicitud de WhatsApp"
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-white/30 px-2 text-sm font-semibold lg:border-line lg:text-ef-ok">
        <MessageCirclePlus className="size-5" aria-hidden /><span className="hidden lg:inline">Desde WhatsApp</span>
      </Link>
      <Link href="/panel/solicitudes/nueva" aria-label="Nueva solicitud"
        className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-wasi-deep px-3 text-sm font-semibold text-white hover:bg-wasi-deeper">
        <Plus className="size-4" aria-hidden /> Nueva<span className="hidden lg:inline">solicitud</span>
      </Link>
    </div>
  );
}
