"use client";

import { useEffect } from "react";

/** Registra el service worker solo en el sitio publicado (no en la vista previa ni en desarrollo). */
export function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_REL_ASSETS === "1") return;
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
