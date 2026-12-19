import { WasiHouse } from "@/components/ui/Logo";

/** Letrero del local sobre azul casa. La geometría viene del logo del sitio. */
export function Letrero() {
  return (
    <span className="ef-letrero">
      <span className="rounded-xl bg-white p-1.5">
        <WasiHouse className="h-[1.1em] w-auto" />
      </span>
      <span>
        <span className="block font-sign font-black">WASI</span>
        <span className="mt-1 block text-[.36em] font-bold tracking-[.28em] uppercase">Electricidad</span>
      </span>
    </span>
  );
}

export function Circuito() {
  return (
    <svg aria-hidden className="ef-circuito" viewBox="0 0 360 148" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M360 24H245l-28 28h-76L89 0M360 38H251l-28 28H120L54 0M360 77H140l-30 30H48M360 120H264l-29-29h-85l-57 57M359 134H258l-29-29h-56l-22 22" />
      <g strokeWidth="3">
        <circle cx="48" cy="107" r="4" /><circle cx="151" cy="127" r="4" />
        <circle cx="217" cy="52" r="3" /><circle cx="140" cy="77" r="3" />
      </g>
    </svg>
  );
}
