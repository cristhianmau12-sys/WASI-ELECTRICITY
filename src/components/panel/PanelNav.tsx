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
          className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-[0.95rem] font-medium text-white/85 hover:bg-white/10 hover:text-white aria-[current=page]:bg-ink/35 aria-[current=page]:text-white aria-[current=page]:shadow-[inset_5px_0_0_var(--color-wasi-deep)]"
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
      className="fixed inset-x-0 bottom-0 z-30 grid ef-inferior border-t border-line bg-white pb-[env(safe-area-inset-bottom)] print:hidden lg:hidden"
    >
      {path !== "/panel/solicitudes/nueva" && <AccesoNueva />}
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

// En celular, el acceso naranja pasa al menú inferior.
export function NuevaSolicitudMovil() {
  const path = usePathname();
  if (path === "/panel/solicitudes/nueva") return null;
  return (
    <div className="flex items-center gap-1">
      <Link href="/panel/solicitudes/nueva?canal=WhatsApp" aria-label="Nueva solicitud desde WhatsApp" title="Nueva solicitud de WhatsApp"
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-transparent bg-ef-ok-bg px-2 text-sm font-semibold text-ef-ok">
        <MessageCirclePlus className="size-5" aria-hidden /><span className="hidden lg:inline">Desde WhatsApp</span>
      </Link>
      <div className="hidden lg:block"><AccesoNueva /></div>
    </div>
  );
}

function AccesoNueva() {
  return (
    <Link href="/panel/solicitudes/nueva" aria-label="Nueva solicitud"
      className="ef-nueva inline-flex min-h-11 items-center justify-center gap-1 rounded-xl bg-wasi-deep px-3 text-sm font-semibold text-white hover:bg-wasi-deeper">
      <Plus className="size-6 lg:size-4" aria-hidden />
      <span className="hidden lg:inline">Nueva solicitud</span>
    </Link>
  );
}
