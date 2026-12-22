import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { photos, photoSrc } from "@/data/photos";
import { Hilo } from "./Hilo";
import { waLink } from "@/lib/whatsapp";

const casos = [
  { t: "Algo falla en mi instalación", d: "Asistencia técnica con personal calificado.", m: "Hola WASI Electricidad, necesito asistencia técnica. El problema es: " },
  { t: "Necesito armar un tablero", d: "Para la casa, el negocio o un motor.", m: "Hola WASI Electricidad, necesito armar un tablero eléctrico para: " },
  { t: "No sé qué material comprar", d: "Cuéntanos el trabajo y armamos la lista contigo.", m: "Hola WASI Electricidad, necesito ayuda para elegir los materiales de este trabajo: " },
];

/** Los servicios dichos como los diría el cliente; cada fila abre WhatsApp con el mensaje empezado. */
export function Ayuda() {
  return (
    <section className="venta bg-casa text-white">
      <Hilo claro />
      <div className="mx-auto grid max-w-7xl lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8">
        <div className="relative h-96 overflow-hidden lg:my-16 lg:h-auto lg:min-h-[36rem] lg:rounded-3xl">
          <Image fill src={photoSrc("real-dueno-tablero")} alt={photos["real-dueno-tablero"].alt} sizes="(min-width:1024px) 38vw, 100vw" className="foto-viva origin-[50%_20%] object-cover object-[50%_12%]" />
        </div>
        <div className="px-5 py-12 sm:px-8 lg:self-center lg:px-0 lg:py-20">
          <h2 className="home-title">Cuéntanos qué pasa y te ayudamos</h2>
          <ul className="mt-8 border-t border-white/30">
            {casos.map((c) => (
              <li key={c.t} className="border-b border-white/30">
                <a href={waLink(c.m)} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-6 py-6">
                  <span>
                    <span className="block font-wide text-xl font-bold group-hover:underline group-hover:underline-offset-4 sm:text-2xl">{c.t}</span>
                    <span className="mt-1 block text-white/90">{c.d}</span>
                  </span>
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-casa transition-transform group-hover:translate-x-1"><ArrowUpRight className="size-5" /></span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
