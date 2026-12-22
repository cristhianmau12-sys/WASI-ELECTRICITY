"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { ArrowUpRight, Camera, Search } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { buscarCategorias, buscarProductos } from "@/lib/buscar";
import { categories, products } from "@/data/catalog";
import { photoSrc } from "@/data/photos";
import { Hilo } from "./Hilo";
import { productInquiry, waLink } from "@/lib/whatsapp";

const lista = waLink("Hola WASI Electricidad, tengo una lista de materiales y quiero cotizarla. Les envío la foto aquí:");

/** Tres caminos para comprar: buscar por nombre, entrar por categoría o mandar la foto de la lista. */
export function Buscar() {
  const [q, setQ] = useState("");
  const { hits, cats } = useMemo(() => {
    const hits = buscarProductos(q, products, categories).slice(0, 4);
    return { hits, cats: buscarCategorias(q, categories).slice(0, hits.length ? 1 : 2) };
  }, [q]);

  return (
    <section id="categorias" className="venta -mt-8 scroll-mt-16 rounded-t-[2rem] bg-paper text-ink">
      <Hilo />
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-20">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-end lg:gap-12">
          <h2 className="home-title">¿Qué necesitas hoy?</h2>
          <div className="relative">
            <label htmlFor="buscar-inicio" className="sr-only">Buscar un producto</label>
            <Search aria-hidden className="pointer-events-none absolute left-5 top-7 size-5 -translate-y-1/2 text-ink/65" />
            <input id="buscar-inicio" type="search" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off"
              placeholder="Foco, reflector, panel solar…"
              className="h-14 w-full rounded-full border border-ink/25 bg-white pl-14 pr-5 text-base outline-none focus:border-casa focus:ring-2 focus:ring-casa/30" />
            {q.trim() && (
              <div className="absolute inset-x-0 top-16 z-20 overflow-hidden rounded-2xl border border-line bg-white shadow-float" aria-live="polite">
                {hits.map((p) => (
                  <Link key={p.slug} href={`/producto/${p.slug}`} className="flex min-h-14 items-center justify-between gap-4 border-b border-line px-5 py-3 hover:bg-casa-tint">
                    <span className="font-semibold">{p.name}</span>
                    <ArrowUpRight className="size-4 shrink-0 text-wasi-deep" />
                  </Link>
                ))}
                {cats.map((c) => (
                  <Link key={c.slug} href={`/catalogo/${c.slug}`} className="flex min-h-14 items-center justify-between gap-4 border-b border-line px-5 py-3 hover:bg-casa-tint">
                    <span>Ver todo en <b className="font-semibold">{c.name}</b></span>
                    <ArrowUpRight className="size-4 shrink-0 text-wasi-deep" />
                  </Link>
                ))}
                <a href={productInquiry(q.trim())} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center gap-3 px-5 py-3 font-semibold text-casa hover:bg-casa-tint">
                  <WhatsAppIcon className="size-5 shrink-0" />
                  {hits.length ? "¿No es lo que buscas? Pregúntanos" : `Preguntar por “${q.trim()}”`}
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[2.6fr_1fr] lg:gap-5">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
            {categories.map(({ slug, name, photo }, i) => (
              <li key={slug} className={i === 0 ? "casilla col-span-2" : "casilla"} style={{ "--n": i % 4 } as CSSProperties}>
                <Link href={`/catalogo/${slug}`} className="group relative flex h-36 items-end overflow-hidden rounded-2xl bg-ink sm:h-44 lg:h-52">
                  {photo && <Image fill alt="" src={photoSrc(photo, "800")} sizes={i ? "(min-width:1024px) 220px, 46vw" : "(min-width:1024px) 450px, 92vw"} className="object-cover transition-transform duration-500 group-hover:scale-105" />}
                  <span aria-hidden className="absolute inset-0 bg-linear-to-t from-ink via-ink/45 to-ink/0" />
                  <span aria-hidden className="casilla-sombra absolute inset-0 bg-ink" />
                  <span className="relative p-3.5 font-wide text-[0.95rem] font-bold leading-tight text-white lg:p-4 lg:text-lg">{name}</span>
                </Link>
              </li>
            ))}
          </ul>
          <a href={lista} target="_blank" rel="noopener noreferrer" className="group flex flex-col justify-between gap-8 rounded-2xl bg-casa p-6 text-white transition-colors hover:bg-ink lg:p-7">
            <Camera aria-hidden className="size-10" strokeWidth={1.5} />
            <span>
              <span className="block font-wide text-2xl font-extrabold leading-tight">¿Ya tienes la lista del electricista?</span>
              <span className="mt-3 block text-white/90">Mándanos la foto y te cotizamos todo junto, sin costo.</span>
              <span className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 font-semibold text-ink">
                <WhatsAppIcon className="size-5" /> Enviar foto de la lista
              </span>
            </span>
          </a>
        </div>
        <p className="mt-4 text-sm text-ink/75">Las fotos de las categorías son ejemplos. <Link href="/catalogo" className="font-semibold text-casa underline underline-offset-4">Ver todo el catálogo</Link></p>
      </div>
    </section>
  );
}
