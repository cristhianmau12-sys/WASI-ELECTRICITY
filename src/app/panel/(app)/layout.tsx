import { connection } from "next/server";
import { Suspense } from "react";
import { Globe, LogOut } from "lucide-react";
import { WasiHouse } from "@/components/ui/Logo";
import { PanelNavInferior, PanelNavLateral } from "@/components/panel/PanelNav";
import { salirAccion } from "../acciones";
import { modo } from "@/lib/electroflow/server";

export default function PanelAppLayout({ children }: LayoutProps<"/panel">) {
  return (
    <>
      <Suspense>
        <AvisoDemo />
      </Suspense>
      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] print:block">
        <aside className="sticky top-0 hidden h-dvh flex-col bg-ink px-3 py-5 text-white print:hidden lg:flex">
          <div className="mb-6 flex items-center gap-2.5 px-2">
            <WasiHouse tone="light" className="h-7 w-auto" />
            <div className="leading-none">
              <div className="font-wide text-xl font-extrabold text-wasi">WASI</div>
              <div className="mt-1 text-[0.7rem] text-white/60">ElectroFlow · Panel</div>
            </div>
          </div>
          <PanelNavLateral />
          <a href="/" className="mt-auto flex min-h-10 items-center gap-2 px-3 text-sm text-white/70 hover:text-white">
            <Globe className="size-4" aria-hidden />
            Ver la web como dueño
          </a>
          <form action={salirAccion} className="border-t border-ink-3 px-3 pt-3">
            <button className="flex min-h-10 items-center gap-2 text-sm text-white/70 hover:text-white">
              <LogOut className="size-4" aria-hidden />
              Cerrar sesión
            </button>
          </form>
        </aside>
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-2.5 print:hidden lg:hidden">
            <div className="flex items-center gap-2">
              <WasiHouse className="h-6 w-auto" />
              <span className="font-wide text-lg font-extrabold text-wasi-deep">WASI</span>
              <span className="text-sm text-ink/60">ElectroFlow</span>
            </div>
            <div className="flex items-center gap-1">
              <a href="/" className="flex min-h-10 items-center gap-1.5 px-1.5 text-sm text-ink/70">
                <Globe className="size-4" aria-hidden />
                Web
              </a>
              <form action={salirAccion}>
                <button className="flex min-h-10 items-center gap-1.5 text-sm text-ink/70" aria-label="Cerrar sesión">
                  <LogOut className="size-4" aria-hidden />
                  Salir
                </button>
              </form>
            </div>
          </div>
          <main id="contenido" className="mx-auto w-full max-w-6xl px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8 print:p-0">
            {children}
          </main>
        </div>
      </div>
      <PanelNavInferior />
    </>
  );
}

async function AvisoDemo() {
  await connection();
  if (modo() !== "demo") return null;
  return (
    <p className="bg-casa px-4 py-1.5 text-center text-[0.8rem] text-white print:hidden">
      <strong>Modo demostración:</strong> datos ficticios en memoria; se borran al reiniciar el servidor.
    </p>
  );
}
