import { Circuito } from "./Marca";
import { Inbox } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { CotizacionEstado, SeguimientoEstado, SolicitudEstado, TrabajoEstado } from "@/lib/electroflow/domain";

/**
 * Piezas de interfaz del panel ElectroFlow: sobrias, de alto contraste y con
 * objetivos táctiles de 44 px. Usan los mismos tokens de color que la web.
 */

const BTN = {
  primario: "bg-wasi-deep text-white hover:bg-wasi-deeper",
  normal: "border border-casa bg-white text-casa hover:bg-casa-tint",
  suave: "text-casa hover:bg-casa-tint",
} as const;

export function claseBoton(v: keyof typeof BTN = "normal", chico = false) {
  return cn(
    "inline-flex select-none items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    chico ? "min-h-11 px-3 text-sm" : "min-h-11 px-4 text-[0.95rem]",
    BTN[v],
  );
}

export function Boton({ variante = "normal", chico, className, ...p }: ComponentProps<"button"> & { variante?: keyof typeof BTN; chico?: boolean }) {
  return <button {...p} className={cn(claseBoton(variante, chico), className)} />;
}

export function Enlace({ variante = "normal", chico, className, ...p }: ComponentProps<typeof Link> & { variante?: keyof typeof BTN; chico?: boolean }) {
  return <Link {...p} className={cn(claseBoton(variante, chico), className)} />;
}

export function Tarjeta({ titulo, extra, children, className }: { titulo?: ReactNode; extra?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("ef-card rounded-2xl border border-line bg-white p-4 sm:p-5", className)}>
      {titulo && (
        <div className="mb-1 flex items-center justify-between gap-3 border-b border-line pb-3">
          <h2 className="ef-titulo font-wide text-lg font-bold">{titulo}</h2>
          {typeof extra === "number" ? (
            <span className="rounded-lg bg-casa-tint px-2.5 py-1 text-sm font-bold tabular-nums text-casa">{extra}</span>
          ) : extra && <div className="text-sm text-ink/75">{extra}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Encabezado({ titulo, bajada, acciones }: { titulo: ReactNode; bajada?: ReactNode; acciones?: ReactNode }) {
  return (
    <header className="ef-banda mb-5 flex flex-wrap items-center justify-between gap-3">
      <Circuito />
      <div className="min-w-0">
        <h1 className="font-wide text-[1.75rem] font-extrabold leading-tight sm:text-[2rem]">{titulo}</h1>
        {bajada && <p className="mt-1 text-ink/75">{bajada}</p>}
      </div>
      {acciones && <div className="flex flex-wrap gap-2">{acciones}</div>}
    </header>
  );
}

type Estado = SolicitudEstado | CotizacionEstado | SeguimientoEstado | TrabajoEstado;

const COLOR_ESTADO: Record<Estado, string> = {
  Nueva: "bg-wasi/10 text-wasi-deeper",
  "En revisión": "bg-casa-tint text-casa",
  "Visita agendada": "bg-ef-warn-bg text-ef-warn",
  Cotizada: "bg-casa-tint text-casa",
  Ganada: "bg-ef-ok-bg text-ef-ok",
  Perdida: "bg-sand text-ink/70",
  Descartada: "bg-sand text-ink/70",
  Borrador: "bg-sand text-ink/75",
  Enviada: "bg-casa-tint text-casa",
  "En negociación": "bg-ef-warn-bg text-ef-warn",
  Aceptada: "bg-ef-ok-bg text-ef-ok",
  Rechazada: "bg-sand text-ink/70",
  Vencida: "bg-sand text-ink/70",
  Pendiente: "bg-casa-tint text-casa",
  Pospuesto: "bg-ef-warn-bg text-ef-warn",
  Hecho: "bg-ef-ok-bg text-ef-ok",
  Cancelado: "bg-sand text-ink/70",
  Programado: "bg-casa-tint text-casa",
  "En curso": "bg-ef-warn-bg text-ef-warn",
  Terminado: "bg-ef-ok-bg text-ef-ok",
};

export function ChipEstado({ estado }: { estado: Estado }) {
  return (
    <span className={cn("ef-estado inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[0.8rem] font-semibold", COLOR_ESTADO[estado])}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {estado}
    </span>
  );
}

export const Codigo = ({ children }: { children: ReactNode }) => (
  <span className="font-mono text-[0.82rem] font-semibold text-casa">{children}</span>
);

export function Vacio({ children }: { children: ReactNode }) {
  return <p className="px-1 py-6 text-center text-sm text-ink/75"><Inbox aria-hidden className="mx-auto mb-2 size-8 text-casa" />{children}</p>;
}

export function Cargando({ filas = 4 }: { filas?: number }) {
  return (
    <div role="status" aria-busy="true" aria-label="Cargando" className="space-y-3">
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="h-16 motion-safe:animate-pulse rounded-2xl bg-sand" />
      ))}
    </div>
  );
}

export const campoBase =
  "min-h-11 w-full rounded-xl border border-line bg-white px-3 py-2 text-base text-ink transition-colors focus:border-casa focus-visible:ring-2 focus-visible:ring-casa/30 aria-[invalid=true]:border-[#b42318]";

export function Campo({
  etiqueta,
  error,
  opcional,
  children,
  ayuda,
}: {
  etiqueta: string;
  error?: string;
  opcional?: boolean;
  ayuda?: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold">
      <span>
        {etiqueta}
        {opcional && <span className="font-normal text-ink/75"> (opcional)</span>}
      </span>
      {children}
      {ayuda && !error && <span className="text-[0.8rem] font-normal text-ink/75">{ayuda}</span>}
      {error && <span className="text-[0.8rem] font-medium text-ef-danger">{error}</span>}
    </label>
  );
}

export function Aviso({ tono = "info", children }: { tono?: "info" | "error" | "ok" | "alerta"; children: ReactNode }) {
  const t = {
    info: "bg-casa-tint text-casa",
    error: "bg-[#fde4e1] text-[#8f1c12]",
    ok: "bg-[#dcf3e8] text-[#0f5c3c]",
    alerta: "bg-[#fdf0d5] text-[#6b4000]",
  }[tono];
  return (
    <div role={tono === "error" ? "alert" : "status"} className={cn("rounded-xl px-4 py-3 text-sm", t)}>
      {children}
    </div>
  );
}

export function TablaPanel({ columnas, children }: { columnas: [string,string,string]; children: ReactNode }) {
  return <ul className="ef-grid">
    <li aria-hidden className="text-xs font-semibold uppercase tracking-wider text-ink/70">
      {columnas.map(c => <span key={c}>{c}</span>)}
    </li>
    {children}
  </ul>;
}
