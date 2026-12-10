import { business } from "@/data/business";

export function waLink(message: string) {
  return `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function productInquiry(name: string) {
  return waLink(
    `Hola WASI Electricidad, quisiera consultar la disponibilidad de: ${name}. ¿Me pueden ayudar?`,
  );
}

export function quoteRequest(name: string) {
  return waLink(`Hola WASI Electricidad, quisiera solicitar una cotización de: ${name}.`);
}

export function quoteListMessage(items: { name: string; qty: number }[], note?: string) {
  const lines = items.map((i) => `• ${i.qty} x ${i.name}`).join("\n");
  return waLink(
    `Hola WASI Electricidad, quisiera cotizar estos productos:\n\n${lines}${
      note ? `\n\nNota: ${note}` : ""
    }\n\nGracias.`,
  );
}
