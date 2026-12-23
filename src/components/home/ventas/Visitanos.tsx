import Image from "next/image";
import { MapPin } from "lucide-react";
import { business, mapsLink } from "@/data/business";
import { archivo, photos, photoSrc } from "@/data/photos";
import { Hilo } from "./Hilo";

const pasos = [
  { t: "Escríbenos", d: "Manda tu lista o el producto que buscas." },
  { t: "Te cotizamos", d: "Te confirmamos precio y disponibilidad, sin costo." },
  { t: "Retiras o coordinamos", d: "Pasas por el local o consultas el envío." },
];

/** Cierre: cómo se compra y dónde está. Al bajar se enciende el letrero de la foto real y después el local. */
export function Visitanos() {
  return (
    <>
      <section className="venta bg-paper text-ink">
        <Hilo />
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
          <h2 className="home-title">Comprar es así de simple</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-3 sm:gap-8">
            {pasos.map((p) => (
              <li key={p.t} className="border-t-4 border-wasi pt-4">
                <h3 className="font-wide text-xl font-bold">{p.t}</h3>
                <p className="mt-1 text-ink/80">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="venta overflow-clip bg-black text-white">
        <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-6 px-5 pt-14 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:pt-20">
          <h2 className="home-title">Te esperamos en el local</h2>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
            <p className="text-lg text-white/90">{business.address.street}<br />{business.address.city}, {business.address.region}</p>
            <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-ink hover:bg-sand"><MapPin className="size-5" /> Cómo llegar</a>
          </div>
        </div>
        <div className="local-capas mx-auto aspect-[4/3] max-w-[1720px] sm:aspect-[1372/766] lg:-mt-6">
          {/* En móvil el recorte 4:3 necesita más píxeles horizontales que el contenedor. */}
          <Image fill sizes="(max-width:639px) 135vw, (max-width:1720px) 100vw, 1720px" style={{ objectFit: "cover", objectPosition: "30% 50%" }} src={archivo("local-apagado.webp")} alt="" loading="lazy" />
          <Image fill sizes="(max-width:639px) 135vw, (max-width:1720px) 100vw, 1720px" style={{ objectFit: "cover", objectPosition: "30% 50%" }} src={archivo("local-letrero.webp")} alt="" loading="lazy" className="local-letrero" />
          <Image fill sizes="(max-width:639px) 135vw, (max-width:1720px) 100vw, 1720px" style={{ objectFit: "cover", objectPosition: "30% 50%" }} src={photoSrc("real-local-noche")} alt={photos["real-local-noche"].alt} loading="lazy" className="local-prendido" />
        </div>
      </section>
    </>
  );
}
