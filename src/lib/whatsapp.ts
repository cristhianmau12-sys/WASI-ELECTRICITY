import { business } from "@/data/business";

export function waLink(message: string) {
  return `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(message)}`;
}

/**
 * En la vista previa los pedidos no salen al número del negocio: WhatsApp abre su lista de contactos
 * y quien prueba elige a quién mandarlo. En el sitio publicado el enlace queda igual.
 */
export const destinoWhatsApp = (url: string) =>
  process.env.NEXT_PUBLIC_VISTA_PREVIA === "1" ? url.replace(`wa.me/${business.whatsapp}`, "wa.me/") : url;

export function productInquiry(name: string) {
  return waLink(
    `Hola WASI Electricidad, quisiera consultar la disponibilidad de: ${name}. ¿Me pueden ayudar?`,
  );
}

export function quoteRequest(name: string) {
  return waLink(`Hola WASI Electricidad, quisiera solicitar una cotización de: ${name}.`);
}

export function quoteListMessage(
  items: { name: string; qty: number }[],
  note?: string,
  delivery?: { mode: "retiro" | "envio"; place: string },
) {
  const lines = items.map((i) => `• ${i.qty} x ${i.name}`).join("\n");
  const how = delivery
    ? delivery.mode === "retiro"
      ? "\n\nEntrega: retiro en el local."
      : `\n\nEntrega: envío${delivery.place ? ` a ${delivery.place}` : ""} (por favor confirmar si es posible y las condiciones).`
    : "";
  return waLink(
    `Hola WASI Electricidad, quisiera cotizar estos productos:\n\n${lines}${how}${note ? `\n\nNota: ${note}` : ""}\n\nGracias.`,
  );
}
