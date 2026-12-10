import { cn } from "@/lib/cn";

/**
 * Ícono de casa con rayo, redibujado a partir del rótulo de la fachada.
 * Reemplazar por el vector oficial cuando el propietario lo entregue.
 */
export function WasiMark({ className, strokeWidth = 3.2 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      <path
        data-draw
        d="M6 22 24 7l18 15M11 18.5V41h26V18.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path data-bolt d="M26.5 17 18 29.5h6.5L21.5 38 30 25.5h-6.5L26.5 17Z" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="grid size-9 place-items-center rounded-lg bg-wasi text-white">
        <WasiMark className="size-6" />
      </span>
      <span className="flex flex-col leading-none">
        <span className={cn("font-wide text-[1.35rem] font-black tracking-tight", tone === "light" ? "text-white" : "text-ink")}>
          WASI
        </span>
        <span className={cn("text-[0.6rem] font-semibold uppercase tracking-[0.32em]", tone === "light" ? "text-white/70" : "text-ink/60")}>
          Electricidad
        </span>
      </span>
    </span>
  );
}
