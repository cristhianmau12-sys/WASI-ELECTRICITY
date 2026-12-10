"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import { Check, Plus } from "lucide-react";
import type { Product } from "@/data/catalog";
import { getCategory } from "@/data/catalog";
import { Illustration } from "@/components/ui/Illustration";
import { productInquiry } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useQuote } from "./QuoteProvider";

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const { add, setOpen } = useQuote();
  const [added, setAdded] = useState(false);
  const card = useRef<HTMLElement>(null);
  const cat = getCategory(product.category);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const el = card.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${-y * 6}deg`);
    el.style.setProperty("--ry", `${x * 8}deg`);
    el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  };
  const onLeave = () => {
    card.current!.style.setProperty("--rx", "0deg");
    card.current!.style.setProperty("--ry", "0deg");
  };

  const onAdd = () => {
    add({ slug: product.slug, name: product.name });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div data-reveal className="flex">
    <article
      ref={card}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="group relative flex w-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white transition-[transform,box-shadow] duration-300 [transform:perspective(900px)_rotateX(var(--rx,0))_rotateY(var(--ry,0))] hover:shadow-[0_30px_70px_-35px_rgba(10,12,15,0.45)]"
    >
      <Link href={`/producto/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-sand" aria-label={`Ver ${product.name}`}>
        {product.image ? (
          <Image src={product.image} alt={product.name} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" priority={priority} />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_var(--mx,50%)_var(--my,50%),rgba(242,96,28,0.18),transparent_55%),linear-gradient(160deg,#f6f1ea,#ebe4d9)]">
            <Illustration name={product.illustration} className="size-[46%] text-ink/80 transition duration-700 group-hover:scale-110 group-hover:text-wasi" strokeWidth={1.6} />
          </div>
        )}
        {product.brand && (
          <span className="absolute left-4 top-4 rounded-full bg-ink px-3 py-1 font-mono text-[0.65rem] uppercase tracking-widest text-white">
            {product.brand}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <p className="font-mono text-[0.7rem] uppercase tracking-widest text-wasi">{cat?.name}</p>
        <h3 className="mt-2 font-wide text-xl font-extrabold leading-tight">
          <Link href={`/producto/${product.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {product.name}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-[0.95rem] text-ink/65">{product.summary}</p>
        <dl className="mt-5 flex flex-wrap gap-2">
          {product.specs.slice(0, 3).map((s) => (
            <div key={s.label} className="rounded-lg bg-sand px-2.5 py-1.5">
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-mono text-xs text-ink/75">{s.value}</dd>
            </div>
          ))}
        </dl>
        {product.price && <p className="mt-4 font-wide text-2xl font-black">{product.price}</p>}
        <div className="relative z-10 mt-6 grid grid-cols-[1fr_auto] gap-2">
          <a
            href={productInquiry(product.name)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white transition hover:bg-wasi"
          >
            <WhatsAppIcon className="size-4" />
            Consultar disponibilidad
          </a>
          <button
            onClick={onAdd}
            onDoubleClick={() => setOpen(true)}
            className={`grid size-12 place-items-center rounded-full border transition ${
              added ? "border-whatsapp bg-whatsapp text-ink" : "border-ink/15 hover:border-wasi hover:text-wasi"
            }`}
            aria-label={`Agregar ${product.name} a la lista de cotización`}
            title="Agregar a la lista de cotización"
          >
            {added ? <Check className="size-5" /> : <Plus className="size-5" />}
          </button>
        </div>
        <p className="sr-only" aria-live="polite">
          {added ? `${product.name} agregado a la lista de cotización` : ""}
        </p>
      </div>
    </article>
    </div>
  );
}
