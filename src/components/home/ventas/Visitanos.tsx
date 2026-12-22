import Image from "next/image";
import { MapPin } from "lucide-react";
import { business, mapsLink } from "@/data/business";
import { photos, photoSrc } from "@/data/photos";

const pasos = [
  { t: "Escríbenos", d: "Manda tu lista o el producto que buscas." },
  { t: "Te cotizamos", d: "Te confirmamos precio y disponibilidad, sin costo." },
  { t: "Retiras o coordinamos", d: "Pasas por el local o consultas el envío." },
];

/** Cierre: cómo se compra y dónde está el local, con su foto real. */
export function Visitanos() {
  return (
    <section className="bg-paper">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-24">
        <h2 className="home-title">Comprar es así de simple</h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-3 sm:gap-8">
          {pasos.map((p) => (
            <li key={p.t} className="border-t-4 border-wasi pt-4">
              <h3 className="font-wide text-xl font-bold">{p.t}</h3>
              <p className="mt-1 text-ink/80">{p.d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 grid overflow-hidden rounded-3xl bg-ink text-white lg:grid-cols-[1.9fr_1fr]">
          <div className="relative aspect-[16/9] lg:aspect-auto lg:min-h-[27rem]">
            <Image fill src={photoSrc("real-local-noche")} alt={photos["real-local-noche"].alt} sizes="(min-width:1024px) 62vw, 100vw" className="object-cover" />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-9">
            <h3 className="font-wide text-3xl font-extrabold leading-tight">Te esperamos en el local</h3>
            <p className="mt-4 text-lg text-white/90">{business.address.street}<br />{business.address.city}, {business.address.region}</p>
            <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-full bg-white px-6 font-semibold text-ink hover:bg-sand"><MapPin className="size-5" /> Cómo llegar</a>
          </div>
        </div>
      </div>
    </section>
  );
}
