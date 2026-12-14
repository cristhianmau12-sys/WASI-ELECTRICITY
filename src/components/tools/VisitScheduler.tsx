"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, Moon, Sun } from "lucide-react";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { cn } from "@/lib/cn";

const jobs = ["Instalación solar", "Revisión eléctrica", "Instalación de puntos de luz", "Mantenimiento de paneles", "Otro trabajo"];
const access = ["Llega carro", "Hay que cruzar río", "Solo a pie"];

/** Pide una visita técnica: el cliente propone día y franja, y WASI la confirma por WhatsApp. */
export function VisitScheduler() {
  const [days, setDays] = useState<Date[]>([]);
  const [job, setJob] = useState(jobs[0]);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<"Mañana" | "Tarde">("Mañana");
  const [acc, setAcc] = useState(access[0]);
  const [place, setPlace] = useState("");
  const [name, setName] = useState("");

  // Las fechas se calculan en el navegador para no fijarlas en la página publicada.
  useEffect(() => {
    const t = new Date();
    setDays(Array.from({ length: 14 }, (_, i) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + i + 1)));
  }, []);

  const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("es-EC", o);
  const d = days[day];
  const msg = useMemo(
    () =>
      [
        "Hola WASI Electricidad, quiero agendar una visita técnica.",
        "",
        `• Trabajo: ${job}`,
        d ? `• Día propuesto: ${fmt(d, { weekday: "long", day: "numeric", month: "long" })}, en la ${slot.toLowerCase()}` : null,
        `• Acceso: ${acc}`,
        place ? `• Dirección / comunidad: ${place}` : null,
        name ? `• Nombre: ${name}` : null,
        "",
        "Quedo atento a su confirmación.",
      ]
        .filter((l) => l !== null)
        .join("\n"),
    [job, d, slot, acc, place, name],
  );

  const chip = (on: boolean) => cn("rounded-full border px-4 py-2 text-sm font-semibold transition", on ? "border-wasi bg-wasi-deep text-white" : "border-white/15 text-white/80 hover:border-white/40");

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="min-w-0 space-y-6 lg:col-span-7">
        <div>
          <p className="text-sm font-semibold text-white/70">¿Qué necesitas?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {jobs.map((j) => (
              <button key={j} type="button" onClick={() => setJob(j)} className={chip(job === j)}>{j}</button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold text-white/70">Elige un día</p>
          <div className="-mx-2 mt-1 flex snap-x scroll-px-2 gap-2 overflow-x-auto px-2 pb-3 pt-2" data-lenis-prevent>
            {days.map((x, i) => (
              <button
                key={x.toISOString()}
                type="button"
                onClick={() => setDay(i)}
                className={cn(
                  "flex w-16 shrink-0 snap-start flex-col items-center rounded-2xl border py-3 transition-all duration-300",
                  day === i ? "-translate-y-1 border-wasi bg-wasi-deep text-white shadow-[0_14px_30px_-10px_rgba(236,102,49,0.8)]" : "border-white/10 bg-white/[0.04] text-white/80 hover:border-white/30",
                )}
              >
                <span className="font-mono text-[0.65rem] uppercase">{fmt(x, { weekday: "short" }).replace(".", "")}</span>
                <span className="font-wide text-2xl font-black">{x.getDate()}</span>
                <span className="font-mono text-[0.6rem] uppercase opacity-95">{fmt(x, { month: "short" }).replace(".", "")}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-sm font-semibold text-white/70">Franja</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["Mañana", "Tarde"] as const).map((s) => (
                <button key={s} type="button" onClick={() => setSlot(s)} className={cn("flex items-center justify-center gap-2 rounded-2xl border py-3 font-semibold transition", slot === s ? "border-wasi bg-wasi-deep text-white" : "border-white/15 text-white/80")}>
                  {s === "Mañana" ? <Sun className="size-4" /> : <Moon className="size-4" />}
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-white/70">¿Cómo se llega?</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {access.map((a) => (
                <button key={a} type="button" onClick={() => setAcc(a)} className={chip(acc === a)}>{a}</button>
              ))}
            </div>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Dirección o comunidad" aria-label="Dirección o comunidad" className="rounded-xl border border-white/15 bg-transparent px-4 py-3 text-white outline-none placeholder:text-white/35 focus:border-wasi" />
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre (opcional)" aria-label="Tu nombre" className="rounded-xl border border-white/15 bg-transparent px-4 py-3 text-white outline-none placeholder:text-white/35 focus:border-wasi" />
        </div>
      </div>

      {/* Ticket */}
      <div className="min-w-0 lg:col-span-5">
        <div className="relative overflow-hidden rounded-3xl bg-white text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]">
          <div className="bg-wasi-deep p-6 text-white">
            <CalendarCheck className="size-8" />
            <p className="mt-3 font-mono text-[0.65rem] uppercase tracking-widest text-white">Solicitud de visita</p>
            <p className="font-wide text-2xl font-black leading-tight">{job}</p>
          </div>
          <div className="relative">
            <span className="absolute -left-3 -top-3 size-6 rounded-full bg-ink" />
            <span className="absolute -right-3 -top-3 size-6 rounded-full bg-ink" />
          </div>
          <dl className="grid grid-cols-2 gap-4 border-t-2 border-dashed border-ink/15 p-6 text-sm">
            <div>
              <dt className="font-mono text-[0.6rem] uppercase tracking-widest text-ink/65">Día</dt>
              <dd className="font-semibold capitalize">{d ? fmt(d, { weekday: "long", day: "numeric", month: "short" }) : "—"}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.6rem] uppercase tracking-widest text-ink/65">Franja</dt>
              <dd className="font-semibold">{slot}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.6rem] uppercase tracking-widest text-ink/65">Acceso</dt>
              <dd className="font-semibold">{acc}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.6rem] uppercase tracking-widest text-ink/65">Lugar</dt>
              <dd className="truncate font-semibold">{place || "—"}</dd>
            </div>
          </dl>
          <div className="space-y-2 px-6 pb-6">
            <a href={waLink(msg)} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-whatsapp font-semibold text-ink transition hover:brightness-105">
              <WhatsAppIcon className="size-5" />
              Pedir esta visita
            </a>
            <p className="text-center text-xs text-ink/65">Es una solicitud: WASI te confirma el día por WhatsApp.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
