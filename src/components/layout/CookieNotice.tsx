"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useQuote } from "@/components/catalog/QuoteProvider";
import { reopenConsent, setConsent, useConsent, useConsentReopened } from "@/lib/consent";
import { useLeadGate } from "@/components/leads/LeadGate";
import { cn } from "@/lib/cn";

/**
 * Aviso de cookies. Las dos opciones pesan lo mismo y, hasta elegir, no se carga nada de terceros
 * (ver src/lib/consent.ts). Aparece al empezar a bajar para no tapar los botones de la portada en
 * el celular; no bloquea la página.
 */
export function CookieNotice() {
  const consent = useConsent();
  const reopened = useConsentReopened();
  const { count, open } = useQuote();
  const { ocupado } = useLeadGate();
  const [scrolled, setScrolled] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (consent) return;
    const onScroll = () => {
      // En el inicio espera a que termine la escena de lámparas: abajo están sus controles.
      const escena = document.getElementById("inm-track");
      if (window.scrollY > 320 && !(escena && escena.getBoundingClientRect().bottom > window.innerHeight)) setScrolled(true);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [consent]);

  // Si lo pidió desde el pie, el foco va al aviso.
  useEffect(() => {
    if (reopened) ref.current?.focus();
  }, [reopened]);

  if (open || ocupado || !(reopened || (!consent && scrolled))) return null;

  const btn = "min-h-11 rounded-full border border-white/40 px-4 text-sm font-semibold transition hover:bg-white hover:text-ink";
  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-label="Preferencias de cookies"
      className={cn(
        // Mientras se escribe en el buscador se aparta: con el teclado abierto taparía los resultados.
        "[body:has(input[type=search]:focus)_&]:hidden",
        "fixed inset-x-4 z-[65] mx-auto max-w-xl rounded-2xl bg-ink sm:left-7 sm:right-auto sm:mx-0 p-3.5 text-white shadow-2xl ring-1 ring-white/15 outline-none sm:p-5",
        // Con productos en la lista, sube para no tapar la barra "Mi lista de pedido".
        count > 0 ? "bottom-24" : "bottom-4 sm:bottom-7",
      )}
    >
      <p className="text-sm leading-relaxed text-white/80">
        ¿Nos permites cargar el mapa de Google y contar las visitas?{" "}
        <Link href="/privacidad#cookies" className="font-semibold text-white underline underline-offset-4">
          Ver detalle
        </Link>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setConsent("necesario")} className={btn}>
          Solo lo necesario
        </button>
        <button type="button" onClick={() => setConsent("todo")} className={btn}>
          Aceptar todo
        </button>
      </div>
    </section>
  );
}

/** Enlace del pie para cambiar de opinión cuando quiera. */
export function CookiePreferencesButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={reopenConsent} className={className}>
      Preferencias de cookies
    </button>
  );
}
