"use client";

import { useState } from "react";
import { MapPin, ArrowUpRight } from "lucide-react";
import { business, mapsEmbed, mapsLink } from "@/data/business";
import { cn } from "@/lib/cn";
import { useConsent } from "@/lib/consent";

/**
 * Mapa de ubicación. Google Maps embebido guarda cookies propias, así que solo se
 * carga si el visitante aceptó en el aviso de cookies o tocó "Ver mapa aquí".
 * Mientras tanto (y en la vista previa, donde los iframes externos están
 * bloqueados) muestra un plano ilustrado que abre Google Maps al tocarlo.
 */
export function MapEmbed({ dark = false, className }: { dark?: boolean; className?: string }) {
  const consent = useConsent();
  const [asked, setAsked] = useState(false);
  const embeddable = !process.env.NEXT_PUBLIC_REL_ASSETS;

  if (embeddable && (asked || consent === "todo")) {
    return (
      <iframe
        title="Ubicación de WASI Electricidad en el mapa"
        src={mapsEmbed}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className={cn(
          "absolute inset-0 h-full w-full border-0",
          dark && "grayscale-[0.4] invert-[0.9] hue-rotate-180",
          className,
        )}
      />
    );
  }

  const bg = dark ? "#14171c" : "#eef0f2";
  const block = dark ? "#1a2438" : "#ffffff";
  const road = dark ? "#2b313b" : "#d9dde2";
  const main = dark ? "#3a414d" : "#c4cad1";
  const label = dark ? "rgba(255,255,255,0.55)" : "rgba(11,18,32,0.55)";

  return (
    <>
    <a
      href={mapsLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Abrir la ubicación de WASI Electricidad en Google Maps"
      className={cn("group absolute inset-0 block overflow-hidden", className)}
      style={{ background: bg }}
    >
      <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {/* manzanas */}
        {Array.from({ length: 7 }).map((_, c) =>
          Array.from({ length: 4 }).map((_, r) => (
            <rect key={`${c}-${r}`} x={20 + c * 115} y={20 + r * 110} width="95" height="90" rx="6" fill={block} />
          )),
        )}
        {/* calles principales */}
        <rect x="0" y="232" width="800" height="16" fill={main} />
        <rect x="473" y="0" width="16" height="450" fill={main} />
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={`v${i}`} x={130 + i * 115} y="0" width="6" height="450" fill={road} />
        ))}
        <text x="30" y="226" fontSize="13" fontFamily="system-ui" fill={label}>Av. 11 de Julio</text>
        <text x="497" y="40" fontSize="13" fontFamily="system-ui" fill={label} transform="rotate(90 497 40)">Río Aguarico</text>
      </svg>

      {/* pin */}
      <div className="absolute left-[60%] top-[52%] -translate-x-1/2 -translate-y-full">
        <span className="absolute left-1/2 top-full size-16 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-wasi/30" />
        <div className="relative flex flex-col items-center">
          <span className="flex items-center gap-2 rounded-full bg-wasi-deep px-3 py-1.5 text-xs font-bold text-white shadow-lg">
            <MapPin className="size-4" /> WASI Electricidad
          </span>
          <span className="h-3 w-0.5 bg-wasi" />
          <span className="size-3 rounded-full border-2 border-white bg-wasi shadow" />
        </div>
      </div>

      <span className="absolute bottom-4 right-4 inline-flex items-center gap-1 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white shadow-lg transition group-hover:bg-wasi-deep">
        Abrir en Google Maps <ArrowUpRight className="size-4" />
      </span>
      <span className="sr-only">{business.address.street}</span>
    </a>
    {embeddable && (
      <button
        type="button"
        onClick={() => setAsked(true)}
        className="absolute bottom-4 left-4 inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-semibold text-ink shadow-lg transition hover:bg-sand"
      >
        Ver mapa aquí
      </button>
    )}
    </>
  );
}
