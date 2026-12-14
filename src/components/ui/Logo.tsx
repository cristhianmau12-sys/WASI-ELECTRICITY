import { useId } from "react";
import { cn } from "@/lib/cn";

/**
 * Logo de WASI Electricidad redibujado del logo real (fotos-reales/logo.png):
 * casa azul #154A9A con alero ancho y base, rayo naranja #EC6631 en relieve.
 * Reemplazar por el vector oficial cuando el propietario lo entregue.
 */

// Geometría común (viewBox 64x40): techo, cuerpo y base, como en el logo original.
const HOUSE = "M32 2.6 62 17.4H49.2V36.4H14.8V17.4H2Z";
const BASE = "M10.6 36.4H53.4V38H10.6Z";
const BOLT = "M33.3 10.6H39.6L35.3 18.6 37.9 18.1 34.1 24.6 36.4 24.2 26.6 36.1 30.6 26.3 28.1 26.8 31.2 20.6 28.6 21Z";
const BOLT_SIDE = "M39.6 10.6 38.6 12.2 34.6 19.9 35.3 18.6ZM37.9 18.1 36.9 19.6 33.4 25.8 34.1 24.6Z";

/** Marca de color: casa azul con rayo naranja (fondos claros). En oscuro, la casa va en blanco. */
export function WasiHouse({ className, tone = "color" }: { className?: string; tone?: "color" | "light" | "mono" }) {
  const gid = useId();
  const house = tone === "color" ? "#154A9A" : tone === "light" ? "#FFFFFF" : "currentColor";
  const bolt = tone === "mono" ? "var(--wasi-bolt, #fff)" : `url(#${gid})`;
  return (
    <svg viewBox="0 0 64 40" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#F7922F" />
          <stop offset="0.55" stopColor="#EC6631" />
          <stop offset="1" stopColor="#E0521F" />
        </linearGradient>
      </defs>
      <path d={HOUSE} fill={house} />
      <path d={BASE} fill={house} />
      <path d={BOLT} fill={bolt} />
      {tone !== "mono" && <path d={BOLT_SIDE} fill="#C8410B" />}
    </svg>
  );
}

/**
 * Ícono de línea (casa + rayo) para usos decorativos e ilustraciones.
 * Mantiene la API anterior; la silueta sigue la del logo real (alero ancho).
 */
export function WasiMark({ className, strokeWidth = 3.2 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      <path
        data-draw
        d="M4 21 24 7l20 14M12 21v19h24V21M9 41.5h30"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path data-bolt d="M26.8 16.5 19.5 29h5.3l-2.6 9.5 7.6-12.6h-5.3l2.3-9.4Z" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const light = tone === "light";
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <WasiHouse tone={light ? "light" : "color"} className="h-8 w-auto shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-wide text-[1.5rem] font-semibold tracking-[0.02em] text-wasi">WASI</span>
        <span className="sr-only"> </span>
        <span
          className={cn(
            "mt-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.34em]",
            light ? "text-white/70" : "text-ink/60",
          )}
        >
          Electricidad
        </span>
      </span>
    </span>
  );
}
