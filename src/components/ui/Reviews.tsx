import { Star } from "lucide-react";
import { business } from "@/data/business";
import { Button } from "@/components/ui/Button";

/**
 * Espacio para reseñas reales. No muestra opiniones inventadas: invita a dejar una reseña
 * en Google (cuando el propietario active su perfil) o, mientras tanto, en Facebook.
 */
export function Reviews({ tone = "light" }: { tone?: "light" | "dark" }) {
  const google = business.googleReviewUrl;
  const href = google ?? `${business.facebook}&sk=reviews`;
  const dark = tone === "dark";
  return (
    <section className={dark ? "bg-ink py-14 text-white" : "bg-paper py-14"}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className={`flex flex-col gap-6 rounded-[1.75rem] p-6 sm:p-8 md:flex-row md:items-center md:justify-between ${dark ? "bg-white/[0.05]" : "border border-ink/10 bg-white"}`}>
          <div className="flex items-start gap-4">
            <div className="flex shrink-0 gap-0.5 pt-1 text-wasi" aria-hidden>
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} className="size-5 fill-current" />
              ))}
            </div>
            <div>
              <p className="font-wide text-xl font-extrabold">¿Ya compraste o instalaste con WASI?</p>
              <p className={dark ? "text-white/60" : "text-ink/60"}>
                Cuéntanos cómo te fue. Tu opinión ayuda a otras familias y negocios de {business.address.city} a elegir.
              </p>
            </div>
          </div>
          <Button href={href} external variant={dark ? "light" : "dark"}>
            {google ? "Dejar reseña en Google" : "Dejar reseña"}
          </Button>
        </div>
      </div>
    </section>
  );
}
