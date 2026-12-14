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
    <section className="grain relative overflow-hidden bg-ink pb-16 pt-32 text-white sm:pb-20 sm:pt-40">
      <div className="pointer-events-none absolute inset-0 [background:radial-gradient(ellipse_60%_80%_at_85%_0%,rgba(236,102,49,0.28),transparent_60%)]" />
      <Reveal className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <nav aria-label="Ruta de navegación" data-reveal>
          <ol className="flex flex-wrap items-center gap-1 text-sm text-white/50">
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
        <SplitHeading as="h1" className="mt-4 max-w-4xl font-wide text-[clamp(2.4rem,6.5vw,5.5rem)] font-black leading-[0.92] tracking-[-0.02em]">
          {title} {accent && <span className="text-wasi">{accent}</span>}
        </SplitHeading>
        {intro && (
          <p data-reveal className="mt-6 max-w-2xl text-lg text-white/65">
            {intro}
          </p>
        )}
        {children && <div data-reveal>{children}</div>}
      </Reveal>
    </section>
  );
}
