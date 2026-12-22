"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { track } from "@/lib/analytics";

export type QuoteItem = { slug: string; name: string; qty: number };
export type Delivery = { mode: "retiro" | "envio"; place: string };

type QuoteCtx = {
  items: QuoteItem[];
  count: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (item: { slug: string; name: string }) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  /** Agrega un producto escrito por el cliente (lo que no está en el catálogo). */
  addCustom: (name: string) => void;
  /** Agrega varios a la vez, con cantidades (herramientas, listas compartidas). */
  addMany: (items: QuoteItem[]) => void;
  /** Lista recibida por enlace (#lista=...), pendiente de que el cliente la acepte. */
  shared: QuoteItem[] | null;
  acceptShared: () => void;
  dismissShared: () => void;
  /** Enlace para compartir la lista actual. */
  shareUrl: () => string;
  /** Último producto agregado, para el aviso "Agregado a tu lista". */
  lastAdded: { name: string; at: number } | null;
  delivery: Delivery;
  setDelivery: (d: Delivery) => void;
};

const Ctx = createContext<QuoteCtx | null>(null);
const KEY = "wasi-cotizacion";

/**
 * Lista de cotización: funciona como un carrito sin pagos. Se guarda en el
 * navegador y se envía como un solo mensaje de WhatsApp.
 */
export function QuoteProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [lastAdded, setLastAdded] = useState<{ name: string; at: number } | null>(null);
  const [shared, setShared] = useState<QuoteItem[] | null>(null);
  const [delivery, setDelivery] = useState<Delivery>({ mode: "retiro", place: "" });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // Lo guardado puede venir de una versión anterior o estar dañado: se valida antes de usarlo.
      if (raw) setItems(sanitize(JSON.parse(raw)));
    } catch {
      // Con el almacenamiento bloqueado borrar también lanza error: sin este try se cae toda la página.
      try {
        localStorage.removeItem(KEY);
      } catch {}
    }
    try {
      const m = location.hash.match(/lista=([^&]+)/);
      if (m) {
        const parsed = decodeList(m[1]);
        if (parsed.length) setShared(parsed);
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      // Almacenamiento lleno o bloqueado (modo privado): la lista sigue funcionando en esta visita.
    }
  }, [items, ready]);

  const add = useCallback((item: { slug: string; name: string }) => {
    setLastAdded({ name: item.name, at: Date.now() });
    track("add_to_list", { item_name: item.name, quantity: 1 });
    setItems((prev) => {
      const found = prev.find((p) => p.slug === item.slug);
      if (found) return prev.map((p) => (p.slug === item.slug ? { ...p, qty: p.qty + 1 } : p));
      return [...prev, { ...item, qty: 1 }];
    });
  }, []);

  const setQty = useCallback((slug: string, qty: number) => {
    setItems((prev) =>
      qty <= 0 ? prev.filter((p) => p.slug !== slug) : prev.map((p) => (p.slug === slug ? { ...p, qty } : p)),
    );
  }, []);

  const addMany = useCallback((list: QuoteItem[]) => {
    if (!list.length) return;
    track("add_to_list", { items: list.length, quantity: list.reduce((a, i) => a + i.qty, 0) });
    setLastAdded({ name: list.length === 1 ? list[0].name : `${list.length} productos`, at: Date.now() });
    setItems((prev) => {
      const next = [...prev];
      for (const it of list) {
        const i = next.findIndex((p) => p.slug === it.slug);
        if (i >= 0) next[i] = { ...next[i], qty: next[i].qty + it.qty };
        else next.push({ ...it });
      }
      return next;
    });
  }, []);

  const acceptShared = useCallback(() => {
    if (shared) addMany(shared);
    setShared(null);
    history.replaceState(null, "", location.pathname + location.search);
    setOpen(true);
  }, [shared, addMany]);
  const dismissShared = useCallback(() => {
    setShared(null);
    history.replaceState(null, "", location.pathname + location.search);
  }, []);
  const shareUrl = useCallback(() => {
    const base = location.href.split("#")[0];
    return `${base}#lista=${encodeList(items)}`;
  }, [items]);

  const addCustom = useCallback(
    (name: string) => {
      const n = name.trim();
      if (!n) return;
      const slug = "otro-" + n.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-");
      add({ slug, name: n });
    },
    [add],
  );

  const remove = useCallback((slug: string) => setItems((prev) => prev.filter((p) => p.slug !== slug)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      open,
      setOpen,
      add,
      addCustom,
      addMany,
      shared,
      acceptShared,
      dismissShared,
      shareUrl,
      setQty,
      remove,
      clear,
      lastAdded,
      delivery,
      setDelivery,
    }),
    [items, open, add, addCustom, addMany, shared, acceptShared, dismissShared, shareUrl, setQty, remove, clear, lastAdded, delivery],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useQuote() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useQuote debe usarse dentro de QuoteProvider");
  return ctx;
}

/** Codifica la lista en el enlace: base64 de JSON compacto [[slug, nombre, cantidad], ...]. */
function encodeList(items: QuoteItem[]) {
  const json = JSON.stringify(items.map((i) => [i.slug, i.name, i.qty]));
  return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeList(s: string): QuoteItem[] {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  const json = decodeURIComponent(escape(atob(b64)));
  const arr: unknown = JSON.parse(json);
  if (!Array.isArray(arr)) return [];
  return sanitize(arr.map((r) => (Array.isArray(r) ? { slug: r[0], name: r[1], qty: r[2] } : null)));
}

/**
 * Normaliza una lista que viene de fuera (navegador o enlace compartido): descarta entradas
 * inválidas, limita longitudes y cantidades, y une los productos repetidos.
 */
function sanitize(input: unknown): QuoteItem[] {
  if (!Array.isArray(input)) return [];
  const out: QuoteItem[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== "object") continue;
    const { slug, name, qty } = raw as Record<string, unknown>;
    if (typeof slug !== "string" || typeof name !== "string" || !slug.trim() || !name.trim()) continue;
    const item = {
      slug: slug.slice(0, 80),
      name: name.trim().slice(0, 120),
      qty: Math.max(1, Math.min(999, Math.floor(Number(qty)) || 1)),
    };
    const dup = out.find((o) => o.slug === item.slug);
    if (dup) dup.qty = Math.min(999, dup.qty + item.qty);
    else out.push(item);
    if (out.length >= 60) break;
  }
  return out;
}
