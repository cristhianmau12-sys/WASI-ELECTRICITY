/**
 * Eventos de conversión. Llegan a Google Analytics 4 y al píxel de Meta solo
 * si están configurados (NEXT_PUBLIC_GA_ID / NEXT_PUBLIC_META_PIXEL_ID); si no,
 * no hacen nada. Nunca se envían nombre, teléfono ni mensaje: solo el tipo y
 * el código de la solicitud.
 */
import { esDueno } from "@/lib/dueno";

type Params = Record<string, string | number | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const META_STANDARD: Record<string, string> = {
  generate_lead: "Lead",
  open_whatsapp: "Contact",
  add_to_list: "AddToCart",
};

export function track(event: "add_to_list" | "open_lead_form" | "generate_lead" | "open_whatsapp", params: Params = {}) {
  if (typeof window === "undefined" || esDueno()) return;
  try {
    window.gtag?.("event", event, params);
    const meta = META_STANDARD[event];
    if (meta) window.fbq?.("track", meta, params);
    else window.fbq?.("trackCustom", event, params);
  } catch {}
}
