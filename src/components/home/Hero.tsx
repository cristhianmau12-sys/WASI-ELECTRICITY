import { FacadePhoto } from "./FacadePhoto";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { waLink } from "@/lib/whatsapp";
import { ScrollScene } from "./ScrollScene";

export function Hero() {
  return (
    <ScrollScene scene="entrada" className="relative bg-ink text-white motion-safe:h-[calc(max(100svh,39rem)+50svh)]">
      <div className="sticky top-0 h-[max(100svh,39rem)] overflow-hidden">
        <div data-camera className="absolute inset-x-0 top-[32%] h-[min(68vw,47svh)] -translate-y-1/2 lg:top-[54%] lg:left-[40%] lg:h-[min(37vw,90svh)]">
          <FacadePhoto />
          <div className="absolute inset-0 bg-linear-to-b from-ink via-transparent via-20% to-transparent lg:bg-linear-to-r lg:via-15%" />
          <div className="absolute inset-0 bg-linear-to-t from-ink via-transparent via-40% to-transparent lg:bg-[linear-gradient(to_top,var(--color-ink),transparent_25%,transparent_80%,var(--color-ink))]" />
        </div>
      </div>
      <div data-copy className="absolute inset-x-0 top-0 mx-auto flex h-[max(100svh,39rem)] max-w-7xl flex-col justify-end px-5 pb-[9svh] sm:px-8 lg:justify-center lg:pt-28 lg:pb-0">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.14em]">
          <MapPin className="size-4 text-wasi" /> Shushufindi · Ecuador
        </p>
        <h1 className="mt-4 font-wide text-[clamp(2.5rem,12vw,4rem)] leading-[1.03] font-extrabold tracking-[-.05em] lg:text-[clamp(4rem,6vw,6rem)]">
          La energía<br />llega a casa<span className="text-wasi">.</span>
        </h1>
        <p className="mt-5 max-w-sm text-white/90 lg:text-lg">
          Material eléctrico, iluminación LED y paneles solares. Te asesoramos sin costo.
        </p>
        <div className="mt-7 flex gap-3 font-semibold">
          <a href={waLink("Hola WASI Electricidad, quisiera hacer una consulta.")} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-wasi-deep px-4 hover:bg-wasi-deeper sm:px-7">
            <WhatsAppIcon className="size-5" /> WhatsApp
          </a>
          <Link href="/catalogo" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/60 px-4 hover:bg-white hover:text-ink sm:px-7">
            Catálogo <ArrowUpRight className="size-5" />
          </Link>
        </div>
        <a href="#categorias" className="absolute bottom-8 hidden items-center gap-2 text-sm [@media(min-width:1024px)_and_(min-height:720px)]:flex">
          <ArrowDown className="size-4 text-wasi" /> Entrar a WASI
        </a>
      </div>
    </ScrollScene>
  );
}
