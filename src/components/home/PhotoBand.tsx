"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Photo } from "@/components/ui/Photo";
import type { PhotoId } from "@/data/photos";

type Props = {
  photo: PhotoId;
  eyebrow: string;
  title: React.ReactNode;
  link?: { label: string; href: string };
};

/** Foto a pantalla completa con el título encima, como apertura de capítulo. */
export function PhotoBand({ photo, eyebrow, title, link }: Props) {
  return (
    <Photo id={photo} reveal={false} className="h-[78svh] min-h-[28rem] w-full md:h-[92svh]">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,18,32,0.25)_0%,rgba(11,18,32,0)_35%,rgba(11,18,32,0.85)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-5 pb-[clamp(2.5rem,7vw,5.5rem)] text-white sm:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-white/75">{eyebrow}</p>
        <h2 className="mt-4 max-w-4xl font-wide text-[clamp(2.2rem,6.4vw,5.6rem)] font-extrabold tracking-[-0.03em] leading-[0.92] text-balance">
          {title}
        </h2>
        {link ? (
          <Link
            href={link.href}
            className="mt-8 inline-flex items-center gap-2 border-b border-white/40 pb-1 font-medium transition hover:border-wasi hover:text-wasi"
          >
            {link.label} <ArrowUpRight className="size-4" />
          </Link>
        ) : null}
      </div>
    </Photo>
  );
}
