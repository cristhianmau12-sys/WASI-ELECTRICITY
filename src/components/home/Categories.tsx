import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/data/catalog";
import { photoSrc } from "@/data/photos";

export function Categories() {
  return (
    <section id="categorias" className="relative scroll-mt-16 rounded-t-[2rem] bg-paper motion-safe:-mt-[40svh]">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
        <h2 className="home-title">¿Qué necesitas hoy?</h2>
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-5">
          {categories.map(({ slug, name, photo }) => (
            <Link key={slug} href={`/catalogo/${slug}`}
              className="category-card group overflow-hidden rounded-2xl border border-line bg-white shadow-rest hover:border-casa hover:text-casa">
              {photo && <div className="relative aspect-[5/3] overflow-hidden">
                <Image fill alt="" src={photoSrc(photo, "800")} sizes="(min-width: 1024px) 300px, 46vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>}
              <div className="flex [overflow-wrap:anywhere] min-h-16 items-center justify-between gap-1 p-3 font-wide text-sm font-bold xl:min-h-20 xl:p-5 xl:text-lg">
                {name}<ArrowUpRight className="size-4 shrink-0 text-wasi-deep max-[370px]:hidden sm:max-lg:hidden" />
              </div>
            </Link>
          ))}
          <Link href="/catalogo" className="category-card flex flex-col items-start justify-between rounded-2xl bg-casa p-4 font-wide text-xl font-bold text-white xl:p-6 xl:text-2xl">
            <ArrowUpRight className="size-8 self-end" /> Ver todo el catálogo
          </Link>
        </div>
        <p className="mt-5 text-sm text-ink/75">Catálogo en ampliación. Las fotos de las categorías son ejemplos. Consulta disponibilidad por WhatsApp.</p>
      </div>
    </section>
  );
}
