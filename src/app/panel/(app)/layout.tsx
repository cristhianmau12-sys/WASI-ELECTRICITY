import { connection } from "next/server";
import { Suspense } from "react";
import { Buscador, Contadores } from "@/components/panel/Buscador";
import { Globe, LogOut } from "lucide-react";
import { WasiHouse } from "@/components/ui/Logo";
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
        <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-ink px-3 py-5 text-white print:hidden lg:flex">
          <div className="mb-5 flex items-center gap-3 border-b border-white/15 px-3 pb-5">
            <WasiHouse tone="light" className="h-7 w-auto" />
            <div className="leading-none">
              <div className="font-wide text-xl font-extrabold text-wasi">WASI</div>
              <div className="mt-1 text-xs font-medium text-white/75">ElectroFlow</div>
            </div>
          </div>
          <PanelNavLateral />
          <a href="/" className="mt-auto flex min-h-11 items-center gap-2 px-3 text-sm text-white/70 hover:text-white">
            <Globe className="size-4" aria-hidden />
            Ver la web como dueño
          </a>
          <form action={salirAccion} className="border-t border-ink-3 px-3 pt-3">
            <button className="flex min-h-11 items-center gap-2 text-sm text-white/70 hover:text-white">
              <LogOut className="size-4" aria-hidden />
              Cerrar sesión
            </button>
          </form>
        </aside>
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-1 bg-ink px-2 py-2 text-white print:hidden lg:flex-row-reverse lg:border-b lg:border-line lg:bg-white lg:px-10 lg:py-3 lg:text-ink">
            <div className="flex items-center gap-2 lg:hidden">
              <WasiHouse tone="light" className="h-6 w-auto" />
              <span className="font-wide text-lg font-extrabold text-wasi">WASI</span>
              <span className="hidden text-sm text-white/80 min-[430px]:inline">ElectroFlow</span>
            </div>
            <div className="flex items-center gap-1 lg:w-full lg:justify-between">
              <Buscador />
              <Suspense><NuevaSolicitudMovil /></Suspense>
              <a href="/" className="flex lg:hidden min-h-11 min-w-11 items-center justify-center gap-1.5 px-2 text-sm text-white">
                <Globe className="size-4" aria-hidden />
                <span className="max-sm:sr-only">Ver web</span>
              </a>
              <form className="lg:hidden" action={salirAccion}>
                <button className="flex lg:hidden min-h-11 min-w-11 items-center justify-center gap-1.5 px-2 text-sm text-white" aria-label="Cerrar sesión">
                  <LogOut className="size-4" aria-hidden />
                  <span className="max-sm:sr-only">Salir</span>
                </button>
              </form>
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
    <p className="bg-casa-tint px-2 py-1.5 text-center text-xs text-casa print:hidden">
      <strong>Demo</strong> · Datos ficticios que se borran al reiniciar.
    </p>
  );
}
