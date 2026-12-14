import { SplitHeading } from "@/components/motion/SplitHeading";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Eyebrow } from "./Button";
import { Reveal } from "@/components/motion/Reveal";

export function PageHero({
  eyebrow,
  title,
  accent,
  intro,
  crumbs = [],
  children,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  intro?: string;
  crumbs?: { href: string; label: string }[];
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-ink pb-16 pt-32 text-white sm:pb-20 sm:pt-44">
      {/* Retícula de plano eléctrico + luz de marca (azul casa y naranja rayo) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,0.9)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.9)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_90%_at_70%_0%,#000_20%,transparent_75%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 [background:radial-gradient(ellipse_55%_75%_at_90%_0%,rgba(21,74,154,0.45),transparent_65%),radial-gradient(ellipse_35%_50%_at_60%_0%,rgba(236,102,49,0.18),transparent_70%)]" />
      <Reveal className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <nav aria-label="Ruta de navegación" data-reveal>
          <ol className="flex flex-wrap items-center gap-1 text-sm text-white/60">
            <li>
              <Link href="/" className="hover:text-white">
                Inicio
              </Link>
            </li>
            {crumbs.map((c) => (
              <li key={c.href} className="flex items-center gap-1">
                <ChevronRight className="size-3.5" />
                <Link href={c.href} className="hover:text-white">
                  {c.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <div data-reveal className="mt-8">
          <Eyebrow className="text-white/60">{eyebrow}</Eyebrow>
        </div>
        <SplitHeading as="h1" className="mt-4 max-w-4xl font-wide text-[clamp(2.3rem,6vw,4.75rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-balance">
          {title} {accent && <span className="text-wasi">{accent}</span>}
        </SplitHeading>
        {intro && (
          <p data-reveal className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75">
            {intro}
          </p>
        )}
        {children && <div data-reveal>{children}</div>}
      </Reveal>
    </section>
  );
}
