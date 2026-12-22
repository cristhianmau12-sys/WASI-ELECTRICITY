"use client";

import { useEffect } from "react";

/** Registra el service worker solo en el sitio publicado (no en la vista previa ni en desarrollo). */
export function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_REL_ASSETS === "1") return;
    if (!("serviceWorker" in navigator)) return;
    // No competir con la carga inicial ni repetir el registro en páginas ya controladas.
    const registrar = () => {
      if (!navigator.serviceWorker.controller) {
        void navigator.serviceWorker.register("/sw.js").catch(() => {});
      }
    };
    if (document.readyState === "complete") registrar();
    else window.addEventListener("load", registrar, { once: true });
    return () => window.removeEventListener("load", registrar);
  }, []);
  return null;
}
