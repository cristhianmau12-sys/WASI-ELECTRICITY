import { FacadePhoto } from "./FacadePhoto";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { waLink } from "@/lib/whatsapp";
import { ScrollScene } from "./ScrollScene";

export function Hero() {
  return (
    <ScrollScene scene="entrada" className="relative bg-ink text-white motion-safe:pb-[40svh] motion-safe:h-[calc(max(100svh,39rem)+50svh)]">
      <div className="sticky top-0 h-[max(100svh,39rem)] overflow-hidden bg-[radial-gradient(ellipse_at_75%_50%,var(--color-ink-3),transparent_65%)]">
        <div aria-hidden className="absolute inset-0 opacity-25 [background-image:radial-gradient(var(--color-casa-soft)_0.7px,transparent_0.8px)] [background-size:24px_24px] [mask-image:linear-gradient(to_right,transparent_20%,black)]" />
        <div data-camera className="absolute inset-x-0 top-[32%] h-[min(68vw,43svh)] [@media(max-height:740px)_and_(max-width:1023px)]:top-[27%] [@media(max-height:740px)_and_(max-width:1023px)]:h-[min(68vw,34svh)] -translate-y-1/2 lg:top-[54%] lg:left-[41%] lg:h-[min(36vw,80svh)] [mask-image:linear-gradient(transparent,black_18%,black_77%,transparent)]">
          <div className="absolute inset-0 lg:[mask-image:linear-gradient(to_right,transparent,black_12%)]">
            <FacadePhoto />
            <div data-veil className="absolute inset-0 bg-ink opacity-0 motion-safe:opacity-30" />
            <div data-flare aria-hidden className="sign-flare" />
          </div>
        </div>
        <div data-copy className="absolute inset-x-0 top-0 mx-auto flex h-[max(100svh,39rem)] max-w-7xl flex-col justify-end px-5 pb-[10svh] [@media(max-height:740px)_and_(max-width:1023px)]:pb-12 sm:px-8 lg:justify-center lg:pt-20 lg:pb-0">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.14em] text-casa-tint">
            <MapPin className="size-4 text-wasi" /> Shushufindi · Ecuador
          </p>
          <h1 className="mt-4 font-wide text-[clamp(2.5rem,12vw,4rem)] leading-[1.03] font-extrabold tracking-[-.05em] lg:text-[clamp(3.5rem,5.7vw,5.75rem)]">
            La energía<br />llega a casa<span className="text-wasi">.</span>
          </h1>
          <p className="mt-5 max-w-sm text-white/90 lg:text-lg">
            Material eléctrico, iluminación LED y paneles solares. Te asesoramos sin costo.
          </p>
          <div className="mt-7 grid grid-cols-2 gap-2 font-semibold max-[380px]:text-sm sm:flex">
            <a data-magnet href={waLink("Hola WASI Electricidad, quisiera hacer una consulta.")} target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-wasi-deep shadow-cta px-2 hover:bg-wasi-deeper sm:px-7">
              <WhatsAppIcon className="size-5" /> WhatsApp
            </a>
            <Link data-magnet href="/catalogo" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/60 px-2 hover:bg-white hover:text-ink sm:px-7">
              Ver catálogo <ArrowUpRight className="size-4 max-[380px]:hidden" />
            </Link>
          </div>
          <a href="#categorias" className="absolute bottom-4 hidden min-h-11 items-center gap-3 text-sm text-white/85 [@media(min-height:741px)]:flex lg:bottom-8">
            <ArrowDown className="size-5 text-wasi" /> Entrar a WASI
          </a>
        </div>
      </div>
    </ScrollScene>
  );
}
