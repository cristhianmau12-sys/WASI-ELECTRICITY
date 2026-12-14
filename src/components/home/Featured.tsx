"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ArrowUpRight, Check, Plus } from "lucide-react";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Reveal } from "@/components/motion/Reveal";
import { Button, Eyebrow } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useQuote } from "@/components/catalog/QuoteProvider";
import { categories, getProduct, type Product } from "@/data/catalog";
import { photoSrc } from "@/data/photos";
import { productInquiry, quoteRequest } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";

/**
 * Vitrina de productos destacados: lo que el negocio ya muestra en sus publicaciones.
 * Los datos salen de src/data/catalog.ts; no se publican precios ni stock sin confirmar.
 */
export function Featured() {
  const solar = getProduct("paneles-solares")!;
  const led = getProduct("focos-led-sylvania")!;
  const pollo = getProduct("foco-pollo-pollero-100w")!;
  const more = categories.filter((c) => !["energia-solar", "iluminacion"].includes(c.slug));

  return (
    <section className="bg-paper pt-6 pb-[clamp(3.5rem,7vw,6rem)]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div data-reveal>
            <Eyebrow className="text-ink/60">Vitrina WASI</Eyebrow>
            <SplitHeading className="mt-4 max-w-xl font-wide text-[clamp(2rem,4.6vw,3.6rem)] font-extrabold leading-[1] tracking-[-0.03em]">
              Productos destacados
            </SplitHeading>
          </div>
          <p data-reveal className="max-w-sm text-ink/65">
            Pregunta precio y disponibilidad por WhatsApp, o suma varios a tu lista y cotízalos en un solo mensaje.
          </p>
        </Reveal>

        <Reveal className="mt-10 grid gap-4 lg:grid-cols-12 lg:grid-rows-[auto_auto]" stagger={0.1}>
          {/* Paneles solares: foto real frente al local */}
          <article
            data-reveal
            className="group relative isolate flex flex-col justify-end overflow-hidden rounded-[28px] bg-ink text-white shadow-float lg:col-span-7 lg:row-span-2 lg:min-h-[40rem]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc("real-paneles-local")}
              srcSet={`${photoSrc("real-paneles-local", "800")} 800w, ${photoSrc("real-paneles-local")} 1400w`}
              sizes="(min-width:1024px) 58vw, 100vw"
              alt="Paneles solares frente al local de WASI Electricidad"
              loading="lazy"
              className="h-64 w-full object-cover object-[60%_40%] transition duration-[1.2s] ease-out group-hover:scale-[1.04] sm:h-80 lg:absolute lg:inset-0 lg:-z-10 lg:h-full"
            />
            <div className="absolute inset-0 -z-10 hidden lg:block bg-[linear-gradient(180deg,rgba(11,18,32,0.05)_20%,rgba(11,18,32,0.55)_55%,rgba(11,18,32,0.92)_100%)]" />
            <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-widest text-ink">
              Foto real · nuestro local
            </span>
            <div className="p-6 sm:p-8">
              <p className="font-mono text-[0.7rem] uppercase tracking-widest text-wasi">Energía solar</p>
              <h3 className="mt-2 font-wide text-[clamp(1.8rem,3.4vw,2.8rem)] font-extrabold leading-[1] tracking-[-0.03em]">
                <Link href={`/producto/${solar.slug}`} className="hover:text-wasi">
                  {solar.name}
                </Link>
              </h3>
              <p className="mt-3 max-w-md text-white/75">{solar.summary} Te asesoramos y lo instalamos.</p>
              <Specs product={solar} dark />
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <a
                  href={quoteRequest("un sistema de paneles solares con instalación")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center gap-2 rounded-full bg-wasi-deep px-5 text-sm font-semibold text-white transition hover:bg-white hover:text-ink"
                >
                  <WhatsAppIcon className="size-4" />
                  Cotizar con instalación
                </a>
                <AddButton product={solar} dark />
              </div>
            </div>
          </article>

          {/* Focos LED Sylvania */}
          <BulbCard
            product={led}
            className="lg:col-span-5"
            big="9–80 W"
            caption="Línea LED"
            tone="cool"
          />

          {/* Pollo Pollero */}
          <BulbCard
            product={pollo}
            className="lg:col-span-5"
            big="100 W"
            caption="Luz y calor"
            tone="warm"
          />
        </Reveal>

        {/* Más del local */}
        <div className="mt-4 flex flex-col gap-4 rounded-[28px] border border-line bg-white p-5 shadow-rest sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="font-wide text-lg font-extrabold">¿Buscas otro material?</p>
            <p className="text-sm text-ink/60">Escríbenos con tu lista y te confirmamos qué tenemos en el local.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {more.map((c) => (
              <Link
                key={c.slug}
                href={`/catalogo/${c.slug}`}
                className="inline-flex min-h-10 items-center rounded-full border border-line bg-paper px-3.5 text-sm text-ink/80 transition-colors hover:border-casa/40 hover:text-casa"
              >
                {c.name}
              </Link>
            ))}
            <Button href="/catalogo" variant="dark" className="ml-1">
              Ver catálogo
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Specs({ product, dark }: { product: Product; dark?: boolean }) {
  return (
    <ul className="mt-5 flex flex-wrap gap-2">
      {product.specs.slice(0, 3).map((s) => (
        <li
          key={s.label}
          className={cn(
            "rounded-lg px-2.5 py-1.5 font-mono text-xs",
            dark ? "bg-white/10 text-white/85 backdrop-blur-sm" : "bg-ink/[0.05] text-ink/75",
          )}
        >
          <span className="sr-only">{s.label}: </span>
          {s.value}
        </li>
      ))}
    </ul>
  );
}

function AddButton({ product, dark }: { product: Product; dark?: boolean }) {
  const { add } = useQuote();
  const [added, setAdded] = useState(false);
  return (
    <button
      onClick={() => {
        add({ slug: product.slug, name: product.name });
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1600);
      }}
      className={cn(
        "flex min-h-12 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition",
        added
          ? "border-whatsapp bg-whatsapp text-ink"
          : dark
            ? "border-white/25 text-white hover:border-white"
            : "border-ink/15 hover:border-wasi-deep hover:text-wasi-deep",
      )}
      aria-label={`Agregar ${product.name} a la lista de cotización`}
    >
      {added ? <Check className="size-4" /> : <Plus className="size-4" />}
      {added ? "Agregado" : "A mi lista"}
    </button>
  );
}

/** Tarjeta oscura con un foco dibujado que brilla: sin fotos que simulen productos. */
function BulbCard({
  product,
  className,
  big,
  caption,
  tone,
}: {
  product: Product;
  className?: string;
  big: string;
  caption: string;
  tone: "cool" | "warm";
}) {
  const glow = tone === "cool" ? "#fff4d6" : "#ff9a3d";
  // id único: LightingSequence también dibuja un degradado "warm" en la misma página.
  const gradId = `g-${tone}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const halo = tone === "cool" ? "rgba(255,236,190,0.55)" : "rgba(255,110,30,0.6)";
  return (
    <article
      data-reveal
      className={cn(
        "group relative isolate grid min-h-[19rem] grid-cols-[1fr_auto] overflow-hidden rounded-[28px] border border-white/[0.06] bg-ink-2 p-6 text-white shadow-lift sm:p-7",
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute -right-10 top-1/2 -z-10 size-72 -translate-y-1/2 rounded-full opacity-70 transition-opacity duration-700 group-hover:opacity-100"
        style={{ background: `radial-gradient(circle, ${halo} 0%, transparent 65%)` }}
      />
      <div className="flex flex-col">
        <p className="font-mono text-[0.7rem] uppercase tracking-widest text-wasi">
          {caption}
          {product.brand ? ` · ${product.brand}` : ""}
        </p>
        <p className="mt-2 font-wide text-[clamp(2.4rem,4.6vw,3.6rem)] font-black leading-none tracking-tight">{big}</p>
        <h3 className="mt-3 font-wide text-lg font-extrabold leading-tight">
          <Link href={`/producto/${product.slug}`} className="inline-flex items-start gap-1 hover:text-wasi">
            {product.name}
            <ArrowUpRight className="mt-0.5 size-4 shrink-0 opacity-60" />
          </Link>
        </h3>
        <p className="mt-1 text-sm text-white/60">{product.summary}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          <a
            href={productInquiry(product.name)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-wasi-deep hover:text-white"
          >
            <WhatsAppIcon className="size-4" />
            Consultar
          </a>
          <AddButton product={product} dark />
        </div>
      </div>
      <svg viewBox="0 0 120 200" className="h-44 w-auto self-center sm:h-52" aria-hidden>
        <defs>
          <radialGradient id={gradId} cx="50%" cy="40%" r="60%">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.45" stopColor={glow} />
            <stop offset="1" stopColor={glow} stopOpacity="0.15" />
          </radialGradient>
        </defs>
        <path
          d="M60 8c-28 0-48 21-48 47 0 18 9 30 18 40 6 7 10 14 10 22v8h40v-8c0-8 4-15 10-22 9-10 18-22 18-40 0-26-20-47-48-47Z"
          fill={`url(#${gradId})`}
          className="transition-[filter] duration-700 group-hover:[filter:drop-shadow(0_0_18px_rgba(255,200,120,0.8))]"
        />
        {tone === "warm" ? (
          <path d="M50 118V86l5-10 5 10 5-10 5 10v32" stroke="#a4400f" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
        ) : (
          <path d="M44 100h32M48 108h24" stroke="#d9c79a" strokeWidth="3" strokeLinecap="round" />
        )}
        <rect x="38" y="125" width="44" height="34" rx="5" fill="#9aa3ad" />
        <path d="M38 134h44M38 143h44M38 152h44" stroke="#6b737d" strokeWidth="2.5" />
        <path d="M46 159h28l-6 12h-16Z" fill="#3a414c" />
      </svg>
    </article>
  );
}
