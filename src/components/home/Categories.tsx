import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/data/catalog";
import { photoSrc } from "@/data/photos";

export function Categories() {
  return (
    <section id="categorias" className="relative scroll-mt-16 rounded-t-[2rem] bg-ink-2 text-white motion-safe:-mt-[40svh]">
      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 lg:py-16">
        <p className="mb-3 flex items-center gap-2 text-xs tracking-widest font-semibold uppercase text-casa-tint">
          <span className="sr-only">{categories.length}</span>
          <span aria-hidden className="h-4 overflow-hidden font-mono text-wasi-glow">
            <span className="category-count block leading-4">00<br />{String(categories.length).padStart(2, "0")}</span>
          </span>
          Categorías
        </p>
        <h2 className="home-title">¿Qué necesitas hoy?</h2>
        <div className="relative mt-9 grid grid-cols-2 gap-x-3 gap-y-7 min-[900px]:grid-cols-4 lg:gap-x-5">
          {categories.map(({ slug, name, photo }) => (
            <Link key={slug} href={`/catalogo/${slug}`}
              className="category-card group overflow-hidden rounded-2xl border border-white/15 bg-ink-3">
              {photo && <div className="relative aspect-[2.6] sm:aspect-[2] overflow-hidden">
                <Image fill alt="" src={photoSrc(photo, "800")} sizes="(min-width: 1024px) 300px, 46vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>}
              <div className="flex [overflow-wrap:anywhere] min-h-14 items-center justify-between gap-1 p-2.5 font-wide text-sm leading-tight font-bold xl:min-h-20 xl:p-5 xl:text-lg">
                {name}<ArrowUpRight className="size-4 shrink-0 text-wasi-glow max-[390px]:hidden" />
              </div>
            </Link>
          ))}
          <Link href="/catalogo" className="category-card flex flex-col items-start justify-between rounded-2xl bg-casa p-4 font-wide text-lg leading-tight font-bold text-white xl:p-6 xl:text-2xl">
            <ArrowUpRight className="size-8 self-end" /> Ver todo el catálogo
          </Link>
        </div>
        <p className="mt-5 text-sm text-white/80">Catálogo en ampliación. Las fotos de las categorías son ejemplos. Consulta disponibilidad por WhatsApp.</p>
      </div>
    </section>
  );
}
