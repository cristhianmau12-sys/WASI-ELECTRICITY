"use client";

import { getConsent } from "@/lib/consent";
import { channels } from "@/data/channels";
import { parseOrigin, type Origin } from "./core";

const KEY = "wasi-origen";
/**
 * El primer origen manda durante 30 días: es el canal que trajo al cliente.
 * Sin permiso en el aviso de cookies, solo se recuerda durante la visita (sessionStorage).
 */
const TTL = 30 * 24 * 60 * 60 * 1000;

type Stored = { origin: Origin; at: number };

/** Se llama una vez por carga de página. Guarda el origen si no hay uno vigente. */
export function captureOrigin() {
  try {
    const current = read();
    const incoming = parseOrigin(location.search, document.referrer, location.pathname, channels);
    // Un enlace propio o una campaña nueva reemplaza un "directo" anterior.
    const strong = incoming.source !== "directo";
    if (!current || (strong && current.origin.source === "directo")) {
      write({ origin: incoming, at: Date.now() });
    } else write(current);
  } catch {}
}

export function getOrigin(): Origin {
  return read()?.origin ?? { source: "directo", medium: "", campaign: "", landing: "" };
}

function write(s: Stored) {
  const [use, drop] = getConsent() === "todo" ? [localStorage, sessionStorage] : [sessionStorage, localStorage];
  use.setItem(KEY, JSON.stringify(s));
  drop.removeItem(KEY);
}

function read(): Stored | null {
  try {
    const raw = sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Stored;
    if (!s?.origin || Date.now() - s.at > TTL) return null;
    return s;
  } catch {
    return null;
  }
}
