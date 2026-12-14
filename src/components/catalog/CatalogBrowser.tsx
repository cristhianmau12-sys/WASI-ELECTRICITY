"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import { useQuote } from "./QuoteProvider";
import { categories, products } from "@/data/catalog";
import { ProductCard } from "./ProductCard";
import { photos, photoSrc } from "@/data/photos";
import { Illustration } from "@/components/ui/Illustration";
import { productInquiry } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

export function CatalogBrowser({ initialCategory }: { initialCategory?: string }) {
  const [query, setQuery] = useState("");
  const { add } = useQuote();
  const [cat, setCat] = useState<string | undefined>(initialCategory);

  const results = useMemo(() => {
    const q = norm(query.trim());
    return products.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (!q) return true;
      const hay = norm([p.name, p.summary, p.description, p.brand ?? "", ...p.specs.map((s) => s.value), ...p.uses].join(" "));
      return q.split(/\s+/).every((t) => hay.includes(t));
    });
  }, [query, cat]);

  const activeCat = categories.find((c) => c.slug === cat);

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="sticky top-[4.25rem] z-30 -mx-5 bg-paper/95 px-5 py-4 sm:-mx-8 sm:px-8">
        <label htmlFor="buscar" className="sr-only">
          Buscar productos
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-ink/65" />
          <input
            id="buscar"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busca un producto: foco LED, panel solar, 100 W…"
            className="h-14 w-full rounded-full border border-ink/10 bg-white pl-14 pr-12 text-base shadow-[0_10px_30px_-20px_rgba(11,18,32,0.4)] outline-none transition focus:border-wasi"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full hover:bg-ink/5"
              aria-label="Borrar búsqueda"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filtrar por categoría">
          <button
            onClick={() => setCat(undefined)}
            aria-pressed={!cat}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${!cat ? "bg-ink text-white" : "bg-white text-ink/70 hover:text-ink"}`}
          >
            Todo
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              onClick={() => setCat(c.slug)}
              aria-pressed={cat === c.slug}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                cat === c.slug ? "bg-ink text-white" : "bg-white text-ink/70 hover:text-ink"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <h2 className="sr-only">Productos</h2>
      <p className="mt-6 text-sm text-ink/65" aria-live="polite">
        {results.length} {results.length === 1 ? "producto" : "productos"}
        {activeCat ? ` en ${activeCat.name}` : ""}
        {query ? ` para “${query}”` : ""}
      </p>

      <h2 className="sr-only">Productos</h2>
      {results.length > 0 && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      )}

      {results.length === 0 && (
        <div className="relative isolate mt-6 grid gap-8 overflow-hidden rounded-[28px] bg-ink p-8 text-white sm:p-12 md:grid-cols-[1fr_auto] md:items-center">
          {activeCat?.photo && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoSrc(activeCat.photo)} alt={photos[activeCat.photo].alt} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-55" />
              <span className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(11,18,32,0.95)_25%,rgba(11,18,32,0.4))]" />
            </>
          )}
          <div>
            {activeCat && !activeCat.photo && (
              <Illustration name={activeCat.illustration} className="mb-6 size-16 text-wasi" strokeWidth={2} />
            )}
            <h2 className="font-wide text-2xl font-extrabold sm:text-3xl">
              {activeCat && !query ? `Consulta nuestro surtido de ${activeCat.name.toLowerCase()}` : "¿No encuentras lo que buscas?"}
            </h2>
            <p className="mt-3 max-w-xl text-white/65">
              {activeCat && !query
                ? `${activeCat.description} Escríbenos y te confirmamos qué tenemos disponible.`
                : "Nuestro catálogo en línea está creciendo. Escríbenos y te confirmamos si lo tenemos en tienda."}
            </p>
          </div>
          <div className="flex flex-col gap-2">
          {(query || activeCat) && (
            <button
              type="button"
              onClick={() => add({ slug: "otro-" + (query || activeCat!.slug), name: query || `${activeCat!.name} (indicar detalle)` })}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-wasi-deep px-6 font-semibold text-white transition hover:bg-wasi-deeper"
            >
              <Plus className="size-5" />
              Agregar a mi lista
            </button>
          )}
          <a
            href={productInquiry(query || activeCat?.name.toLowerCase() || "un producto")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-6 font-semibold text-ink"
          >
            <WhatsAppIcon className="size-5" />
            Consultar por WhatsApp
          </a>
          </div>
        </div>
      )}

      <section className="mt-20" aria-labelledby="cats">
        <h2 id="cats" className="font-wide text-2xl font-extrabold">
          Categorías
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/catalogo/${c.slug}`}
                className="group flex items-center gap-4 rounded-2xl border border-ink/10 bg-white p-4 transition hover:border-wasi"
              >
                {c.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoSrc(c.photo, c.photo.startsWith("cat-") ? "160" : "800")} alt="" width={56} height={56} loading="lazy" decoding="async" className="size-14 shrink-0 rounded-xl object-cover" />
                ) : (
                  <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-sand text-ink transition group-hover:bg-wasi-deep group-hover:text-white">
                    <Illustration name={c.illustration} className="size-9" strokeWidth={2.6} />
                  </span>
                )}
                <span>
                  <span className="block font-semibold leading-tight">{c.name}</span>
                  <span className="text-sm text-ink/65">{c.verified ? c.short : "Por confirmar"}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
