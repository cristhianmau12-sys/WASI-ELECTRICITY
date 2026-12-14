"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ClipboardList, Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useQuote } from "@/components/catalog/QuoteProvider";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { business } from "@/data/business";
import { nav } from "@/data/nav";
import { lockScroll } from "@/lib/scrollLock";



export function Header() {
  const pathname = usePathname();
  const { count, setOpen } = useQuote();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenu(false), [pathname]);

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

  return (
    <>
      <a
        href="#contenido"
        className="fixed left-4 top-3 z-[90] -translate-y-24 rounded-full bg-wasi-deep px-4 py-2 font-semibold text-white focus:translate-y-0"
      >
        Saltar al contenido
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-[66] transition-all duration-500 ${
          scrolled || menu ? "bg-ink/95 py-3 shadow-[0_1px_0_rgba(255,255,255,0.06)]" : "bg-transparent py-5"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" aria-label="WASI Electricidad, inicio" className="shrink-0">
            <Logo tone="light" />
          </Link>

          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((n) => {
                const active = pathname.startsWith(n.href);
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                        active ? "text-white" : "text-white/65 hover:text-white"
                      }`}
                    >
                      {n.label}
                      {active && <span className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded bg-wasi" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setOpen(true)}
              className="relative grid size-11 place-items-center rounded-full text-white hover:bg-white/10"
              aria-label={`Abrir lista de cotización, ${count} productos`}
            >
              <ClipboardList className="size-5" />
              {count > 0 && (
                <span className="absolute right-1 top-1 grid min-w-5 place-items-center rounded-full bg-wasi px-1 font-mono text-[0.65rem] font-bold">
                  {count}
                </span>
              )}
            </button>
            <a
              href={waLink(`Hola ${business.name}, quisiera hacer una consulta.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-full bg-wasi-deep px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-wasi-deeper sm:flex"
            >
              <WhatsAppIcon className="size-4" />
              Escríbenos
            </a>
            <button
              onClick={() => setMenu((m) => !m)}
              className="grid size-11 place-items-center rounded-full text-white hover:bg-white/10 lg:hidden"
              aria-expanded={menu}
              aria-controls="menu-movil"
              aria-label={menu ? "Cerrar menú" : "Abrir menú"}
            >
              {menu ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
      </header>

      <div
        id="menu-movil"
        className={`fixed inset-0 z-[65] flex flex-col bg-ink px-6 pb-10 pt-28 transition-[opacity,visibility] duration-500 lg:hidden ${
          menu ? "visible opacity-100" : "invisible opacity-0"
        }`}
        aria-hidden={!menu}
      >
        <nav aria-label="Menú móvil" className="flex-1">
          <ul className="space-y-1">
            {[{ href: "/", label: "Inicio" }, ...nav].map((n, i) => (
              <li
                key={n.href}
                className={`transition-all duration-700 ease-[var(--ease-out-expo)] ${menu ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
                style={{ transitionDelay: menu ? `${80 + i * 55}ms` : "0ms" }}
              >
                <Link
                  href={n.href}
                  tabIndex={menu ? 0 : -1}
                  className={`flex items-baseline gap-4 py-2.5 font-wide text-3xl font-extrabold ${
                    pathname === n.href ? "text-wasi" : "text-white"
                  }`}
                >
                  <span className="font-mono text-xs font-normal text-white/40">0{i + 1}</span>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <a
          href={waLink(`Hola ${business.name}, quisiera hacer una consulta.`)}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={menu ? 0 : -1}
          className="flex items-center justify-center gap-2 rounded-full bg-whatsapp py-4 font-semibold text-ink"
        >
          <WhatsAppIcon className="size-5" />
          Escríbenos por WhatsApp
        </a>
      </div>
    </>
  );
}
