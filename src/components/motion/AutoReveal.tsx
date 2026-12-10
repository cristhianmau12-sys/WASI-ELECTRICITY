"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "./gsap";

/** Recalcula los disparadores del scroll cuando terminan de cargar las fuentes, para que nada quede desfasado. */
export function AutoReveal() {
  const pathname = usePathname();
  useEffect(() => {
    let cancelled = false;
    const refresh = () => !cancelled && ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => {
      cancelled = true;
      window.removeEventListener("load", refresh);
    };
  }, [pathname]);
  return null;
}
