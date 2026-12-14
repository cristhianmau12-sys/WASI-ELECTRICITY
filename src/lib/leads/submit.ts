"use client";

import type { Lead } from "./core";

/**
 * Dónde se registran las solicitudes. En el sitio publicado es la ruta propia
 * /api/leads (que reenvía a Google Sheets). La vista previa estática no tiene
 * servidor, así que ahí el registro queda apagado: no se simula.
 */
const ENDPOINT = process.env.NEXT_PUBLIC_REL_ASSETS === "1" ? "" : "/api/leads";

export const registryEnabled = ENDPOINT !== "";

/**
 * Envía la solicitud sin bloquear la apertura de WhatsApp. `sendBeacon`
 * sobrevive aunque el navegador cambie de pestaña o de app enseguida.
 */
export function sendLead(lead: Lead & { website?: string }): boolean {
  if (!ENDPOINT) return false;
  const body = JSON.stringify(lead);
  try {
    if (navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: "application/json" }))) return true;
  } catch {}
  try {
    void fetch(ENDPOINT, { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } });
    return true;
  } catch {
    return false;
  }
}
