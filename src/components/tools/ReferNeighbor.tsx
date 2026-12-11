"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { cn } from "@/lib/cn";
import { photoSrc } from "@/data/photos";

const text =
  "Te recomiendo WASI Electricidad en Shushufindi: material eléctrico, focos LED y paneles solares. Arma tu pedido y lo mandas por WhatsApp:";

/** Recomendar a un vecino: comparte la página con un mensaje listo. Sin premios inventados. */
export function ReferNeighbor({ compact = false }: { compact?: boolean }) {
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => setUrl(location.href.split("#")[0].replace(/herramientas\/?(index\.html)?$/, "")), []);

  const native = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "WASI Electricidad", text, url });
        return;
      } catch {}
    }
    await copy();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div className={cn("grid items-center gap-6", !compact && "lg:grid-cols-12")}>
      {!compact && (
        <div className="lg:col-span-6">
          {/* Vista previa del mensaje */}
          <div className="mx-auto max-w-sm rounded-3xl bg-[#0b141a] p-4 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <span className="size-9 rounded-full bg-white/15" />
              <div>
                <p className="text-sm font-semibold text-white">Tu vecino</p>
                <p className="text-[0.65rem] text-white/45">en línea</p>
              </div>
            </div>
            <div className="ml-auto mt-4 max-w-[85%] animate-[fadeUp_0.6s_ease-out_both] rounded-2xl rounded-tr-sm bg-[#005c4b] p-3 text-sm text-white">
              {text}
              <span className="mt-2 block overflow-hidden rounded-xl bg-black/20">
                <img src={photoSrc("real-local-noche", "800")} alt="" className="block h-24 w-full object-cover" />
                <span className="block p-2">
                  <b className="block text-[0.8rem]">WASI Electricidad</b>
                  <span className="text-[0.7rem] text-white/70">Material eléctrico y paneles solares en Shushufindi</span>
                </span>
              </span>
              <span className="mt-1 block text-right text-[0.6rem] text-white/50">✓✓</span>
            </div>
          </div>
        </div>
      )}
      <div className={cn(!compact && "lg:col-span-6")}>
        {!compact && (
          <p className="max-w-md text-white/70">
            ¿Te atendimos bien? Recomiéndanos con un vecino, un familiar o tu grupo de WhatsApp de la comunidad. El mensaje ya va escrito.
          </p>
        )}
        <div className={cn("flex flex-wrap gap-2", !compact && "mt-6")}>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-whatsapp px-6 font-semibold text-ink transition hover:brightness-105"
          >
            <WhatsAppIcon className="size-5" />
            Recomendar por WhatsApp
          </a>
          <button type="button" onClick={native} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 px-5 font-semibold text-white transition hover:border-white">
            <Share2 className="size-4" />
            Compartir
          </button>
          <button type="button" onClick={copy} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 px-5 font-semibold text-white transition hover:border-white" aria-label="Copiar enlace">
            {copied ? <Check className="size-4 text-whatsapp" /> : <Copy className="size-4" />}
            {copied ? "Copiado" : "Copiar"}
          </button>
        </div>
      </div>
    </div>
  );
}
