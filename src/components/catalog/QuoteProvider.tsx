"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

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
  const [delivery, setDelivery] = useState<Delivery>({ mode: "retiro", place: "" });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const add = useCallback((item: { slug: string; name: string }) => {
    setLastAdded({ name: item.name, at: Date.now() });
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
      setQty,
      remove,
      clear,
      lastAdded,
      delivery,
      setDelivery,
    }),
    [items, open, add, addCustom, setQty, remove, clear, lastAdded, delivery],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useQuote() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useQuote debe usarse dentro de QuoteProvider");
  return ctx;
}
