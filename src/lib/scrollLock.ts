import type Lenis from "lenis";

/**
 * Bloqueo de scroll compartido por los paneles superpuestos (lista de pedido, menú móvil, avisos).
 *
 * `overflow: hidden` en <html> no basta: Lenis (scroll suave) mueve la página con la rueda del
 * mouse aunque el documento tenga el overflow oculto. Por eso también se detiene Lenis.
 * Lleva un contador para que, si se abren dos paneles a la vez, cerrar uno no desbloquee el otro.
 */
let locks = 0;

const lenis = () => (window as unknown as { __lenis?: Lenis }).__lenis;

export function lockScroll(): () => void {
  locks += 1;
  if (locks === 1) {
    document.documentElement.style.overflow = "hidden";
    lenis()?.stop();
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks = Math.max(0, locks - 1);
    if (locks === 0) {
      document.documentElement.style.overflow = "";
      lenis()?.start();
    }
  };
}
