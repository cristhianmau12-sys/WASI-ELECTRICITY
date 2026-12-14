"use client";

import { channels } from "@/data/channels";
import { parseOrigin, type Origin } from "./core";

const KEY = "wasi-origen";
/** El primer origen manda durante 30 días: es el canal que trajo al cliente. */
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
      localStorage.setItem(KEY, JSON.stringify({ origin: incoming, at: Date.now() } satisfies Stored));
    }
  } catch {}
}

export function getOrigin(): Origin {
  return read()?.origin ?? { source: "directo", medium: "", campaign: "", landing: "" };
}

function read(): Stored | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Stored;
    if (!s?.origin || Date.now() - s.at > TTL) return null;
    return s;
  } catch {
    return null;
  }
}
