"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { consultarPanel } from "@/app/panel/acciones";
import { useDialog } from "@/lib/useDialog";
import { campoBase, Vacio } from "./ui";

type Respuesta = Awaited<ReturnType<typeof consultarPanel>>;
const Cuentas = createContext<Record<string,number>>({});
export function Contadores({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [cuentas, set] = useState<Record<string,number>>({});
  useEffect(() => {
    let activo = true;
    const cargar = () => consultarPanel("").then(r => { if (activo) set(r.cuentas); }).catch(() => { if (activo) set({}); });
    cargar();
    window.addEventListener("ef:actualizar", cargar);
    return () => { activo = false; window.removeEventListener("ef:actualizar", cargar); };
  }, [path]);
  return <Cuentas.Provider value={cuentas}>{children}</Cuentas.Provider>;
}

export function Cuenta({ nombre }: { nombre: string }) {
  const n = useContext(Cuentas)[nombre];
  if (!n) return null;
  return <span className="absolute top-1 right-1 min-w-5 rounded-full bg-wasi-deep px-1 text-center text-xs leading-5 font-bold text-white lg:static lg:ml-auto lg:bg-white/15">{n}</span>;
}

export function Buscador() {
  const [abierto, abrir] = useState(false);
  const [q, escribir] = useState("");
  const [lista, mostrar] = useState<Respuesta["resultados"]>();
  const [error, fallo] = useState(false);
  const [intento, probar] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const cerrar = useCallback(() => { abrir(false); escribir(""); mostrar(undefined); fallo(false); }, []);
  useDialog(abierto, ref, cerrar);
  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        abrir(true);
      }
    }
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);
  useEffect(() => {
    if (!abierto || q.trim().length < 2) return;
    let activo = true;
    const timer = setTimeout(() => consultarPanel(q).then(r => {
      if (activo) mostrar(r.resultados);
    }).catch(() => { if (activo) fallo(true); }), 200);
    return () => { activo = false; clearTimeout(timer); };
  }, [q, abierto, intento]);
  return <>
    <button aria-label="Buscar en el panel" aria-keyshortcuts="Control+k Meta+k" onClick={() => abrir(true)}
      className="inline-flex min-w-11 items-center justify-center gap-3 rounded-xl lg:border lg:border-line lg:bg-paper lg:px-4 lg:text-sm lg:text-ink/75">
      <Search size={18}/><span className="hidden lg:inline">Buscar en el panel</span>
      <kbd className="ml-16 hidden rounded-md border border-line bg-white px-2 text-xs lg:inline">Ctrl K</kbd>
    </button>
    {abierto && <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 sm:items-start sm:pt-[12vh]" onClick={cerrar}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label="Buscar en el panel" onClick={e => e.stopPropagation()}
        className="ef-sheet max-h-[85dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-white p-4 text-ink shadow-lift sm:rounded-2xl">
        <div className="flex gap-2">
          <input type="search" aria-label="Nombre, teléfono o código" placeholder="Nombre, teléfono o código" maxLength={80} className={campoBase} value={q}
            onChange={e => { escribir(e.target.value); mostrar(undefined); fallo(false); }}/>
          <button aria-label="Cerrar búsqueda" className="grid size-11 shrink-0 place-items-center" onClick={cerrar}><X /></button>
        </div>
        <div aria-live="polite" className="mt-3 text-left text-sm">
          {q.trim().length < 2 ? "Escribe dos caracteres para buscar clientes, solicitudes, cotizaciones o trabajos."
            : error ? <button onClick={() => { fallo(false); probar(intento + 1); }}>No se pudo buscar. Reintentar</button>
            : !lista ? "Buscando…" : !lista.length ? <Vacio>Sin coincidencias</Vacio>
            : lista.map(r => <Link key={r.href} href={r.href} onClick={cerrar} className="block rounded-xl p-3 hover:bg-paper">
              <span className="text-xs font-semibold text-casa">{r.tipo} · {r.id}</span>
              <span className="block font-semibold">{r.titulo}</span>{r.nombre !== r.titulo && r.nombre}
            </Link>)}
        </div>
      </div>
    </div>}
  </>;
}
