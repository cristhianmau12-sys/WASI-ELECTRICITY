"use client";

import { useSyncExternalStore } from "react";

/**
 * Preferencia de cookies y contenido de terceros.
 *
 * - "todo": permite el mapa de Google, Google Analytics y el píxel de Meta.
 * - "necesario": solo lo que hace funcionar la web (lista de pedido, datos que el cliente pidió recordar).
 * - null: todavía no eligió. Se trata igual que "necesario": nada de terceros se carga sin permiso.
 */
export type Consent = "todo" | "necesario";

const KEY = "wasi-cookies";
const listeners = new Set<() => void>();
/** Respaldo para cuando el navegador bloquea localStorage: vale por esta visita. */
let memory: Consent | null = null;
/** El cliente pidió ver de nuevo las opciones (enlace del pie). */
let reopened = false;

const emit = () => listeners.forEach((l) => l());

export function getConsent(): Consent | null {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "todo" || v === "necesario") return v;
  } catch {}
  return memory;
}

export function setConsent(next: Consent) {
  const before = getConsent();
  memory = next;
  reopened = false;
  try {
    localStorage.setItem(KEY, next);
  } catch {}
  emit();
  if (before === "todo" && next === "necesario") {
    // Retirar el permiso: se borran las cookies de medición y se recarga para descargar sus scripts.
    forgetMeasurementCookies();
    location.reload();
  }
}

export function reopenConsent() {
  reopened = true;
  emit();
}

function forgetMeasurementCookies() {
  try {
    const host = location.hostname.replace(/^www\./, "");
    for (const c of document.cookie.split("; ")) {
      const name = c.split("=")[0];
      if (!/^(_ga|_gid|_gat|_fbp|_fbc)/.test(name)) continue;
      for (const domain of ["", `; domain=${host}`, `; domain=.${host}`]) document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
    }
  } catch {}
}

function subscribe(l: () => void) {
  listeners.add(l);
  window.addEventListener("storage", l);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", l);
  };
}

export const useConsent = () => useSyncExternalStore(subscribe, getConsent, () => null);
export const useConsentReopened = () => useSyncExternalStore(subscribe, () => reopened, () => false);
