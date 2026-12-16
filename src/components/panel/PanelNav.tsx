"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { CalendarClock, FileText, House, Inbox, Plus, Users } from "lucide-react";

/**
 * Navegación del panel: lateral en escritorio, barra inferior en el celular.
 * Solo están las secciones construidas; trabajos y reportes se suman en la Fase 5.
 */
const SECCIONES = [
  { href: "/panel", texto: "Hoy", Icono: House },
  { href: "/panel/solicitudes", texto: "Solicitudes", Icono: Inbox },
  { href: "/panel/cotizaciones", texto: "Cotizaciones", Icono: FileText },
  { href: "/panel/agenda", texto: "Agenda", Icono: CalendarClock },
  { href: "/panel/clientes", texto: "Clientes", Icono: Users },
] as const;

const activa = (path: string, href: string) => (href === "/panel" ? path === "/panel" : path.startsWith(href));

function Lateral({ path }: { path: string }) {
  return (
    <nav aria-label="Secciones del panel" className="grid gap-1">
      {SECCIONES.map(({ href, texto, Icono }) => (
        <Link
          key={href}
          href={href}
          aria-current={activa(path, href) ? "page" : undefined}
          className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-[0.95rem] font-medium text-white/75 hover:bg-ink-3 hover:text-white aria-[current=page]:bg-ink-3 aria-[current=page]:text-white aria-[current=page]:shadow-[inset_3px_0_0_var(--color-wasi)]"
        >
          <Icono className="size-5" aria-hidden />
          {texto}
        </Link>
      ))}
    </nav>
  );
}

function Inferior({ path }: { path: string }) {
  return (
    <nav
      aria-label="Secciones del panel"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] print:hidden lg:hidden"
    >
      {SECCIONES.map(({ href, texto, Icono }) => (
        <Link
          key={href}
          href={href}
          aria-current={activa(path, href) ? "page" : undefined}
          className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.68rem] font-semibold text-ink/60 aria-[current=page]:text-wasi-deep"
        >
          <Icono className="size-5" aria-hidden />
          {texto}
        </Link>
      ))}
      {/* Botón fijo "Nueva solicitud" encima de la barra (no se muestra en el propio formulario). */}
      {path !== "/panel/solicitudes/nueva" && !path.startsWith("/panel/cotizaciones/") && (
        <Link
          href="/panel/solicitudes/nueva"
          aria-label="Nueva solicitud"
          className="absolute -top-16 right-4 grid size-13 place-items-center rounded-full bg-wasi-deep text-white shadow-float"
        >
          <Plus className="size-6" aria-hidden />
        </Link>
      )}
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
