"use client";

import Image, { type ImageLoaderProps } from "next/image";
import { photoSrc, photos } from "@/data/photos";

// Servir los WebP existentes evita recodificar la foto en la primera solicitud.
function facadeLoader({ width, src }: ImageLoaderProps) {
  return width <= 828 ? photoSrc("real-local-noche", "800") : src;
}

export function FacadePhoto() {
  return (
    <Image
      loader={facadeLoader}
      src={photoSrc("real-local-noche")}
      alt={photos["real-local-noche"].alt}
      fill
      preload
      fetchPriority="high"
      sizes="(min-width: 1024px) 62vw, 100vw"
      className="object-cover object-[44%_50%]"
    />
  );
}
