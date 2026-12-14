import { Plus } from "lucide-react";
import type { Qa } from "@/data/faq";
import { Eyebrow } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { jsonLdString } from "@/lib/seo";

/** Preguntas frecuentes en acordeón (sin JavaScript) con datos estructurados FAQPage para buscadores. */
export function Faq({
  items,
  eyebrow = "Preguntas frecuentes",
  title,
  tone = "light",
}: {
  items: Qa[];
  eyebrow?: string;
  title: React.ReactNode;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.filter((i) => !i.pending).map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
  return (
    <section className={cn("py-[clamp(3.5rem,7vw,6rem)]", dark ? "bg-ink text-white" : "bg-paper")}>
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <Eyebrow className={dark ? "text-white/60" : "text-ink/60"}>{eyebrow}</Eyebrow>
          <h2 className="mt-4 font-wide text-[clamp(1.9rem,4vw,3.2rem)] font-extrabold leading-[1]">{title}</h2>
        </div>
        <div className="space-y-3">
          {items.map((i) => (
            <details
              key={i.q}
              className={cn(
                "group rounded-2xl border p-5 transition-colors open:border-wasi/50 sm:p-6",
                dark ? "border-white/10 bg-ink-2" : "border-ink/10 bg-white",
              )}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-wide text-lg font-bold [&::-webkit-details-marker]:hidden">
                {i.q}
                <Plus className="size-5 shrink-0 text-wasi transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className={cn("mt-3 leading-relaxed", dark ? "text-white/70" : "text-ink/70")}>
                {i.a}
                {i.pending && (
                  <span className={cn("ml-2 inline-block rounded-full px-2 py-0.5 align-middle font-mono text-[0.6rem] uppercase tracking-widest", dark ? "bg-white/10 text-white/65" : "bg-ink/[0.06] text-ink/65")}>
                    Por confirmar
                  </span>
                )}
              </p>
            </details>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
    </section>
  );
}
