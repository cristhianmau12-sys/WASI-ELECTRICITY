"use client";

/** Datos que el cliente aceptó guardar en su teléfono para no escribirlos otra vez. */
export type Profile = { name: string; community: string; phone: string; consentAt: string };

const KEY = "wasi-cliente";

export function loadProfile(): Profile | null {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? "null") as Profile | null;
    return p?.name && p?.community && p?.consentAt ? p : null;
  } catch {
    return null;
  }
}

export function saveProfile(p: Profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {}
}

export function forgetProfile() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}
