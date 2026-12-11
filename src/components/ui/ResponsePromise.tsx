import { Clock } from "lucide-react";
import { business } from "@/data/business";
import { cn } from "@/lib/cn";

/** Promesa de respuesta. El horario real está pendiente: mientras `business.hours` sea null se marca "por confirmar". */
export function ResponsePromise({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  const hours = business.hours;
  const dark = tone === "dark";
  return (
    <div className={cn("flex items-start gap-3 text-sm", className)}>
      <span className="relative mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-whatsapp/15 text-whatsapp">
        <Clock className="size-4" />
      </span>
      <p className={dark ? "text-white/75" : "text-ink/70"}>
        <span className={cn("font-semibold", dark ? "text-white" : "text-ink")}>Te respondemos por WhatsApp</span> en horario de
        atención.{" "}
        {hours ? (
          <span>{hours.map((h) => `${h.days} ${h.time}`).join(" · ")}</span>
        ) : (
          <span className={cn("rounded-full px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-widest", dark ? "bg-white/10 text-white/60" : "bg-ink/[0.06] text-ink/55")}>
            Horario por confirmar
          </span>
        )}
      </p>
    </div>
  );
}
