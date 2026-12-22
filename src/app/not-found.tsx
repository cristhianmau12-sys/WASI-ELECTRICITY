import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { WasiMark } from "@/components/ui/Logo";
import { SiteChrome } from "@/components/layout/SiteChrome";

export const metadata: Metadata = { title: "Página no encontrada", robots: { index: false } };

export default function NotFound() {
  return (
    <SiteChrome>
      <section className="grid min-h-[80vh] place-items-center bg-ink px-5 pt-24 text-center text-white">
        <div>
          <WasiMark className="mx-auto size-20 text-wasi/40" />
          <h1 className="mt-6 font-wide text-5xl font-extrabold tracking-[-0.03em]">Aquí se fue la luz.</h1>
          <p className="mt-4 text-white/60">La página que buscas no existe o cambió de lugar.</p>
          <div className="mt-8 flex justify-center gap-3">
            <Button href="/">Volver al inicio</Button>
            <Button href="/catalogo" variant="ghost" className="text-white">
              Ver catálogo
            </Button>
          </div>
        </div>
      </section>
    </SiteChrome>
  );
}
