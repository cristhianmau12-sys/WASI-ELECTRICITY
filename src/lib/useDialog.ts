"use client";

import { useEffect, type RefObject } from "react";

let locks = 0;
let previousOverflow = "";

// Los diálogos nativos ya gestionan el foco y Escape. Comparten el bloqueo con los paneles.
export function useScrollLock(open: boolean) {
  useEffect(() => {
    if (!open) return;
    const style = document.documentElement.style;
    if (locks++ === 0) {
      previousOverflow = style.overflow;
      style.overflow = "hidden";
    }
    return () => {
      if (--locks === 0) style.overflow = previousOverflow;
    };
  }, [open]);
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Comportamiento accesible de un panel modal mientras `open` es verdadero:
 * bloquea el scroll de la página, mueve el foco adentro, lo mantiene adentro con Tab,
 * cierra con Escape y, al cerrar, devuelve el foco al elemento que lo abrió.
 */
export function useDialog(
  open: boolean,
  ref: RefObject<HTMLElement | null>,
  onClose: () => void,
  initialFocus?: RefObject<HTMLElement | null>,
) {
  useScrollLock(open);
  useEffect(() => {
    if (!open) return;
    const root = ref.current;
    if (!root) return;
    const opener = document.activeElement as HTMLElement | null;

    // El panel pasa de `invisible` a visible en este mismo cuadro: se enfoca en el siguiente.
    const raf = requestAnimationFrame(() => {
      const target = initialFocus?.current ?? root.querySelector<HTMLElement>(FOCUSABLE) ?? root;
      target.focus({ preventScroll: true });
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !root.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !root.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      if (opener && opener.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
    };
  }, [open, ref, onClose, initialFocus]);
}
