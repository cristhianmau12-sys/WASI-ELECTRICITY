import { connection } from "next/server";
import { Suspense } from "react";
import { Buscador, Contadores } from "@/components/panel/Buscador";
import { Globe, LogOut } from "lucide-react";
import { Letrero } from "@/components/panel/Marca";
import { NuevaSolicitudMovil, PanelNavInferior, PanelNavLateral } from "@/components/panel/PanelNav";
import { salirAccion } from "../acciones";
import { modo } from "@/lib/electroflow/server";

export default function PanelAppLayout({ children }: LayoutProps<"/panel">) {
  return (
    <Suspense><Contadores>
      <Suspense>
        <AvisoDemo />
      </Suspense>
      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] print:block">
        <aside className="ef-lateral sticky top-0 hidden h-dvh flex-col overflow-y-auto px-3 py-5 text-white print:hidden lg:flex">
          <div className="mb-4 border-b border-white/25 px-3 pb-5 text-[1.65rem]">
            <Letrero />
            <div className="mt-4 text-xs font-semibold tracking-[.16em] uppercase">ElectroFlow</div>
          </div>
          <PanelNavLateral />
          <a href="/" className="mt-auto flex min-h-11 items-center gap-2 px-3 text-sm text-white/90 hover:text-white">
            <Globe className="size-4" aria-hidden />
            Ver la web como dueño
          </a>
          <form action={salirAccion} className="border-t border-white/25 px-3 pt-3">
            <button className="flex min-h-11 items-center gap-2 text-sm text-white/90 hover:text-white">
              <LogOut className="size-4" aria-hidden />
              Cerrar sesión
            </button>
          </form>
        </aside>
        <div className="min-w-0">
          <div className="sticky top-0 z-40 flex items-center justify-between gap-1 bg-casa px-2 py-2 text-white print:hidden lg:flex-row-reverse lg:border-b lg:border-line lg:bg-white lg:px-10 lg:py-3 lg:text-ink">
            <div className="pl-1 text-xl lg:hidden">
              <Letrero />
              <span className="sr-only">ElectroFlow</span>
            </div>
            <div className="flex items-center gap-1 lg:w-full lg:justify-between">
              <Buscador />
              <Suspense><NuevaSolicitudMovil /></Suspense>
            </div>
          </div>
          <main id="contenido" className="mx-auto w-full max-w-6xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8 print:p-0">
            {children}
          </main>
        </div>
      </div>
      <PanelNavInferior />
    </Contadores></Suspense>
  );
}

async function AvisoDemo() {
  await connection();
  if (modo() !== "demo") return null;
  return (
    <p className="bg-casa-tint px-2 py-1.5 text-center text-xs text-casa">
      <strong>Demo</strong> · Datos ficticios que se borran al reiniciar.
    </p>
  );
}
