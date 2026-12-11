"use client";

import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { useQuote } from "./QuoteProvider";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

/** Comparte la lista por enlace: el electricista la arma y el cliente la recibe (o al revés). */
export function ShareList() {
  const { items, shareUrl } = useQuote();
  const [copied, setCopied] = useState(false);
  if (!items.length) return null;

  const text = "Te paso la lista de materiales para cotizar en WASI Electricidad:";
  const share = async () => {
    const url = shareUrl();
    if (navigator.share) {
      try {
        await navigator.share({ title: "Lista de materiales · WASI", text, url });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div className="grid grid-cols-[1fr_auto] gap-2">
      <button
        type="button"
        onClick={share}
        className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink/15 px-4 text-sm font-semibold transition hover:border-ink"
      >
        {copied ? <Check className="size-4 text-whatsapp" /> : <Share2 className="size-4" />}
        {copied ? "Enlace copiado" : "Compartir lista"}
      </button>
      <a
        href={waLink(`${text}\n${typeof window !== "undefined" ? shareUrl() : ""}`).replace(/^https:\/\/wa\.me\/\d+/, "https://wa.me/")}
        target="_blank"
        rel="noopener noreferrer"
        className="grid size-11 place-items-center rounded-full border border-ink/15 transition hover:border-whatsapp hover:text-whatsapp"
        aria-label="Enviar la lista a otra persona por WhatsApp"
        title="Enviar a otra persona por WhatsApp"
      >
        <span className="relative">
          <WhatsAppIcon className="size-5" />
          <Link2 className="absolute -bottom-1.5 -right-2 size-3.5 rounded-full bg-paper" />
        </span>
      </a>
    </div>
  );
}
