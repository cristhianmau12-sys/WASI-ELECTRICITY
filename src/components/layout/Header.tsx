"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BadgeCheck, ChevronDown, ClipboardList, MapPin, Menu, Phone, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useQuote } from "@/components/catalog/QuoteProvider";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { business, mapsLink } from "@/data/business";
import { nav, navMore, navPrimary } from "@/data/nav";
import { cn } from "@/lib/cn";
import { lockScroll } from "@/lib/scrollLock";

const WA_GENERAL = `Hola ${business.name}, quisiera hacer una consulta.`;

export function Header() {
  const pathname = usePathname();
  const { count, setOpen } = useQuote();
  const [menu, setMenu] = useState(false);
  const [more, setMore] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const moreRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenu(false);
    setMore(false);
  }, [pathname]);

  useEffect(() => {
    if (!menu) return;
    const unlock = lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
    };
  }, [menu]);

  // "Más": se cierra con Escape o clic afuera.
  useEffect(() => {
    if (!more) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMore(false);
    const onDown = (e: PointerEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMore(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [more]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const moreActive = navMore.some((n) => isActive(n.href));
  const solid = scrolled || menu;

  return (
    <>
      <a
        href="#contenido"
        className="fixed left-4 top-3 z-[90] -translate-y-24 rounded-full bg-wasi-deep px-4 py-2 font-semibold text-white focus:translate-y-0"
      >
        Saltar al contenido
      </a>
      <header className="fixed inset-x-0 top-[var(--dueno-h,0px)] z-[66]">
        {/* Franja de confianza (escritorio): se pliega al hacer scroll */}
        <div
          className={cn(
            "hidden overflow-hidden border-b border-white/10 bg-ink text-[0.8rem] text-white/70 transition-[max-height,opacity] duration-500 ease-[var(--ease-out-expo)] lg:block",
            solid ? "max-h-0 opacity-0" : "max-h-10 opacity-100",
          )}
        >
          <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-6 px-8">
            <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-white">
              <MapPin className="size-3.5 text-wasi" />
              {business.address.street}, {business.address.city}
            </a>
            <div className="flex items-center gap-6">
              <span className="inline-flex items-center gap-2">
                <BadgeCheck className="size-3.5 text-casa-soft" />
                Asesoría y cotización sin costo
              </span>
              <a href={`tel:${business.phoneE164}`} className="inline-flex items-center gap-2 hover:text-white">
                <Phone className="size-3.5 text-wasi" />
                {business.phoneDisplay}
              </a>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "transition-[background-color,box-shadow,padding] duration-500",
            solid
              ? "bg-ink/95 py-2.5 shadow-[0_1px_0_rgba(255,255,255,0.07),0_10px_30px_-20px_rgba(0,0,0,0.6)] backdrop-blur-xl backdrop-saturate-150"
              : "bg-gradient-to-b from-ink/60 to-transparent py-4",
          )}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
            <Link href="/" className="shrink-0 rounded-md">
              <Logo tone="light" />
              <span className="sr-only">, ir al inicio</span>
            </Link>

            <nav aria-label="Principal" className="hidden lg:block">
              <ul className="flex items-center gap-0.5">
                {navPrimary.map((n) => (
                  <li key={n.href}>
                    <NavLink href={n.href} active={isActive(n.href)}>
                      {n.label}
                    </NavLink>
                  </li>
                ))}
                <li ref={moreRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setMore((m) => !m)}
                    aria-expanded={more}
                    aria-controls="menu-mas"
                    className={cn(
                      "relative inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                      moreActive || more ? "text-white" : "text-white/70 hover:text-white",
                    )}
                  >
                    Más
                    <ChevronDown className={cn("size-4 transition-transform duration-300", more && "rotate-180")} />
                    {moreActive && <span className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-wasi" />}
                  </button>
                  <div
                    id="menu-mas"
                    className={cn(
                      "absolute right-0 top-full mt-3 w-72 origin-top-right rounded-2xl border border-white/10 bg-ink-2/95 p-2 shadow-float backdrop-blur-xl transition duration-200",
                      more ? "visible scale-100 opacity-100" : "invisible scale-95 opacity-0",
                    )}
                  >
                    <ul>
                      {navMore.map((n) => (
                        <li key={n.href}>
                          <Link
                            href={n.href}
                            tabIndex={more ? 0 : -1}
                            className={cn(
                              "block rounded-xl px-4 py-3 transition-colors hover:bg-white/[0.06]",
                              isActive(n.href) && "bg-white/[0.06]",
                            )}
                          >
                            <span className="block text-sm font-semibold text-white">{n.label}</span>
                            {n.hint && <span className="mt-0.5 block text-[0.8rem] text-white/60">{n.hint}</span>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              </ul>
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => setOpen(true)}
                className="relative inline-flex h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
                aria-label={`Abrir mi lista de pedido, ${count} productos`}
              >
                <ClipboardList className="size-5" />
                <span className="hidden xl:inline">Mi lista</span>
                {count > 0 && (
                  <span className="grid min-w-5 place-items-center rounded-full bg-wasi-deep px-1.5 py-0.5 font-mono text-[0.65rem] font-bold leading-none max-xl:absolute max-xl:right-0.5 max-xl:top-0.5">
                    {count}
                  </span>
                )}
              </button>
              <a
                href={waLink(WA_GENERAL)}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden min-h-11 items-center gap-2 rounded-full bg-wasi-deep px-5 text-sm font-semibold text-white shadow-cta transition-colors hover:bg-wasi-deeper active:scale-[0.98] sm:inline-flex"
              >
                <WhatsAppIcon className="size-4" />
                Escríbenos
              </a>
              <button
                onClick={() => setMenu((m) => !m)}
                className="grid size-11 place-items-center rounded-full text-white transition-colors hover:bg-white/10 lg:hidden"
                aria-expanded={menu}
                aria-controls="menu-movil"
                aria-label={menu ? "Cerrar menú" : "Abrir menú"}
              >
                {menu ? <X className="size-6" /> : <Menu className="size-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div
        id="menu-movil"
        className={cn(
          "fixed inset-0 z-[65] flex flex-col overflow-y-auto bg-ink px-6 pb-8 pt-24 transition-[opacity,visibility] duration-500 lg:hidden",
          menu ? "visible opacity-100" : "invisible opacity-0",
        )}
        aria-hidden={!menu}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 [background:radial-gradient(60%_40%_at_100%_0%,rgba(21,74,154,0.35),transparent_70%)]" />
        <nav aria-label="Menú móvil" className="relative flex-1">
          <ul className="divide-y divide-white/[0.07]">
            {[{ href: "/", label: "Inicio" }, ...nav].map((n, i) => {
              const active = n.href === "/" ? pathname === "/" : isActive(n.href);
              return (
                <li
                  key={n.href}
                  className={cn(
                    "transition-all duration-700 ease-[var(--ease-out-expo)]",
                    menu ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
                  )}
                  style={{ transitionDelay: menu ? `${60 + i * 45}ms` : "0ms" }}
                >
                  <Link
                    href={n.href}
                    tabIndex={menu ? 0 : -1}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between py-3.5 font-wide text-2xl font-bold",
                      active ? "text-wasi" : "text-white",
                    )}
                  >
                    {n.label}
                    <span className="font-mono text-xs font-normal text-white/35">0{i + 1}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="relative mt-8 space-y-3">
          <a
            href={waLink(WA_GENERAL)}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={menu ? 0 : -1}
            className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-whatsapp font-semibold text-ink"
          >
            <WhatsAppIcon className="size-5" />
            Escríbenos por WhatsApp
          </a>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <a
              href={`tel:${business.phoneE164}`}
              tabIndex={menu ? 0 : -1}
              className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 text-white"
            >
              <Phone className="size-4 text-wasi" />
              Llamar
            </a>
            <a
              href={mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={menu ? 0 : -1}
              className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 text-white"
            >
              <MapPin className="size-4 text-wasi" />
              Cómo llegar
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative block rounded-full px-4 py-2 text-sm font-medium transition-colors",
        active ? "text-white" : "text-white/70 hover:bg-white/[0.06] hover:text-white",
      )}
    >
      {children}
      {active && <span className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-wasi" />}
    </Link>
  );
}
