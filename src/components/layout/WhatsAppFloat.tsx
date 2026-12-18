"use client";

import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { waLink } from "@/lib/whatsapp";

export function WhatsAppFloat() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <a
      href={waLink("Hola WASI Electricidad, quisiera hacer una consulta.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      // Mientras está oculto (arriba de la página) no debe recibir el foco del teclado.
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      className={`group fixed bottom-5 right-5 z-[60] hidden min-[1460px]:flex items-center gap-2 transition-all duration-500 ease-[var(--ease-out-expo)] sm:bottom-7 sm:right-7 ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <span className="pointer-events-none hidden rounded-full bg-ink px-4 py-2 text-sm font-medium text-white opacity-0 shadow-lg transition group-hover:opacity-100 md:block">
        ¿Te ayudamos?
      </span>
      <span className="relative grid size-14 place-items-center rounded-full bg-whatsapp text-ink shadow-[0_10px_30px_-5px_rgba(37,211,102,0.6)]">
        <span className="absolute inset-0 rounded-full bg-whatsapp animate-pulse-ring" aria-hidden="true" />
        <WhatsAppIcon className="relative size-7" />
      </span>
    </a>
  );
}
