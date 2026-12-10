import type { IllustrationKey } from "@/data/catalog";
import { cn } from "@/lib/cn";

/**
 * Ilustraciones de línea que representan cada tipo de producto mientras
 * llegan las fotografías reales del local.
 */
const paths: Record<IllustrationKey, React.ReactNode> = {
  solar: (
    <>
      <circle cx="78" cy="22" r="10" />
      <path d="M78 4v5M78 35v5M60 22h5M91 22h5M65 9l3.5 3.5M88.5 31.5 92 35M65 35l3.5-3.5M88.5 12.5 92 9" />
      <path d="M14 52h62l10 34H4L14 52Z" />
      <path d="M45 52v34M9 69h72M29.5 52 27 86M60.5 52 63 86" />
      <path d="M40 86v8h10v-8" />
    </>
  ),
  led: (
    <>
      <path d="M50 8c-17 0-28 12-28 27 0 10 5 16 10 22 3 4 5 8 5 13h26c0-5 2-9 5-13 5-6 10-12 10-22 0-15-11-27-28-27Z" />
      <path d="M37 76h26M39 83h22M43 90h14" />
      <path d="M42 42h16M46 50h8M50 42v28" />
    </>
  ),
  incandescent: (
    <>
      <path d="M50 8c-17 0-28 12-28 27 0 10 5 16 10 22 3 4 5 8 5 13h26c0-5 2-9 5-13 5-6 10-12 10-22 0-15-11-27-28-27Z" />
      <path d="M37 76h26M39 83h22M43 90h14" />
      <path d="M43 70V48l3-6 4 8 4-8 3 6v22" />
      <path d="M20 14 13 8M80 14l7-6M14 38H6M86 38h8" />
    </>
  ),
  cable: (
    <>
      <path d="M8 70c18 0 18-40 36-40s18 40 36 40 10-20 10-20" />
      <path d="M8 80c18 0 18-40 36-40s18 40 36 40" />
      <circle cx="90" cy="46" r="4" />
      <path d="M4 66v18M4 75h6" />
    </>
  ),
  switch: (
    <>
      <rect x="22" y="10" width="56" height="80" rx="8" />
      <rect x="38" y="26" width="24" height="48" rx="4" />
      <path d="M38 50h24M50 34v8" />
    </>
  ),
  breaker: (
    <>
      <rect x="18" y="8" width="64" height="84" rx="6" />
      <path d="M18 30h64M18 70h64" />
      <rect x="28" y="40" width="10" height="20" rx="2" />
      <rect x="45" y="40" width="10" height="20" rx="2" />
      <rect x="62" y="40" width="10" height="20" rx="2" />
      <path d="M33 44v6M50 44v6M67 50v6" />
    </>
  ),
  tool: (
    <>
      <path d="M30 88 62 40" />
      <path d="M58 46 70 28l14-8 4 4-8 14-18 12" />
      <path d="M26 70 14 82l6 6 12-12" />
      <path d="M70 70 40 30M36 26l-8-8 8-8 8 8" />
    </>
  ),
  fitting: (
    <>
      <rect x="14" y="20" width="44" height="44" rx="5" />
      <circle cx="36" cy="42" r="10" />
      <path d="M58 42h28M78 34v16M86 34v16" />
      <path d="M36 64v22M28 86h16" />
    </>
  ),
};

export function Illustration({
  name,
  className,
  strokeWidth = 2.2,
}: {
  name: IllustrationKey;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("overflow-visible", className)}
    >
      {paths[name]}
    </svg>
  );
}
