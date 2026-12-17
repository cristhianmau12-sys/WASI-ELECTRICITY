"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ClipboardPlus, Inbox, LayoutDashboard, LogOut, ShieldCheck } from "lucide-react";
import { esDueno, olvidarDueno } from "@/lib/dueno";

/**
 * Barra del dueño en la web pública. Para un visitante normal no existe: no se
 * dibuja nada en el HTML. Aparece solo si el navegador tiene la pista de
 * "modo dueño" y /panel/resumen confirma que la sesión es válida.
 *
 * En la vista previa estática (sin servidor) se simula con números de ejemplo.
 */
const MUESTRA = process.env.NEXT_PUBLIC_VISTA_PREVIA === "1";
const PANEL_MUESTRA = "https://claude.ai/artifact/3BY4FNcumvMsaBp9Z9o18P";

type Resumen = { nuevas: number | null; abiertas: number | null; visitas: number | null };

export function OwnerBar() {
  return (
    <Suspense fallback={null}>
      <Barra />
    </Suspense>
  );
}

function Barra() {
  const path = usePathname();
  const [resumen, setResumen] = useState<Resumen | null>(null);

  useEffect(() => {
    if (MUESTRA) {
      // Vista previa: el enlace "Acceso del dueño" del pie simula haber ingresado.
      const alClic = (e: MouseEvent) => {
        const a = (e.target as Element | null)?.closest?.("a[data-acceso-dueno]");
        if (!a) return;
        e.preventDefault();
        // En el visor de artefactos las cookies pueden no guardarse: se activa directo,
        // sin recargar, y se intenta recordar para las páginas siguientes.
        try {
          document.cookie = "ef_dueno=1; path=/; SameSite=Lax";
        } catch {}
        setResumen({ nuevas: 2, abiertas: 6, visitas: 1 });
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
      document.addEventListener("click", alClic, true);
      if (esDueno()) setResumen({ nuevas: 2, abiertas: 6, visitas: 1 });
      return () => document.removeEventListener("click", alClic, true);
    }
    if (!esDueno()) return;
    let vivo = true;
    fetch("/panel/resumen", { cache: "no-store", credentials: "same-origin" })
      .then(async (r) => {
        if (r.status === 401) {
          olvidarDueno();
          return;
        }
        const d = await r.json();
        if (vivo && d?.ok) setResumen({ nuevas: d.nuevas, abiertas: d.abiertas, visitas: d.visitas });
      })
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    if (resumen) html.dataset.dueno = "1";
    else delete html.dataset.dueno;
  }, [resumen]);

  if (!resumen) return null;

  const enlace = (ruta: string) => (MUESTRA ? PANEL_MUESTRA : ruta);
  const externo = MUESTRA ? { target: "_blank", rel: "noreferrer" } : {};
  const producto = path?.match(/^\/producto\/([^/]+)/)?.[1];
  const nuevas = resumen.nuevas;

  return (
    <div
      role="region"
      aria-label="Herramientas del dueño"
      className="fixed inset-x-0 top-0 z-[70] h-9 border-b border-white/10 bg-ink text-[0.8rem] text-white"
    >
      <div className="mx-auto flex h-full max-w-7xl items-center gap-1 px-3 sm:gap-2 sm:px-6">
        <span className="flex items-center gap-1.5 pr-1 font-semibold text-sun sm:pr-2">
          <ShieldCheck className="size-4" aria-hidden />
          <span className="hidden sm:inline">Modo dueño</span>
        </span>
        {nuevas !== null && (
          <a
            href={enlace("/panel/solicitudes?estado=Nueva")}
            {...externo}
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ${nuevas ? "bg-wasi-deep text-white" : "text-white/80 hover:bg-white/10"}`}
          >
            <Inbox className="size-3.5" aria-hidden />
            {nuevas === 0 ? "Al día" : `${nuevas} ${nuevas === 1 ? "nueva" : "nuevas"}`}
            <span className="sr-only"> sin responder</span>
          </a>
        )}
        <a href={enlace("/panel")} {...externo} className="flex items-center gap-1.5 rounded-full px-2.5 py-1 hover:bg-white/10">
          <LayoutDashboard className="size-3.5" aria-hidden />
          Panel
        </a>
        <a
          href={enlace(producto ? `/panel/solicitudes/nueva?producto=${encodeURIComponent(producto)}` : "/panel/solicitudes/nueva")}
          {...externo}
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1 hover:bg-white/10"
        >
          <ClipboardPlus className="size-3.5" aria-hidden />
          {producto ? (
            <>
              <span className="sm:hidden">Pedido</span>
              <span className="hidden sm:inline">Registrar pedido de este producto</span>
            </>
          ) : (
            <>
              <span className="sm:hidden">Nueva</span>
              <span className="hidden sm:inline">Nueva solicitud</span>
            </>
          )}
        </a>
        <span className="ml-auto hidden text-white/60 lg:inline">Solo tú ves esta barra</span>
        {MUESTRA ? (
          <button
            type="button"
            onClick={() => {
              olvidarDueno();
              setResumen(null);
            }}
            className="ml-auto flex items-center gap-1.5 rounded-full px-2.5 py-1 text-white/80 hover:bg-white/10 lg:ml-2"
          >
            <LogOut className="size-3.5" aria-hidden />
            <span className="hidden sm:inline">Salir</span>
            <span className="sr-only sm:hidden">Salir</span>
          </button>
        ) : (
          <form action="/panel/salir" method="post" className="ml-auto lg:ml-2">
            <button type="submit" className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-white/80 hover:bg-white/10">
              <LogOut className="size-3.5" aria-hidden />
              <span className="hidden sm:inline">Salir</span>
              <span className="sr-only sm:hidden">Salir</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
